import { formatNaturalList, formatDisplayItems } from './bengaliGrammar.js';
import { lookupExactCombination } from './combinationKnowledgeBase.js';
import { computeGraphCohesionScore } from './signRelationshipGraph.js';
import { validateAndPolishSentence } from './sentenceValidator.js';

const formatConditionPhrase = (cond, subject) => {
  switch (cond.id) {
    case 'W351':
      return `${subject.subjectPossessive} এইডস সংক্রান্ত চিকিৎসা ও পরামর্শ প্রয়োজন`;
    case 'W352':
      return `${subject.subjectPossessive} বাতের ব্যথা হচ্ছে`;
    case 'W356':
      return `${subject.subjectPossessive} চোখ ওঠার সমস্যা হয়েছে`;
    case 'W357':
      return `${subject.subjectPossessive} ডেঙ্গু জ্বর হয়েছে`;
    case 'W359':
      return `${subject.subjectPossessive} কোনো কিছুর দংশনে আঘাত লেগেছে`;
    default:
      return `${subject.subjectPossessive} ${cond.symptomPhrase || cond.bnNormalized} সমস্যা হচ্ছে`;
  }
};

export const buildEmergencyClauses = (buckets, subject, intent) => {
  if (!intent.signals.hasEmergency) return [];
  const { signals } = intent;

  if (signals.hasFamily) {
    if (buckets.medicalProfessionals.length > 0) {
      return [`${subject.subjectNominative} বিপদে পড়েছেন, দ্রুত একজন ডাক্তার ও সাহায্য প্রয়োজন।`];
    }
    return [`${subject.subjectNominative} বিপদে পড়েছেন, দয়া করে দ্রুত সাহায্য করুন।`];
  }
  if (buckets.medicalProfessionals.length > 0) {
    return ['জরুরি বিপদ হয়েছে, দ্রুত একজন ডাক্তার প্রয়োজন।'];
  }
  return ['বিপদে পড়েছি, দয়া করে আমাকে সাহায্য করুন।'];
};

