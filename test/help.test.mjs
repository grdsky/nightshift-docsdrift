import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';

function runNodeScript(args, options = {}) {
  return new Promise((resolve) => {
    execFile(process.execPath, ['src/run.mjs', ...args], options, (error, stdout, stderr) => {
      resolve({
        code: error && typeof error.code === 'number' ? error.code : 0,
        stdout,
        stderr
      });
    });
  });
}

test('prints help and exits 0 for --help', async () => {
  const { code, stdout, stderr } = await runNodeScript(['--help']);
  assert.equal(code, 0, 'exit code should be 0');
  assert.match(stdout, /--once/, 'stdout should mention --once');
  assert.equal(stderr, '', 'stderr should be empty or minimal');
});
