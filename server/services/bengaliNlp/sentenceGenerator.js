import { mapRecognizedSigns } from './signCategoryMapper.js';
import { analyzeSignContext } from './contextAnalyzer.js';
import { evaluateAndSelectInterpretation } from './combinationMatcher.js';
import { formatNaturalList } from './bengaliGrammar.js';
import { validateAndPolishSentence } from './sentenceValidator.js';

/**
 * Main Context-Aware Bengali Sentence Generation Pipeline (100% Local, Zero External API).
 *
 * Pipeline:
 *   Recognized Sign Labels
 *     -> signDictionary + signCategoryMapper
 *     -> contextAnalyzer
 *     -> signRelationshipGraph + combinationKnowledgeBase + combinationMatcher (weighted scoring)
 *     -> bengaliGrammar + sentenceValidator
 *     -> Natural Bengali Output
 */
export const generateContextualBengaliSentence = (glossTokens) => {
  const mapped = mapRecognizedSigns(glossTokens);

  if (mapped.uniqueSigns.length === 0) {
    return {
      sentence: '',
      confidence: 0,
      source: 'empty',
      status: 'empty',
      mappedSigns: [],
      lang: 'bn',
    };
  }

  const context = analyzeSignContext(mapped);
  const { flags, uniqueSigns } = context;

  // Handle purely unknown tokens gracefully without inventing meaning
  if (flags.isOnlyUnknown) {
    const rawList = formatNaturalList(uniqueSigns.map((s) => s.bnNormalized));
    const clarification = validateAndPolishSentence(
      `চিহ্নিত শব্দ (${rawList}) থেকে স্পষ্ট অর্থ বোঝা যায়নি; অনুগ্রহ করে আরেকবার স্পষ্টভাবে সাইন দেখান।`
    );
    return {
      sentence: clarification,
      confidence: 0.45,
      source: 'bdsl-context-engine-v2',
      status: 'ambiguous',
      mappedSigns: uniqueSigns.map((s) => ({ id: s.id, bn: s.bnNormalized, cat: s.cat })),
      lang: 'bn',
    };
  }

  // Handle overly fragmented 5+ unrelated-domain sequences cleanly
  if (flags.isAmbiguous) {
    const knownList = formatNaturalList(
      uniqueSigns.filter((s) => s.known).map((s) => s.bnNormalized)
    );
    const clarification = validateAndPolishSentence(
      `আপনি ${knownList} সম্পর্কে বলছেন বলে মনে হচ্ছে, তবে বিষয়টি পুরোপুরি স্পষ্ট নয়; অনুগ্রহ করে মূল বিষয়টি আবার দেখান।`
    );
    return {
      sentence: clarification,
      confidence: 0.6,
      source: 'bdsl-context-engine-v2',
      status: 'ambiguous',
      mappedSigns: uniqueSigns.map((s) => ({ id: s.id, bn: s.bnNormalized, cat: s.cat })),
      lang: 'bn',
    };
  }

  const best = evaluateAndSelectInterpretation(context);

  return {
    sentence: best?.sentence || '',
    confidence: best?.confidence ?? 0,
    source: 'bdsl-context-engine-v2',
    status: best?.status || 'empty',
    intent: context.intent?.primaryIntent || null,
    comboId: best?.comboId || null,
    relationshipScore: best?.graphCohesion ?? 0,
    mappedSigns: uniqueSigns.map((s) => ({ id: s.id, bn: s.bnNormalized, cat: s.cat })),
    lang: 'bn',
  };
};
