import { generateContextualBengaliSentence } from './bengaliNlp/sentenceGenerator.js';
import { lookupSign } from './bengaliNlp/signDictionary.js';

const buildNaturalEnglishSentence = (tokens) => {
  // Merge consecutive single-letter fingerspelling tokens (e.g. H E L P -> HELP)
  const merged = [];
  let letterRun = [];
  for (const tok of tokens) {
    if (/^[A-Z]$/.test(tok)) {
      letterRun.push(tok);
    } else {
      if (letterRun.length > 0) {
        merged.push(letterRun.join(''));
        letterRun = [];
      }
      merged.push(tok);
    }
  }
  if (letterRun.length > 0) {
    merged.push(letterRun.join(''));
  }

  const upperList = merged.map((t) => t.toUpperCase());
  const has = (w) => upperList.includes(w);

  const parts = [];
  if (has('HELLO')) parts.push('Hello!');

  if (has('HELP') && has('DOCTOR')) {
    parts.push('Please help me, I urgently need a doctor.');
  } else if (has('DOCTOR') && has('WATER')) {
    parts.push('I need a doctor and some drinking water, please.');
  } else if (has('WHERE') && has('RESTROOM')) {
    parts.push('Excuse me, could you please tell me where the restroom is?');
  } else if (has('WHERE') && has('DOCTOR')) {
    parts.push('Could you please tell me where the doctor is?');
  } else if (has('HELP') && has('WATER')) {
    parts.push('Could you please help me get some water?');
  } else if (has('PLEASE') && has('WATER')) {
    parts.push('Could you please give me a glass of water?');
  } else if (has('PLEASE') && has('HELP')) {
    parts.push('Excuse me, could you please help me?');
  } else if (has('HELP')) {
    parts.push('I need some help, please.');
  } else if (has('DOCTOR')) {
    parts.push('I need to see a doctor.');
  } else if (has('WATER')) {
    parts.push('Could I have some water, please?');
  } else if (has('RESTROOM')) {
    parts.push('Where is the nearest restroom?');
  } else if (has('WHERE')) {
    parts.push('Excuse me, could you give me directions?');
  }

  if (has('I LOVE YOU')) {
    parts.push('I appreciate and care about you very much.');
  }
  if (has('PEACE') && parts.length === 0) {
    parts.push('Wishing you peace and a great day!');
  }
  if (has('THANK YOU')) {
    parts.push('Thank you very much!');
  } else if (has('YES') && parts.length === 0) {
    parts.push('Yes, I agree.');
  } else if (has('NO') && parts.length === 0) {
    parts.push('No, thank you.');
  } else if (has('OK') && parts.length === 0) {
    parts.push('Okay, understood.');
  } else if (has('PLEASE') && parts.length === 0) {
    parts.push('Please assist me.');
  }

  if (parts.length > 0) {
    return parts.join(' ');
  }

  const clean = merged.map((t) => t.toLowerCase()).join(' ');
  return `Excuse me, I am trying to communicate: ${clean}.`;
};

export const reconstructSentenceFromGlosses = async (glossTokens, _conversationHistory = [], lang = 'asl') => {
  const tokenArray = Array.isArray(glossTokens)
    ? glossTokens.map((t) => String(t ?? '').trim()).filter(Boolean)
    : String(glossTokens ?? '').trim().split(/\s+/).filter(Boolean);

  if (tokenArray.length === 0) {
    return {
      sentence: '',
      confidence: 0,
      source: 'empty',
    };
  }

  const normalizedLang = String(lang || 'asl').toLowerCase();
  const hasKnownBdslSign = tokenArray.some((t) => lookupSign(t)?.known);
  const isBangla =
    normalizedLang === 'bdsl' ||
    normalizedLang === 'bn' ||
    /[\u0980-\u09FF]/.test(tokenArray.join(' ')) ||
    hasKnownBdslSign;

  if (isBangla) {
    return generateContextualBengaliSentence(tokenArray);
  }

  return {
    sentence: buildNaturalEnglishSentence(tokenArray),
    confidence: 0.92,
    source: 'asl-local-engine',
    lang: 'en',
  };
};
