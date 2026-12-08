/**
 * Natural Bengali Grammar & Morphology Helpers.
 * Produces natural spoken Bengali phrases, postpositions, subject forms, and list formatting.
 */

export const formatNaturalList = (items, conjunction = 'এবং') => {
  const list = (items || []).map((x) => String(x).trim()).filter(Boolean);
  if (list.length === 0) return '';
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} ${conjunction} ${list[1]}`;
  return `${list.slice(0, -1).join(', ')} ${conjunction} ${list[list.length - 1]}`;
};

export const formatDisplayItems = (signs, useMeasure = false) =>
  signs.map((s) => (useMeasure && s.measure ? s.measure : s.bnNormalized));

/**
 * Builds natural Bengali subject & possessive phrases from 0, 1, or multiple family signs.
 */
export const buildSubjectContext = (peopleSigns = []) => {
  if (peopleSigns.length === 0) {
    return {
      hasFamily: false,
      isPlural: false,
      subjectNominative: 'আমি',
      subjectPossessive: 'আমার',
      subjectObject: 'আমাকে',
      verbPerson: '1st',
      presentContinuousSuffix: 'করছি',
      presentFeelVerb: 'অনুভব করছি',
    };
  }

  if (peopleSigns.length === 1) {
    const p = peopleSigns[0];
    const isPlural = Boolean(p.plural);
    return {
      hasFamily: true,
      isPlural,
      subjectNominative: `আমার ${p.bnNormalized}`,
      subjectPossessive: `আমার ${p.possessive || `${p.bnNormalized}-এর`}`,
      subjectObject: `আমার ${p.bnNormalized}-কে`,
      verbPerson: '3rd_honorific',
      presentContinuousSuffix: isPlural ? 'করছেন' : 'করছেন',
      presentFeelVerb: 'অনুভব করছেন',
    };
  }

  const names = peopleSigns.map((p) => p.bnNormalized);
  const joinedNames = formatNaturalList(names, 'এবং');
  return {
    hasFamily: true,
    isPlural: true,
    subjectNominative: `আমার ${joinedNames}`,
    subjectPossessive: `আমার ${joinedNames}-এর`,
    subjectObject: `আমার ${joinedNames}-কে`,
    verbPerson: '3rd_plural',
    presentContinuousSuffix: 'করছেন',
    presentFeelVerb: 'অনুভব করছেন',
  };
};

export const ensurePeriod = (sentence) => {
  const trimmed = String(sentence ?? '').trim();
  if (!trimmed) return '';
  if (/[।?!]$/.test(trimmed)) return trimmed;
  return `${trimmed}।`;
};
