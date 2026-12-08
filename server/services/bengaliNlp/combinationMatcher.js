import { formatNaturalList, formatDisplayItems } from './bengaliGrammar.js';
import { lookupExactCombination } from './combinationKnowledgeBase.js';
import { computeGraphCohesionScore } from './signRelationshipGraph.js';
import { validateAndPolishSentence } from './sentenceValidator.js';

const formatConditionPhrase = (cond, subject) => {
  switch (cond.id) {
    case 'W351': // AIDS
      return `${subject.subjectPossessive} এইডস সংক্রান্ত চিকিৎসা ও পরামর্শ প্রয়োজন`;
    case 'W352': // Arthritis
      return `${subject.subjectPossessive} বাতের ব্যথা হচ্ছে`;
    case 'W356': // Conjunctivitis
      return `${subject.subjectPossessive} চোখ ওঠার সমস্যা হয়েছে`;
    case 'W357': // Dengue
      return `${subject.subjectPossessive} ডেঙ্গু জ্বর হয়েছে`;
    case 'W359': // Bite
      return `${subject.subjectPossessive} কোনো কিছুর দংশনে আঘাত লেগেছে`;
    default:
      return `${subject.subjectPossessive} ${cond.symptomPhrase || cond.bnNormalized} সমস্যা হচ্ছে`;
  }
};

export const buildMedicalClauses = (buckets, subject, flags) => {
  const { medicalProfessionals, conditions, symptoms, medicalActions, medicalSupplies } = buckets;
  const hasDoctor = medicalProfessionals.length > 0;
  const hasTreatment = medicalActions.length > 0;
  const hasWeak = symptoms.some((s) => s.id === 'W360');
  const sentences = [];

  // 1. Describe symptoms and/or conditions first
  const stateParts = [];
  if (hasWeak) {
    stateParts.push(`${subject.subjectNominative} খুব দুর্বল ${subject.presentFeelVerb}`);
  }
  for (const cond of conditions) {
    stateParts.push(formatConditionPhrase(cond, subject));
  }
  if (stateParts.length > 0) {
    sentences.push(`${stateParts.join(' এবং ')}।`);
  }

  // 2. Describe medical care / doctor / treatment / supplies need
  const supplyText =
    medicalSupplies.length > 0 ? formatNaturalList(formatDisplayItems(medicalSupplies, true)) : '';
  const urgentPrefix = flags.hasSevereMedical ? 'দ্রুত ' : '';

  if (hasDoctor && hasTreatment && supplyText) {
    sentences.push(
      `${subject.subjectPossessive} চিকিৎসার জন্য ${urgentPrefix}একজন ডাক্তারের পরামর্শ এবং ${supplyText} প্রয়োজন।`
    );
  } else if (hasDoctor && hasTreatment) {
    sentences.push(
      `${subject.subjectPossessive} চিকিৎসার জন্য ${urgentPrefix}একজন ডাক্তারের পরামর্শ প্রয়োজন।`
    );
  } else if (hasDoctor && supplyText) {
    sentences.push(
      `${subject.subjectNominative} ${supplyText} নেওয়ার বিষয়ে ${urgentPrefix}একজন ডাক্তারের সাথে পরামর্শ করতে ${subject.hasFamily ? 'চান' : 'চাই'}।`
    );
  } else if (hasTreatment && supplyText) {
    sentences.push(
      `${subject.subjectPossessive} ${urgentPrefix}চিকিৎসা এবং ${supplyText} প্রয়োজন।`
    );
  } else if (hasDoctor) {
    sentences.push(
      subject.hasFamily
        ? `${subject.subjectPossessive} জন্য ${urgentPrefix}একজন ডাক্তার দেখানো প্রয়োজন।`
        : `আমি ${urgentPrefix}একজন ডাক্তার দেখাতে চাই।`
    );
  } else if (hasTreatment) {
    sentences.push(`${subject.subjectPossessive} ${urgentPrefix}চিকিৎসা প্রয়োজন।`);
  } else if (supplyText) {
    sentences.push(`${subject.subjectPossessive} ${supplyText} প্রয়োজন।`);
  }

  return sentences;
};

