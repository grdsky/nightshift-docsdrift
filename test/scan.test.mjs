import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { mergeFindings, morningReport, scanRepo } from "../src/scan.mjs";

const fixture = join(dirname(fileURLToPath(import.meta.url)), "..", "fixture");

test("scan finds every planted drift in the fixture", async () => {
  const findings = await scanRepo(fixture);
  const kinds = findings.map((f) => f.kind).sort();
  assert.deepEqual(kinds, ["broken-link", "stale-doc", "todo", "undocumented-export", "undocumented-export"]);
});

test("merge dedupes by finding id across cycles (pull-the-plug safe)", async () => {
  const findings = await scanRepo(fixture);
  const first = mergeFindings([], findings, 1, "t1");
  const second = mergeFindings(first.findings, findings, 2, "t2");
  assert.equal(first.added, findings.length);
  assert.equal(second.added, 0);
  assert.equal(second.findings.length, findings.length);
});

test("morning report is honest about scope", () => {
  const report = morningReport({ startedAt: "t", cycles: 13, restarts: 1, findings: [] });
  assert.match(report, /never edits code/);
  assert.match(report, /Restarts survived: 1/);
});