export const buildMedicalClauses = (buckets, subject, flags, intent) => {
  const { medicalProfessionals, conditions, symptoms, medicalActions, medicalSupplies, illnessStates } = buckets;
  const { signals } = intent;
  const hasDoctor = medicalProfessionals.length > 0;
  const hasTreatment = medicalActions.length > 0;
  const hasWeak = symptoms.some((s) => s.id === 'W360');
  const hasSick = illnessStates.length > 0;
  const sentences = [];

  // Handle 2nd-person health question (e.g., তুমি + অসুস্থ + কেমন)
  if (subject.isSecondPerson && hasSick && signals.hasHow) {
    return ['তুমি কি অসুস্থ? এখন কেমন বোধ করছো?'];
  }
  if (subject.isSecondPerson && hasSick && !hasDoctor && !hasTreatment && !signals.hasHelp) {
    return ['তুমি কি অসুস্থ বোধ করছো?'];
  }

  // Handle explicit medical negation (e.g., না + চিকিৎসা, না + ডাক্তার, না + ওষুধ, না + অসুস্থ, না + দুর্বল)
  if (signals.hasNo && conditions.length === 0) {
    if (hasSick && !hasDoctor && !hasTreatment && medicalSupplies.length === 0 && !hasWeak) {
      if (subject.isSecondPerson) return ['তুমি কি অসুস্থ নও?'];
      return [subject.hasFamily ? `না, ${subject.subjectNominative} অসুস্থ নন।` : 'না, আমি অসুস্থ নই।'];
    }
    if (hasWeak && !hasDoctor && !hasTreatment && medicalSupplies.length === 0 && !hasSick) {
      if (subject.isSecondPerson) return ['তুমি কি দুর্বল অনুভব করছো না?'];
      return [subject.hasFamily ? `না, ${subject.subjectNominative} এখন দুর্বল নন।` : 'না, আমি এখন দুর্বল নই।'];
    }
    if (!hasSick && !hasWeak) {
      if (hasTreatment && hasDoctor) {
        return [`${subject.subjectPossessive} এখন ডাক্তার বা চিকিৎসা প্রয়োজন নেই।`];
      }
      if (hasTreatment) {
        return [`${subject.subjectPossessive} এখন চিকিৎসা প্রয়োজন নেই।`];
      }
      if (hasDoctor) {
        return [`${subject.subjectPossessive} এখন ডাক্তার প্রয়োজন নেই।`];
      }
      if (medicalSupplies.length > 0) {
        const noSupplyText = formatNaturalList(formatDisplayItems(medicalSupplies, true));
        return [`${subject.subjectPossessive} এখন ${noSupplyText} প্রয়োজন নেই।`];
      }
    }
  }

  // Handle location question for doctor or medical supplies (e.g., কোথায় + ডাক্তার, কোথায় + ওষুধ)
  if (signals.hasWhere && hasDoctor) {
    if (signals.hasHelp) {
      return ['দয়া করে সাহায্য করবেন, ডাক্তার কোথায় আছেন?'];
    }
    return ['দয়া করে বলবেন, ডাক্তার কোথায় আছেন?'];
  }
  if (signals.hasWhere && medicalSupplies.length > 0 && !hasTreatment && !hasSick && !hasWeak && conditions.length === 0) {
    const whereSupplyText = formatNaturalList(formatDisplayItems(medicalSupplies, true));
    return [`দয়া করে বলবেন, ${whereSupplyText} কোথায় পাওয়া যাবে?`];
  }

  // 1. State/symptom/condition description
  const stateParts = [];
  if (hasSick) {
    stateParts.push(
      subject.hasFamily
        ? `${subject.subjectNominative} অসুস্থ বোধ করছেন`
        : `${subject.subjectNominative} অসুস্থ বোধ ${subject.isSecondPerson ? 'করছো' : 'করছি'}`
    );
  }
  if (hasWeak) {
    stateParts.push(`${subject.subjectNominative} খুব দুর্বল ${subject.presentFeelVerb}`);
  }
  for (const cond of conditions) {
    stateParts.push(formatConditionPhrase(cond, subject));
  }

  const supplyText =
    medicalSupplies.length > 0 ? formatNaturalList(formatDisplayItems(medicalSupplies, true)) : '';
  const urgentPrefix = flags.hasSevereMedical || (hasSick && signals.hasHelp) ? 'দ্রুত ' : '';

  // Specific natural medical + help phrasing
  if (hasSick && hasDoctor && signals.hasHelp && !subject.hasFamily && !signals.hasSelf) {
    return ['অসুস্থ ব্যক্তির জন্য দ্রুত একজন ডাক্তার প্রয়োজন।'];
  }
  if (hasSick && signals.hasHelp && !hasDoctor && !hasTreatment && !supplyText && conditions.length === 0 && !hasWeak) {
    return subject.hasFamily
      ? [`${subject.subjectNominative} অসুস্থ, দয়া করে সাহায্য করুন।`]
      : ['আমি অসুস্থ, দয়া করে আমাকে সাহায্য করুন।'];
  }

  if (stateParts.length > 0) {
    sentences.push(`${stateParts.join(' এবং ')}।`);
  }

  // 2. Medical care / doctor / treatment / supplies need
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
    if (signals.hasNeed && !subject.hasFamily && !hasWeak && !hasSick && conditions.length === 0) {
      sentences.push('আমার একজন ডাক্তার প্রয়োজন।');
    } else {
      sentences.push(
        subject.hasFamily
          ? `${subject.subjectPossessive} জন্য ${urgentPrefix}একজন ডাক্তার দেখানো প্রয়োজন।`
          : `আমি ${urgentPrefix}একজন ডাক্তার দেখাতে চাই।`
      );
    }
  } else if (hasTreatment) {
    const yesPrefix = signals.hasYes ? 'হ্যাঁ, ' : '';
    sentences.push(
      signals.hasYes && !subject.hasFamily
        ? `${yesPrefix}আমি চিকিৎসা নিতে চাই।`
        : `${yesPrefix}${subject.subjectPossessive} ${urgentPrefix}চিকিৎসা প্রয়োজন।`
    );
  } else if (supplyText) {
    sentences.push(`${subject.subjectPossessive} ${supplyText} প্রয়োজন।`);
  } else if (signals.hasHelp && stateParts.length > 0) {
    sentences.push(`দয়া করে ${subject.subjectObject} সাহায্য করুন।`);
  }

  return sentences;
};

