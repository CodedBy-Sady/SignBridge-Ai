import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { reconstructSentenceFromGlosses } from '../services/geminiService.js';
import { BDSLW60_ENTRIES, NEW_SIGNS_10 } from '../services/bengaliNlp/signDictionary.js';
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
  const res = await reconstructSentenceFromGlosses(['ডাক্তার', 'আম', 'জুতা', 'এসি', 'দেনাদার', 'টয়লেট'], [], 'bdsl');
  assert.equal(res.status, 'ambiguous');
  ambiguousCases.push({ id: 'EDGE_FRAGMENTED', labels: ['ডাক্তার', 'আম', 'জুতা', 'এসি', 'দেনাদার', 'টয়লেট'], sentence: res.sentence, status: res.status });
});

// 4. All 10 New Signs individually (BN & EN)
for (const ns of NEW_SIGNS_10) {
  await runCheck(`New sign [${ns.id}: ${ns.bn} / ${ns.en}]`, async () => {
    const bnRes = await reconstructSentenceFromGlosses([ns.bn], [], 'bdsl');
    const enRes = await reconstructSentenceFromGlosses([ns.en], [], 'bdsl');
    assert.ok(bnRes.sentence.length > 0, 'Empty BN output for new sign');
    assert.equal(bnRes.sentence, enRes.sentence, 'BN/EN mismatch for new sign');
    assert.match(bnRes.sentence, /[।?]$/, 'Missing punctuation');
  });
}

// 5. Prompt-specified examples & order invariance & polarity
const promptExamples = [
  { tokens: ['আমি', 'অসুস্থ'], expected: 'আমি অসুস্থ বোধ করছি।' },
  { tokens: ['আমি', 'অসুস্থ', 'সাহায্য'], expected: 'আমি অসুস্থ, দয়া করে আমাকে সাহায্য করুন।' },
  { tokens: ['অসুস্থ', 'আমি', 'সাহায্য'], expected: 'আমি অসুস্থ, দয়া করে আমাকে সাহায্য করুন।' },
  { tokens: ['সাহায্য', 'অসুস্থ', 'আমি'], expected: 'আমি অসুস্থ, দয়া করে আমাকে সাহায্য করুন।' },
  { tokens: ['আমি', 'ডাক্তার', 'লাগবে'], expected: 'আমার একজন ডাক্তার প্রয়োজন।' },
  { tokens: ['আমি', 'টয়লেট', 'লাগবে'], expected: 'আমার টয়লেটে যেতে হবে।' },
  { tokens: ['কোথায়', 'টয়লেট'], expected: 'দয়া করে বলবেন, টয়লেট কোথায়?' },
  { tokens: ['বিপদ', 'সাহায্য'], expected: 'বিপদে পড়েছি, দয়া করে আমাকে সাহায্য করুন।' },
  { tokens: ['অসুস্থ', 'ডাক্তার', 'সাহায্য'], expected: 'অসুস্থ ব্যক্তির জন্য দ্রুত একজন ডাক্তার প্রয়োজন।' },
  { tokens: ['খাওয়া', 'লাগবে'], expected: 'আমার কিছু খাওয়া প্রয়োজন।' },
  { tokens: ['আমি', 'খাওয়া', 'না'], expected: 'আমি এখন খেতে চাই না।' },
  { tokens: ['হ্যাঁ', 'ধন্যবাদ'], expected: 'হ্যাঁ, ধন্যবাদ।' },
  { tokens: ['না', 'ধন্যবাদ'], expected: 'না, ধন্যবাদ।' },
  { tokens: ['দুঃখিত', 'ধন্যবাদ'], expected: 'দুঃখিত, এবং আপনার সাহায্যের জন্য ধন্যবাদ।' },
  { tokens: ['হ্যাঁ', 'চিকিৎসা'], expected: 'হ্যাঁ, আমি চিকিৎসা নিতে চাই।' },
  { tokens: ['না', 'চিকিৎসা'], expected: 'আমার এখন চিকিৎসা প্রয়োজন নেই।' },
  { tokens: ['তুমি', 'অসুস্থ', 'কেমন'], expected: 'তুমি কি অসুস্থ? এখন কেমন বোধ করছো?' },
  { tokens: ['ওষুধ'], expected: 'আমার ওষুধ প্রয়োজন।' },
  { tokens: ['আমি', 'ওষুধ', 'লাগবে'], expected: 'আমার ওষুধ প্রয়োজন।' },
  { tokens: ['অসুস্থ', 'ওষুধ'], expected: 'আমি অসুস্থ বোধ করছি। আমার ওষুধ প্রয়োজন।' },
  { tokens: ['আমি'], expected: 'আমি এখানে আছি, কিছু বলতে চাই।' },
  { tokens: ['তুমি'], expected: 'তুমি কি আমার কথা বুঝতে পারছো?' },
  { tokens: ['আমি', 'তুমি'], expected: 'আমি এবং তুমি এখন কথা বলছি।' },
  { tokens: ['যাওয়া', 'লাগবে', 'না'], expected: 'না, আমার এখন যেতে হবে না।' },
  { tokens: ['যাওয়া', 'না'], expected: 'না, আমি এখন যাচ্ছি না।' },
  { tokens: ['যাওয়া', 'লাগবে'], expected: 'আমার এখন যেতে হবে।' },
  { tokens: ['থাকা', 'লাগবে', 'না'], expected: 'না, আমার এখানে থাকতে হবে না।' },
  { tokens: ['থাকা', 'না'], expected: 'না, আমি এখানে থাকব না।' },
  { tokens: ['ক্ষুধা', 'না'], expected: 'আমার এখন ক্ষুধা নেই।' },
  { tokens: ['অসুস্থ', 'না'], expected: 'না, আমি অসুস্থ নই।' },
  { tokens: ['ভালো', 'না'], expected: 'না, আমি এখন তেমন ভালো নেই।' },
  { tokens: ['ওষুধ', 'না'], expected: 'আমার এখন ওষুধ প্রয়োজন নেই।' },
  { tokens: [], expected: '' },
];