export const buildFoodClauses = (buckets, subject) => {
  const { foods, drinks } = buckets;
  const sentences = [];

  const edible = foods.filter((f) => f.verb === 'খেতে চাই');
  const staples = foods.filter((f) => f.verb !== 'খেতে চাই');

  if (subject.hasFamily) {
    const allItems = [...formatDisplayItems(drinks, true), ...formatDisplayItems(foods, true)];
    if (allItems.length > 0) {
      sentences.push(`${subject.subjectPossessive} জন্য ${formatNaturalList(allItems)} প্রয়োজন।`);
    }
    return sentences;
  }

  if (edible.length > 0 && drinks.length > 0) {
    const eatList = formatNaturalList(formatDisplayItems(edible, true));
    const drinkList = formatNaturalList(formatDisplayItems(drinks, true));
    sentences.push(`আমি ${eatList} খেতে এবং ${drinkList} পান করতে চাই।`);
  } else if (edible.length > 0) {
    sentences.push(`আমি ${formatNaturalList(formatDisplayItems(edible, true))} খেতে চাই।`);
  } else if (drinks.length > 0) {
    sentences.push(`আমি ${formatNaturalList(formatDisplayItems(drinks, true))} পান করতে চাই।`);
  }

  if (staples.length > 0) {
    sentences.push(`আমার ${formatNaturalList(formatDisplayItems(staples, true))} প্রয়োজন।`);
  }

  return sentences;
};

export const buildWearableGroomingClauses = (buckets, subject) => {
  const combined = [...buckets.clothing, ...buckets.grooming];
  if (combined.length === 0) return [];

  const itemsText = formatNaturalList(formatDisplayItems(combined, true));
  return [`${subject.subjectPossessive} ${itemsText} প্রয়োজন।`];
};

export const buildHouseholdApplianceClauses = (buckets, subject) => {
  const { appliances, places, householdItems } = buckets;
  const sentences = [];

  const watchOrListen = appliances.filter((a) => a.id === 'W214' || a.id === 'W217');
  const powerControl = appliances.filter((a) => a.id === 'W213' || a.id === 'W215');

  if (places.length > 0 && (powerControl.length > 0 || householdItems.length > 0)) {
    const placeNames = formatNaturalList(places.map((p) => p.bnNormalized));
    const otherNames = formatNaturalList([
      ...powerControl.map((p) => p.bnNormalized),
      ...formatDisplayItems(householdItems, true),
    ]);
    sentences.push(`${placeNames}-এ ${otherNames} প্রয়োজন।`);
  } else {
    if (places.length > 0) {
      const placeNames = formatNaturalList(places.map((p) => p.bnNormalized));
      sentences.push(
        subject.hasFamily
          ? `${subject.subjectNominative} ${placeNames}-এ যেতে চান।`
          : `আমি ${placeNames}-এ যেতে চাই।`
      );
    }

    if (powerControl.length > 0) {
      const names = formatNaturalList(powerControl.map((p) => p.bnNormalized));
      const actionWord =
        powerControl.length === 1 && powerControl[0].id === 'W213' ? 'জ্বালানো' : 'চালানো';
      sentences.push(`${names} ${actionWord} প্রয়োজন।`);
    }

    if (householdItems.length > 0) {
      const itemsText = formatNaturalList(formatDisplayItems(householdItems, true));
      sentences.push(`${subject.subjectPossessive} ${itemsText} প্রয়োজন।`);
    }
  }

  if (watchOrListen.length > 0) {
    if (watchOrListen.length === 1 && watchOrListen[0].id === 'W214') {
      sentences.push(
        subject.hasFamily
          ? `${subject.subjectNominative} টেলিভিশন দেখতে চান।`
          : 'আমি টেলিভিশন দেখতে চাই।'
      );
    } else if (watchOrListen.length === 1 && watchOrListen[0].id === 'W217') {
      sentences.push(
        subject.hasFamily
          ? `${subject.subjectNominative} অডিও ক্যাসেট শুনতে চান।`
          : 'আমি অডিও ক্যাসেট শুনতে চাই।'
      );
    } else {
      sentences.push('আমি টেলিভিশন দেখতে এবং অডিও ক্যাসেট শুনতে চাই।');
    }
  }

  return sentences;
};