export const buildToiletClauses = (subject, intent) => {
  const { signals } = intent;
  if (!signals.hasToilet) return [];

  if (signals.hasWhere) {
    return ['দয়া করে বলবেন, টয়লেট কোথায়?'];
  }
  if (signals.hasNo) {
    return [`${subject.subjectPossessive} এখন টয়লেটে যেতে হবে না।`];
  }
  if (signals.hasHelp) {
    return ['টয়লেটে যাওয়ার জন্য দয়া করে আমাকে একটু সাহায্য করুন।'];
  }
  if (subject.hasFamily) {
    return [`${subject.subjectObject} টয়লেটে নিয়ে যেতে হবে।`];
  }
  if (subject.isSecondPerson) {
    return ['তোমার কি টয়লেটে যেতে হবে?'];
  }
  return ['আমার টয়লেটে যেতে হবে।'];
};

export const buildFoodClauses = (buckets, subject, intent) => {
  const { foods, drinks } = buckets;
  const { signals } = intent;
  const sentences = [];

  const edible = foods.filter((f) => f.verb === 'খেতে চাই');
  const staples = foods.filter((f) => f.verb !== 'খেতে চাই');
  const allItems = [...formatDisplayItems(drinks, true), ...formatDisplayItems(foods, true)];

  // Explicit negation with food/eat (e.g., আমি + খাওয়া + না, খাওয়া + না, ক্ষুধা + না)
  if (signals.hasNo) {
    if (signals.hasHunger && !signals.hasEat && allItems.length === 0) {
      if (subject.isSecondPerson) return ['তোমার কি ক্ষুধা নেই?'];
      return [subject.hasFamily ? `${subject.subjectPossessive} এখন ক্ষুধা নেই।` : 'আমার এখন ক্ষুধা নেই।'];
    }
    if (allItems.length > 0) {
      return [
        subject.hasFamily
          ? `${subject.subjectNominative} এখন ${formatNaturalList(allItems)} খেতে চান না।`
          : `আমি এখন ${formatNaturalList(allItems)} খেতে চাই না।`,
      ];
    }
    return [
      subject.hasFamily
        ? `${subject.subjectNominative} এখন খেতে চান না।`
        : 'আমি এখন খেতে চাই না।',
    ];
  }

  // Hunger state
  if (signals.hasHunger) {
    if (signals.hasNo) {
      if (subject.isSecondPerson) return ['তোমার কি ক্ষুধা নেই?'];
      return [subject.hasFamily ? `${subject.subjectPossessive} এখন ক্ষুধা নেই।` : 'আমার এখন ক্ষুধা নেই।'];
    }
    if (allItems.length > 0) {
      return [`আমার খুব ক্ষুধা লেগেছে, আমি ${formatNaturalList(allItems)} খেতে চাই।`];
    }
    return ['আমার খুব ক্ষুধা লেগেছে, আমি কিছু খেতে চাই।'];
  }

  // Eat + Need without specific food item
  if (allItems.length === 0 && signals.hasEat) {
    if (subject.isSecondPerson) {
      return ['তোমার কি কিছু খাওয়া প্রয়োজন?'];
    }
    if (subject.hasFamily) {
      return [`${subject.subjectPossessive} কিছু খাওয়া প্রয়োজন।`];
    }
    if (signals.hasYes) {
      return ['হ্যাঁ, আমি খেতে চাই।'];
    }
    return [signals.hasNeed ? 'আমার কিছু খাওয়া প্রয়োজন।' : 'আমি এখন কিছু খেতে চাই।'];
  }

  if (subject.hasFamily) {
    if (allItems.length > 0) {
      sentences.push(`${subject.subjectPossessive} জন্য ${formatNaturalList(allItems)} প্রয়োজন।`);
    }
    return sentences;
  }

  if (subject.isSecondPerson && allItems.length > 0) {
    return [`তোমার কি ${formatNaturalList(allItems)} প্রয়োজন?`];
  }

  const yesPrefix = signals.hasYes ? 'হ্যাঁ, ' : '';
  if (edible.length > 0 && drinks.length > 0) {
    const eatList = formatNaturalList(formatDisplayItems(edible, true));
    const drinkList = formatNaturalList(formatDisplayItems(drinks, true));
    sentences.push(`${yesPrefix}আমি ${eatList} খেতে এবং ${drinkList} পান করতে চাই।`);
  } else if (edible.length > 0) {
    sentences.push(
      signals.hasNeed
        ? `${yesPrefix}আমার ${formatNaturalList(formatDisplayItems(edible, true))} প্রয়োজন।`
        : `${yesPrefix}আমি ${formatNaturalList(formatDisplayItems(edible, true))} খেতে চাই।`
    );
  } else if (drinks.length > 0) {
    sentences.push(
      signals.hasNeed
        ? `${yesPrefix}আমার ${formatNaturalList(formatDisplayItems(drinks, true))} প্রয়োজন।`
        : `${yesPrefix}আমি ${formatNaturalList(formatDisplayItems(drinks, true))} পান করতে চাই।`
    );
  }

  if (staples.length > 0) {
    sentences.push(`${subject.subjectPossessive} ${formatNaturalList(formatDisplayItems(staples, true))} প্রয়োজন।`);
  }

  return sentences;
};