for (const ex of promptExamples) {
  await runCheck(`Prompt check [${ex.tokens.join(' + ') || 'EMPTY'}]`, async () => {
    const res = await reconstructSentenceFromGlosses(ex.tokens, [], 'bdsl');
    assert.equal(res.sentence, ex.expected);
  });
}

// 6. Systematic 10 x 60 cross-relationship evaluation (all 600 pairs)
let crossPairsEvaluated = 0;
for (const ns of NEW_SIGNS_10) {
  for (const cls of metadata.classes) {
    crossPairsEvaluated++;
    await runCheck(`10x60 [${ns.bn} + ${cls.bn}]`, async () => {
      const res = await reconstructSentenceFromGlosses([ns.bn, cls.bn], [], 'bdsl');
      assert.ok(res.sentence.length > 0, 'Empty 10x60 output');
      assert.match(res.sentence, /[।?]$/, 'Missing ending punctuation in 10x60');
      assert.ok(!/(\sও\s){2,}/.test(res.sentence), 'Repetitive ও in 10x60');
    });
  }
}

const graphStats = getGraphStats();
const kbStats = getKnowledgeBaseStats();

console.log('=== BDSLW60 SENTENCE ENGINE TEST REPORT ===');
console.log('Total Signs Analyzed:', BDSLW60_ENTRIES.length, '+ 10 New Signs + 8 Everyday Signs =', graphStats.totalNodes);
console.log('Graph Nodes / Edges:', graphStats.totalNodes, '/', graphStats.totalEdges);
console.log('KB Breakdown:', JSON.stringify(kbStats));
console.log('10x60 Cross-Relationships Evaluated:', crossPairsEvaluated);
console.log('Training Examples:', trainingDataset.totalTrainingExamples);
console.log('Total Tests:', totalTests, '| Passed:', passedTests, '| Failed:', failures.length);
console.log('Ambiguous/Partial Cases:', ambiguousCases.length);
if (failures.length > 0) {
  console.error('FAILURES:', JSON.stringify(failures, null, 2));
  process.exit(1);
}
