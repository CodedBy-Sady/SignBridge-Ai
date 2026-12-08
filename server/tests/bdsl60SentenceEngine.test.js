import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { reconstructSentenceFromGlosses } from '../services/geminiService.js';
import { BDSLW60_ENTRIES } from '../services/bengaliNlp/signDictionary.js';
import { getGraphStats } from '../services/bengaliNlp/signRelationshipGraph.js';
import { getKnowledgeBaseStats } from '../services/bengaliNlp/combinationKnowledgeBase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');

const metadata = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'ai_engine/bdsl60_metadata.json'), 'utf8')
);
const trainingDataset = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'ai_engine/bdsl60_combination_training.json'), 'utf8')
);

let totalTests = 0;
let passedTests = 0;
const failures = [];
const ambiguousCases = [];

const runCheck = async (name, fn) => {
  totalTests++;
  try {
    await fn();
    passedTests++;
  } catch (err) {
    failures.push({ name, error: err.message });
  }
};

// 1. All 60 individual signs (Bangla & English labels)
for (const cls of metadata.classes) {
  await runCheck(`Single sign [${cls.id}: ${cls.bn} / ${cls.en}]`, async () => {
    const bnRes = await reconstructSentenceFromGlosses([cls.bn], [], 'bdsl');
    const enRes = await reconstructSentenceFromGlosses([cls.en], [], 'bdsl');
    assert.ok(bnRes.sentence.length > 0, 'Empty BN sentence');
    assert.equal(bnRes.sentence, enRes.sentence, 'BN and EN label outputs differ');
    assert.match(bnRes.sentence, /[।?]$/, 'Missing ending punctuation');
    assert.ok(!/(\sও\s){2,}/.test(bnRes.sentence), 'Repetitive ও detected');
    assert.equal(bnRes.mappedSigns[0].id, cls.id, 'Mapped ID mismatch');
  });
}

// 2. All combinations from bdsl60_combination_training.json (2, 3, 4, 5, 6-10 signs, mixed)
for (const tc of trainingDataset.combinations) {
  await runCheck(`KB [${tc.testCaseId} / ${tc.comboId}: ${tc.inputLabels.join(' + ')}]`, async () => {
    const res = await reconstructSentenceFromGlosses(tc.inputLabels, [], 'bdsl');
    assert.equal(res.sentence, tc.bestBengaliSentence, `Expected "${tc.bestBengaliSentence}", got "${res.sentence}"`);
    assert.equal(res.status, tc.ambiguityStatus);
    assert.ok(res.relationshipScore > 0, 'Expected positive graph cohesion score');
    if (res.status === 'ambiguous' || res.status === 'partial') {
      ambiguousCases.push({ id: tc.comboId, labels: tc.inputLabels, sentence: res.sentence, status: res.status });
    }
  });

  // Order independence check (reversed order)
  await runCheck(`Order-invariant [${tc.comboId} reversed]`, async () => {
    const reversed = [...tc.inputLabels].reverse();
    const res = await reconstructSentenceFromGlosses(reversed, [], 'bdsl');
    assert.equal(res.sentence, tc.bestBengaliSentence, 'Reversed sign order produced different sentence');
  });
}

// 3. Duplicate signs, English labels, unknown, partial, and ambiguous edge cases
await runCheck('Duplicate consecutive & non-consecutive signs', async () => {
  const res = await reconstructSentenceFromGlosses(['দুর্বল', 'দুর্বল', 'ডাক্তার', 'চিকিৎসা', 'চিকিৎসা', 'ডাক্তার'], [], 'bdsl');
  assert.equal(res.sentence, 'আমি খুব দুর্বল অনুভব করছি। আমার চিকিৎসার জন্য একজন ডাক্তারের পরামর্শ প্রয়োজন।');
});

await runCheck('English labels Weak + Doctor + Treatment', async () => {
  const res = await reconstructSentenceFromGlosses(['Weak', 'Doctor', 'Treatment'], [], 'bdsl');
  assert.equal(res.sentence, 'আমি খুব দুর্বল অনুভব করছি। আমার চিকিৎসার জন্য একজন ডাক্তারের পরামর্শ প্রয়োজন।');
});

await runCheck('Unknown sign handled gracefully', async () => {
  const res = await reconstructSentenceFromGlosses(['unknown_gesture_xyz'], [], 'bdsl');
  assert.equal(res.status, 'ambiguous');
  assert.ok(res.sentence.includes('unknown_gesture_xyz'));
  ambiguousCases.push({ id: 'EDGE_UNKNOWN', labels: ['unknown_gesture_xyz'], sentence: res.sentence, status: res.status });
});

await runCheck('Partial known + unknown sign', async () => {
  const res = await reconstructSentenceFromGlosses(['ডাক্তার', 'unknown_gesture_xyz'], [], 'bdsl');
  assert.equal(res.status, 'partial');
  assert.ok(res.sentence.includes('ডাক্তার'));
  ambiguousCases.push({ id: 'EDGE_PARTIAL', labels: ['ডাক্তার', 'unknown_gesture_xyz'], sentence: res.sentence, status: res.status });
});

await runCheck('Overly fragmented 5 unrelated domains -> ambiguous', async () => {
  const res = await reconstructSentenceFromGlosses(['ডাক্তার', 'আম', 'জুতা', 'এসি', 'দেনাদার'], [], 'bdsl');
  assert.equal(res.status, 'ambiguous');
  ambiguousCases.push({ id: 'EDGE_FRAGMENTED', labels: ['ডাক্তার', 'আম', 'জুতা', 'এসি', 'দেনাদার'], sentence: res.sentence, status: res.status });
});

const graphStats = getGraphStats();
const kbStats = getKnowledgeBaseStats();

console.log('=== BDSLW60 SENTENCE ENGINE TEST REPORT ===');
console.log('Total Signs Analyzed:', BDSLW60_ENTRIES.length);
console.log('Graph Nodes / Edges:', graphStats.totalNodes, '/', graphStats.totalEdges);
console.log('KB Breakdown:', JSON.stringify(kbStats));
console.log('Training Examples:', trainingDataset.totalTrainingExamples);
console.log('Total Tests:', totalTests, '| Passed:', passedTests, '| Failed:', failures.length);
console.log('Ambiguous/Partial Cases:', ambiguousCases.length);
if (failures.length > 0) {
  console.error('FAILURES:', JSON.stringify(failures, null, 2));
  process.exit(1);
}