export const buildWearableGroomingClauses = (buckets, subject, intent) => {
  const combined = [...buckets.clothing, ...buckets.grooming];
  if (combined.length === 0) return [];

  const itemsText = formatNaturalList(formatDisplayItems(combined, true));
  if (intent.signals.hasNo) {
    return [`${subject.subjectPossessive} এখন ${itemsText} প্রয়োজন নেই।`];
  }
  return [`${subject.subjectPossessive} ${itemsText} প্রয়োজন।`];
};

export const buildHouseholdApplianceClauses = (buckets, subject, intent) => {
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
      if (intent.signals.hasWhere) {
        sentences.push(`দয়া করে বলবেন, ${placeNames} কোথায়?`);
      } else {
        sentences.push(
          subject.hasFamily
            ? `${subject.subjectNominative} ${placeNames}-এ যেতে চান।`
            : `আমি ${placeNames}-এ যেতে চাই।`
        );
      }
    }

    if (powerControl.length > 0) {
      const names = formatNaturalList(powerControl.map((p) => p.bnNormalized));
      const actionWord =
        powerControl.length === 1 && powerControl[0].id === 'W213' ? 'জ্বালানো' : 'চালানো';
      sentences.push(
        intent.signals.hasNo
          ? `${names} এখন ${actionWord} প্রয়োজন নেই।`
          : `${names} ${actionWord} প্রয়োজন।`
      );
    }

    if (householdItems.length > 0) {
      const itemsText = formatNaturalList(formatDisplayItems(householdItems, true));
      sentences.push(
        intent.signals.hasNo
          ? `${subject.subjectPossessive} এখন ${itemsText} প্রয়োজন নেই।`
          : `${subject.subjectPossessive} ${itemsText} প্রয়োজন।`
      );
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

export const buildEverydayCourtesyClauses = (buckets, subject, intent) => {
  const { signals } = intent;
  const sentences = [];

  if (signals.hasGood && signals.hasHow) {
    return ['আমি ভালো আছি, তুমি কেমন আছো?'];
  }
  if (signals.hasGood) {
    if (signals.hasNo) {
      if (subject.isSecondPerson) return ['তুমি কি ভালো নেই?'];
      return [subject.hasFamily ? `না, ${subject.subjectNominative} তেমন ভালো নেই।` : 'না, আমি এখন তেমন ভালো নেই।'];
    }
    return [subject.isSecondPerson ? 'তুমি কি ভালো আছো?' : 'আমি ভালো আছি।'];
  }
  if (signals.hasHow) {
    return [
      subject.hasFamily
        ? `${subject.subjectNominative} কেমন আছেন?`
        : 'তুমি কেমন আছো?',
    ];
  }
  if (signals.hasWhere && signals.hasStay) {
    return [subject.hasFamily ? `${subject.subjectNominative} কোথায় থাকেন?` : 'তুমি কোথায় থাকো?'];
  }
  if (signals.hasWhere && signals.hasGo) {
    return [signals.hasSelf && !signals.hasOther ? 'আমি কোথায় যাবো?' : 'তুমি কোথায় যাচ্ছো?'];
  }
  if (signals.hasWhere) {
    return [subject.hasFamily ? `${subject.subjectNominative} কোথায় আছেন?` : 'তুমি এখন কোথায় আছো?'];
  }
  if (signals.hasStay) {
    if (signals.hasNo && signals.hasNeed) {
      if (subject.isSecondPerson) return ['তোমার এখানে থাকতে হবে না।'];
      return [subject.hasFamily ? `${subject.subjectPossessive} এখানে থাকতে হবে না।` : 'না, আমার এখানে থাকতে হবে না।'];
    }
    if (signals.hasNo) {
      if (subject.isSecondPerson) return ['তুমি কি এখানে থাকবে না?'];
      return [subject.hasFamily ? `${subject.subjectNominative} এখানে থাকবেন না।` : 'না, আমি এখানে থাকব না।'];
    }
    if (signals.hasNeed) {
      if (subject.isSecondPerson) return ['তোমার কি এখানে থাকতে হবে?'];
      return [subject.hasFamily ? `${subject.subjectPossessive} এখানে থাকতে হবে।` : 'আমার এখানে থাকতে হবে।'];
    }
    return [subject.isSecondPerson ? 'তুমি কি এখানেই থাকবে?' : 'আমি এখানেই থাকছি।'];
  }
  if (signals.hasGo) {
    if (signals.hasNo && signals.hasNeed) {
      if (subject.isSecondPerson) return ['তোমার এখন যেতে হবে না।'];
      return [subject.hasFamily ? `${subject.subjectPossessive} এখন যেতে হবে না।` : 'না, আমার এখন যেতে হবে না।'];
    }
    if (signals.hasNo) {
      if (subject.isSecondPerson) return ['তুমি কি এখন যাচ্ছো না?'];
      return [subject.hasFamily ? `${subject.subjectNominative} এখন যাচ্ছেন না।` : 'না, আমি এখন যাচ্ছি না।'];
    }
    if (signals.hasNeed) {
      if (subject.isSecondPerson) return ['তোমার কি এখন যেতে হবে?'];
      return [subject.hasFamily ? `${subject.subjectPossessive} এখন যেতে হবে।` : 'আমার এখন যেতে হবে।'];
    }
    return [subject.isSecondPerson ? 'তুমি কি এখন যাচ্ছো?' : 'আমি এখন যাচ্ছি।'];
  }

  // Courtesy & Yes/No combinations
  if (signals.hasSorry && signals.hasThanks) {
    return ['দুঃখিত, এবং আপনার সাহায্যের জন্য ধন্যবাদ।'];
  }
  if (signals.hasSorry && signals.hasNo) {
    return ['দুঃখিত, এটি সম্ভব নয়।'];
  }
  if (signals.hasSorry && signals.hasHelp) {
    return ['দুঃখিত, দয়া করে আমাকে একটু সাহায্য করবেন কি?'];
  }
  if (signals.hasSorry && subject.hasFamily) {
    return [`${subject.subjectPossessive} পক্ষ থেকে আমি দুঃখিত।`];
  }
  if (signals.hasSorry) {
    return ['আমি আন্তরিকভাবে দুঃখিত।'];
  }
  if (signals.hasThanks && signals.hasHelp) {
    return ['আপনার সাহায্যের জন্য অনেক ধন্যবাদ।'];
  }
  if (signals.hasYes && signals.hasThanks) {
    return ['হ্যাঁ, ধন্যবাদ।'];
  }
  if (signals.hasNo && signals.hasThanks) {
    return ['না, ধন্যবাদ।'];
  }
  if (signals.hasThanks) {
    return ['আপনাকে অনেক ধন্যবাদ।'];
  }
  if (signals.hasHelp) {
    return [
      signals.hasNo
        ? 'আমার এখন সাহায্য প্রয়োজন নেই।'
        : subject.hasFamily
        ? `${subject.subjectPossessive} জন্য দয়া করে সাহায্য করুন।`
        : 'দয়া করে আমাকে একটু সাহায্য করুন।',
    ];
  }
  if (signals.hasYes) {
    return ['হ্যাঁ, ঠিক আছে।'];
  }
  if (signals.hasNo) {
    return ['না, এখন প্রয়োজন নেই।'];
  }
  if (signals.hasNeed) {
    return [`${subject.subjectPossessive} একটু সাহায্য প্রয়োজন।`];
  }
  if (signals.hasSelf && signals.hasOther) {
    return ['আমি এবং তুমি এখন কথা বলছি।'];
  }
  if (signals.hasSelf) {
    return ['আমি এখানে আছি, কিছু বলতে চাই।'];
  }
  if (signals.hasOther) {
    return ['তুমি কি আমার কথা বুঝতে পারছো?'];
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
  const { buckets, subject, flags, uniqueSigns, intent } = context;
  const knownIds = uniqueSigns.filter((s) => s.known && s.id).map((s) => s.id);
  const graphCohesion = computeGraphCohesionScore(knownIds);

  const candidates = [];

  // Candidate 1: Verified Knowledge Base combination (when all recognized signs match a known combo)
  if (!flags.hasUnknown && knownIds.length >= 2) {
    const kbMatch = lookupExactCombination(knownIds);
    if (kbMatch) {
      const score = Number(
        (0.42 * kbMatch.confidence + 0.33 * graphCohesion + 0.3).toFixed(3)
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

  // Candidate 2: Compositional priority-ordered sentence construction
  const clauses = [];
  if (intent.signals.hasEmergency) {
    clauses.push(...buildEmergencyClauses(buckets, subject, intent));
  }
  if (flags.hasMedical) {
    clauses.push(...buildMedicalClauses(buckets, subject, flags, intent));
  }
  if (intent.signals.hasToilet) {
    clauses.push(...buildToiletClauses(subject, intent));
  }
  if (flags.hasFoodOrDrink) {
    clauses.push(...buildFoodClauses(buckets, subject, intent));
  }
  if (flags.hasWearableOrGrooming) {
    clauses.push(...buildWearableGroomingClauses(buckets, subject, intent));
  }
  if (flags.hasHouseholdOrAppliance) {
    clauses.push(...buildHouseholdApplianceClauses(buckets, subject, intent));
  }
  if (flags.hasAbstractOrRole) {
    clauses.push(...buildAbstractSocialClauses(buckets, subject));
  }

  if (clauses.length === 0) {
    clauses.push(...buildEverydayCourtesyClauses(buckets, subject, intent));
  }
  if (clauses.length === 0 && subject.hasFamily) {
    clauses.push(...buildFamilyOnlyClause(buckets));
  }

  if (clauses.length > 0 && flags.hasUnknown) {
    const unknownText = formatNaturalList(buckets.unknown.map((u) => u.bnNormalized));
    clauses.push(`(${unknownText} সম্পর্কে আলাদাভাবে নিশ্চিত হওয়া যায়নি।)`);
  }

  const compositionalSentence = validateAndPolishSentence(clauses.join(' '));
  if (compositionalSentence) {
    const completeness = flags.hasUnknown ? 0.78 : 0.96;
    const baseConfidence = flags.hasUnknown
      ? 0.85
      : Math.min(0.97, Number((0.88 + graphCohesion * 0.09).toFixed(2)));
    const score = Number(
      (0.35 * baseConfidence + 0.35 * graphCohesion + 0.3 * completeness).toFixed(3)
    );
    candidates.push({
      sentence: compositionalSentence,
      confidence: baseConfidence,
      status: flags.hasUnknown ? 'partial' : 'clear',
      score,
      comboId: null,
      relationship: intent.primaryIntent,
      graphCohesion,
    });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0] || null;
};
