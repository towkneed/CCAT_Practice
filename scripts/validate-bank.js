import { readFile } from 'node:fs/promises';
import { loadQuestionBank } from '../src/core.js';

try {
  const bank = await loadQuestionBank(async path => {
    const text = await readFile(new URL(`../${path}`, import.meta.url), 'utf8');
    return JSON.parse(text);
  });
  const tests = Object.values(bank.tests);
  const questionCount = tests.reduce((sum, item) => sum + item.questions.length, 0);
  console.log(`Question bank valid: ${tests.length} test(s), ${questionCount} question(s).`);
} catch (error) {
  console.error(`Unable to validate question bank: ${error.message}`);
  process.exitCode = 1;
}
