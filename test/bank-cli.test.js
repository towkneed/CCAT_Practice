import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function bank(testKey, questionId) {
  return {
    schemaVersion: 1,
    tests: {
      [testKey]: {
        title: 'Synthetic practice',
        durationSeconds: 60,
        questions: [{
          id: questionId, category: 'Numerical', difficulty: 'easy',
          prompt: '2 + 2?', choices: ['3', '4'], answer: 1, explanation: 'Two plus two is four.'
        }]
      }
    }
  };
}

function runValidator(first, second) {
  const root = mkdtempSync(join(tmpdir(), 'ccat-bank-test-'));
  try {
    for (const directory of ['src', 'scripts', 'data']) mkdirSync(join(root, directory));
    for (const file of ['package.json', 'src/core.js', 'scripts/validate-bank.js']) {
      cpSync(new URL(`../${file}`, import.meta.url), join(root, file));
    }
    writeFileSync(join(root, 'data/questions.json'), JSON.stringify(first));
    if (second !== undefined) writeFileSync(join(root, 'data/fresh-test-3.json'), JSON.stringify(second));
    return spawnSync(process.execPath, [join(root, 'scripts/validate-bank.js')], { encoding: 'utf8' });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test('bank validator counts all browser-loaded question banks', () => {
  const result = runValidator(bank('first', 'q1'), bank('second', 'q2'));
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /2 test\(s\), 2 question\(s\)/);
});

test('bank validator rejects malformed secondary bank even when the primary bank is valid', () => {
  const result = runValidator(bank('first', 'q1'), { schemaVersion: 1, tests: null });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /fresh-test-3\.json.*tests must be an object/);
});

test('bank validator rejects duplicate test keys across separate files', () => {
  const result = runValidator(bank('same', 'q1'), bank('same', 'q2'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /duplicate test key.*same/i);
});

test('bank validator rejects reused question IDs across separate files', () => {
  const result = runValidator(bank('first', 'q1'), bank('second', 'q1'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /duplicate question id q1/i);
});

test('bank validator fails if a browser-loaded source is missing', () => {
  const result = runValidator(bank('first', 'q1'), undefined);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /fresh-test-3\.json.*ENOENT/);
});
