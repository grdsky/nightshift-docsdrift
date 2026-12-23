# Docs Drift Night Crew

A small Omega agent crew that works the night shift on a boring, real chore:
**documentation drift**. Every cycle it scans a target repo for

- exported functions the README never mentions (`undocumented-export`),
- README-documented `functions()` that no longer exist (`stale-doc`),
- relative README links pointing at missing files (`broken-link`),
- leftover `TODO`/`FIXME` markers (`todo`),

deduplicates findings by content hash, checkpoints progress atomically to
disk, and leaves a **morning report** (`runs/morning-report.md`) instead of
editing anything by itself. Kill it mid-shift, start it again, and it resumes
from the last completed cycle without re-reporting old findings — the
pull-the-plug test.

Built for the WeMakeDevs **Night Shift** hackathon (17–23 Dec 2026):
run on **Omega** (`@future-agi/omega-core` durable run queue: a scanner agent
and a morning-reporter agent, queued through `DurableRunController` /
`FileDurableRunStore`), with code quality gated by **SonarQube Cloud** and
fixes handed to **Tirion** for human-approved changes.

## Run it

Requires Node.js 22.18+.

```bash
npm install
npm test                      # scanner + dedupe + report tests
node src/run.mjs --help       # show usage and options
node src/run.mjs --once       # one cycle against the bundled fixture repo
node src/run.mjs --hours 6 --interval-min 30            # the real night shift
node src/run.mjs --target /path/to/your/repo --hours 6  # your own repo
```

Offline by default: the crew runs on Omega's built-in `echo` model ($0, no API
key) while deterministic tools do the scanning. For a real model:

```bash
OMEGA_LIVE_MODEL=vendor:model node src/run.mjs --hours 6   # + that vendor's key in env
```

See `.env.example`. Telemetry is opt-out: `OMEGA_TELEMETRY=0 DO_NOT_TRACK=1`.

## Pull-the-plug test

```bash
node src/run.mjs --hours 6 --interval-min 30   # start the shift
# kill the process mid-shift (Ctrl-C / kill), then:
node src/run.mjs --hours 6 --interval-min 30   # resumes: log shows alreadyDone>0, restarts+1, no duplicate findings
```

State lives in `runs/state.json` (written atomically via rename), the
timestamped log in `runs/night-shift.log`, Omega's durable queue in
`runs/omega-runs.json`, and the handover in `runs/morning-report.md`.

## How the two sponsor tools work together

- **Omega** keeps the crew alive unattended: durable queue, checkpointed
  state, restart without repeated work, readable log.
- **Tirion + SonarQube** are the morning gate: findings from the report are
  handed to Tirion to draft fixes, and nothing merges until the SonarQube
  quality gate passes on `main` (`sonar-project.properties` included).
  The crew itself never edits code overnight — that is the trust boundary.

## Tools used (honest list)

- Omega (`@future-agi/omega-core`, `-sdk`, `-memory`) — agent runtime.
- Muse (Meta AI) — scaffolded this first version during the hackathon.
- Tirion (Sonar) — used for a real fix step on this repo during the
  hackathon: the `--help` handling in `src/run.mjs`, its test in
  `test/help.test.mjs`, and the README line above (see demo video).
  Findings from the crew are handed to Tirion the same way, for
  human-approved fixes gated by SonarQube Cloud.
- Node.js built-in test runner; zero other runtime dependencies.
