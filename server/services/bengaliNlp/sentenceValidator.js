import { ensurePeriod } from './bengaliGrammar.js';

/**
 * Validates and cleans generated Bengali sentences:
 * - Normalizes whitespace and Unicode NFC
 * - Removes duplicate consecutive words
 * - Prevents repetitive 'ও' / 'এবং' chains
 * - Ensures valid ending punctuation
 */
export const validateAndPolishSentence = (rawSentence) => {
  if (!rawSentence || typeof rawSentence !== 'string') {
    return '';
  }

  let text = rawSentence.normalize('NFC').replace(/\s+/g, ' ').trim();

  // Collapse accidental repeated conjunctions
  text = text.replace(/(\s+(ও|এবং)\s+){2,}/g, ' এবং ');

  // Remove duplicate consecutive identical words
  const words = text.split(' ');
  const deduped = [];
  for (const w of words) {
    if (deduped.length === 0 || deduped[deduped.length - 1] !== w) {
      deduped.push(w);
    }
  }
  text = deduped.join(' ').trim();

  // Clean spacing before Bengali/English punctuation
  text = text.replace(/\s+([।,?!])/g, '$1');
  text = text.replace(/।\)$/g, '।)');

  if (/[।?!]\)$/.test(text)) {
    return text;
  }

  return ensurePeriod(text);
};