export const buildAbstractSocialClauses = (buckets, subject) => {
  const { abstractConcepts, personRoles, people } = buckets;
  const sentences = [];

  const hasResponsibility = abstractConcepts.some((c) => c.id === 'W10');
  const hasInfo = abstractConcepts.some((c) => c.id === 'W99');
  const hasDebtor = personRoles.some((r) => r.id === 'W100');
  const hasTwin = personRoles.some((r) => r.id === 'W111');

  if (hasDebtor && hasInfo && hasResponsibility) {
    sentences.push('আমার দেনাদারের তথ্য এবং দায়িত্ব সম্পর্কে জানা প্রয়োজন।');
  } else if (hasDebtor && hasInfo) {
    sentences.push('আমার দেনাদারের তথ্য প্রয়োজন।');
  } else if (hasDebtor && hasResponsibility) {
    sentences.push('দেনাদারের বিষয়টি নিয়ে দায়িত্বশীলভাবে কথা বলা প্রয়োজন।');
  } else if (hasDebtor) {
    sentences.push('একজন দেনাদারের বিষয়ে আমার কথা বলা প্রয়োজন।');
  } else if (hasInfo && hasResponsibility) {
    sentences.push('এই দায়িত্ব সম্পর্কে আমার প্রয়োজনীয় তথ্য দরকার।');
  } else if (hasInfo) {
    sentences.push(`${subject.subjectPossessive} কিছু তথ্য প্রয়োজন।`);
  } else if (hasResponsibility) {
    sentences.push(
      subject.hasFamily
        ? `${subject.subjectPossessive} প্রতি আমার দায়িত্ব রয়েছে।`
        : 'আমি আমার দায়িত্ব পালন করতে চাই।'
    );
  }

  if (hasTwin) {
    if (people.length > 0) {
      const names = formatNaturalList(people.map((p) => p.bnNormalized));
      sentences.push(`আমার ${names} জমজ।`);
    } else {
      sentences.push('জমজ ভাই-বোনের বিষয়ে কথা বলতে চাই।');
    }
  }

  return sentences;
};

export const buildFamilyOnlyClause = (buckets) => {
  const { people } = buckets;
  if (people.length === 0) return [];
  const names = formatNaturalList(people.map((p) => p.bnNormalized));
  return [`আমি আমার ${names}-এর সাথে কথা বলতে চাই।`];
};

/**
 * Weighted interpretation scorer & selector (Phase 5):
 * Evaluates knowledge-base matches and compositional multi-domain interpretations
 * using graph cohesion, completeness, and consistency with recognized signs.
 */
export const evaluateAndSelectInterpretation = (context) => {
  const { buckets, subject, flags, uniqueSigns } = context;
  const knownIds = uniqueSigns.filter((s) => s.known && s.id).map((s) => s.id);
  const graphCohesion = computeGraphCohesionScore(knownIds);

  const candidates = [];

  // Candidate 1: Verified Knowledge Base combination (when all recognized signs match a known combo)
  if (!flags.hasUnknown && knownIds.length >= 2) {
    const kbMatch = lookupExactCombination(knownIds);
    if (kbMatch) {
      const score = Number(
        (0.42 * kbMatch.confidence + 0.33 * graphCohesion + 0.30).toFixed(3)
      );
      candidates.push({
        sentence: validateAndPolishSentence(kbMatch.bestSentence),
        confidence: kbMatch.confidence,
        status: kbMatch.ambiguityStatus || 'clear',
        score,
        comboId: kbMatch.comboId,
        relationship: kbMatch.relationship,
        graphCohesion,
      });
    }
  }

  // Candidate 2: Compositional multi-domain sentence construction (covers ALL 60 classes & arbitrary sequences)
  const clauses = [];
  if (flags.hasMedical) clauses.push(...buildMedicalClauses(buckets, subject, flags));
  if (flags.hasFoodOrDrink) clauses.push(...buildFoodClauses(buckets, subject));
  if (flags.hasWearableOrGrooming) clauses.push(...buildWearableGroomingClauses(buckets, subject));
  if (flags.hasHouseholdOrAppliance) clauses.push(...buildHouseholdApplianceClauses(buckets, subject));
  if (flags.hasAbstractOrRole) clauses.push(...buildAbstractSocialClauses(buckets, subject));
  if (clauses.length === 0 && subject.hasFamily) clauses.push(...buildFamilyOnlyClause(buckets));

  if (clauses.length > 0 && flags.hasUnknown) {
    const unknownText = formatNaturalList(buckets.unknown.map((u) => u.bnNormalized));
    clauses.push(`(${unknownText} সম্পর্কে আলাদাভাবে নিশ্চিত হওয়া যায়নি।)`);
  }

  const compositionalSentence = validateAndPolishSentence(clauses.join(' '));
  if (compositionalSentence) {
    const completeness = flags.hasUnknown ? 0.78 : 0.96;
    const baseConfidence = flags.hasUnknown ? 0.85 : Math.min(0.97, Number((0.88 + graphCohesion * 0.09).toFixed(2)));
    const score = Number(
      (0.35 * baseConfidence + 0.35 * graphCohesion + 0.3 * completeness).toFixed(3)
    );
    candidates.push({
      sentence: compositionalSentence,
      confidence: baseConfidence,
      status: flags.hasUnknown ? 'partial' : 'clear',
      score,
      comboId: null,
      relationship: 'compositional-multi-domain',
      graphCohesion,
    });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0] || null;
};
