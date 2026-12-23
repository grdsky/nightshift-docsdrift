import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";

export function findingId(kind, file, detail) {
  return createHash("sha256").update(`${kind}|${file}|${detail}`).digest("hex").slice(0, 12);
}

async function walk(dir, out = []) {
  for (const name of await readdir(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const path = join(dir, name);
    const info = await stat(path);
    if (info.isDirectory()) await walk(path, out);
    else out.push(path);
  }
  return out;
}

/**
 * Deterministic docs-drift scan of a target repo:
 * - exported functions that the README never mentions
 * - README-mentioned `code names` that no longer exist in source
 * - relative markdown links pointing at missing files
 * - TODO/FIXME markers left in source
 */
export async function scanRepo(root) {
  const files = await walk(root);
  const sourceFiles = files.filter((f) => /\.(mjs|js|ts)$/.test(f));
  const readmePath = files.find((f) => /readme\.md$/i.test(f));
  const readme = readmePath ? await readFile(readmePath, "utf8") : "";
  const findings = [];
  const exported = new Set();
  let sourceText = "";

  for (const file of sourceFiles) {
    const text = await readFile(file, "utf8");
    sourceText += `\n${text}`;
    const rel = relative(root, file);
    for (const match of text.matchAll(/export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g)) {
      exported.add(match[1]);
      if (!readme.includes(match[1])) {
        findings.push({
          id: findingId("undocumented-export", rel, match[1]),
          kind: "undocumented-export",
          file: rel,
          detail: `Exported function ${match[1]} is not mentioned in README`,
        });
      }
    }
    for (const match of text.matchAll(/\b(TODO|FIXME)\b[:\s]*(.*)/g)) {
      findings.push({
        id: findingId("todo", rel, match[0].trim()),
        kind: "todo",
        file: rel,
        detail: match[0].trim().slice(0, 120),
      });
    }
  }

  for (const match of readme.matchAll(/`([a-z][a-zA-Z0-9]+)\(\)`/g)) {
    if (!exported.has(match[1]) && !sourceText.includes(match[1])) {
      findings.push({
        id: findingId("stale-doc", "README.md", match[1]),
        kind: "stale-doc",
        file: "README.md",
        detail: `README documents ${match[1]}() but it does not exist in source`,
      });
    }
  }

  for (const match of readme.matchAll(/\]\((?!https?:|#)([^)]+)\)/g)) {
    const target = match[1].split("#")[0];
    if (!target) continue;
    try {
      await stat(join(root, target));
    } catch {
      findings.push({
        id: findingId("broken-link", "README.md", target),
        kind: "broken-link",
        file: "README.md",
        detail: `README links to missing file ${target}`,
      });
    }
  }

  const byId = new Map(findings.map((f) => [f.id, f]));
  return [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
}

export function mergeFindings(previous, next, cycle, at) {
  const merged = new Map(previous.map((f) => [f.id, f]));
  let added = 0;
  for (const finding of next) {
    if (!merged.has(finding.id)) {
      merged.set(finding.id, { ...finding, firstSeenCycle: cycle, firstSeenAt: at });
      added += 1;
    }
  }
  return { findings: [...merged.values()], added };
}

export function morningReport(state) {
  const lines = [
    "# Morning report — Docs Drift Night Crew",
    "",
    `Shift started: ${state.startedAt}`,
    `Cycles completed: ${state.cycles}`,
    `Restarts survived: ${state.restarts}`,
    `Findings (deduplicated): ${state.findings.length}`,
    "",
    "## What needs your attention",
    "",
  ];
  if (state.findings.length === 0) lines.push("Nothing. Docs and code agree. Suspicious, but welcome.");
  for (const f of state.findings) {
    lines.push(`- [${f.kind}] ${f.file} — ${f.detail} (first seen cycle ${f.firstSeenCycle})`);
  }
  lines.push("", "## Honest notes", "");
  lines.push("- The crew only reports drift; it never edits code or docs by itself.");
  lines.push("- Fixes are handed to Tirion/SonarQube for a human-approved change, not merged overnight.");
  return lines.join("\n") + "\n";
}
