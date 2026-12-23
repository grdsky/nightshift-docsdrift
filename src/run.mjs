import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DurableRunController,
  DurableRunWorker,
  EchoModelProvider,
  FileDurableRunStore,
  createOmega,
  createProviderFromModel,
} from "@future-agi/omega-core";
import { mergeFindings, morningReport, scanRepo } from "./scan.mjs";

// --- Help handling: print usage and exit if --help or -h is present
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`Usage: node src/run.mjs [options]\n\nOptions:\n  --once               Run a single scan-report cycle and exit\n  --hours <n>          Number of hours to run the night shift (default: 6)\n  --interval-min <n>   Minutes between cycles (default: 30)\n  --target <path>      Path to target repo (default: ./fixture)\n  --runs <dir>         Path to runs directory (default: ./runs)\n`);
  process.exit(0);
}

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const args = new Map();
for (let i = 2; i < process.argv.length; i += 1) {
  if (process.argv[i].startsWith("--") && process.argv[i + 1] && !process.argv[i + 1].startsWith("--")) {
    args.set(process.argv[i], process.argv[i + 1]);
    i += 1;
  }
}

const target = resolve(root, args.get("--target") ?? "fixture");
const runsDir = resolve(root, args.get("--runs") ?? "runs");
const hours = Number(args.get("--hours") ?? 6);
const intervalMin = Number(args.get("--interval-min") ?? 30);
const once = process.argv.includes("--once");
const totalCycles = once ? 1 : Math.max(1, Math.round((hours * 60) / intervalMin) + 1);

await mkdir(runsDir, { recursive: true });
const statePath = join(runsDir, "state.json");
const logPath = join(runsDir, "night-shift.log");

async function log(message) {
  const line = `${new Date().toISOString()} ${message}\n`;
  await appendFile(logPath, line);
  process.stdout.write(line);
}

async function loadState() {
  try {
    const state = JSON.parse(await readFile(statePath, "utf8"));
    state.restarts += 1;
    return state;
  } catch {
    return { startedAt: new Date().toISOString(), cycles: 0, restarts: 0, findings: [] };
  }
}

async function saveState(state) {
  const tmp = `${statePath}.tmp`;
  await writeFile(tmp, JSON.stringify(state, null, 2));
  await rename(tmp, statePath); // atomic: a kill mid-write never corrupts the checkpoint
}

// Omega crew: a scanner agent and a reporter agent, queued durably so a
// killed worker resumes from the file store instead of starting over.
// Offline by default (echo model, $0); set OMEGA_LIVE_MODEL=vendor:model
// plus that vendor's key to run the same crew on a real model.
const liveModel = process.env.OMEGA_LIVE_MODEL;
const providers = liveModel ? [createProviderFromModel(liveModel)] : [new EchoModelProvider()];
const model = liveModel ?? "echo";
const app = createOmega({ providers });
const controller = new DurableRunController({
  runtime: app.runtime,
  store: new FileDurableRunStore(join(runsDir, "omega-runs.json")),
});

const scanner = {
  id: "docs-scanner",
  name: "Docs scanner",
  instructions: "Summarise the docs-drift findings you are given in one sentence. Never invent findings.",
  model,
  tools: [],
};
const reporter = {
  id: "morning-reporter",
  name: "Morning reporter",
  instructions: "Turn the night shift summary into a short, honest handover note.",
  model,
  tools: [],
};

async function runAgent(agent, input) {
  await controller.submit(agent, { input });
  const worker = new DurableRunWorker({ controller, workerId: `night-crew-${process.pid}` });
  const result = await worker.run();
  return result.runs.at(-1)?.output?.content ?? "(no output)";
}

const state = await loadState();
await log(`shift start pid=${process.pid} target=${target} model=${model} cyclesPlanned=${totalCycles} alreadyDone=${state.cycles} restarts=${state.restarts}`);

while (state.cycles < totalCycles) {
  const cycle = state.cycles + 1;
  const findings = await scanRepo(target);
  const merged = mergeFindings(state.findings, findings, cycle, new Date().toISOString());
  state.findings = merged.findings;
  state.cycles = cycle;
  await saveState(state);
  const summary = `cycle ${cycle}/${totalCycles}: ${findings.length} findings, ${merged.added} new, ${state.findings.length} total deduplicated`;
  const scannerNote = await runAgent(scanner, summary);
  await log(`${summary} | scanner: ${String(scannerNote).slice(0, 160)}`);
  await writeFile(join(runsDir, "morning-report.md"), morningReport(state));
  if (state.cycles < totalCycles) {
    await log(`sleeping ${intervalMin} min until next cycle`);
    await new Promise((resolveSleep) => setTimeout(resolveSleep, intervalMin * 60_000));
  }
}

const handover = await runAgent(
  reporter,
  `Night shift done: ${state.cycles} cycles, ${state.findings.length} deduplicated findings, ${state.restarts} restarts survived.`,
);
await log(`shift complete | reporter: ${String(handover).slice(0, 200)}`);
await writeFile(join(runsDir, "morning-report.md"), morningReport(state));
