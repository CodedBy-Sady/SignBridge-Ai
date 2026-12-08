import { generateContextualBengaliSentence } from './bengaliNlp/sentenceGenerator.js';
import { lookupSign } from './bengaliNlp/signDictionary.js';

const BDSL_FAMILY_SET = new Set(['বাবা', 'মা', 'ভাই', 'বোন', 'বৌ', 'চাচা', 'চাচী', 'দাদা/নানা', 'দাদী/নানী', 'দেবর', 'দুলাভাই', 'কন্যা', 'আত্মীয়']);
const BDSL_MEDICAL_SET = new Set(['ডাক্তার', 'চিকিৎসা', 'দুর্বল', 'ব্যান্ডেজ', 'ক্যাপসুল', 'ডেঙ্গু', 'বাত', 'চোখ ওঠা', 'দংশন', 'এইডস']);
const BDSL_DISEASE_SET = new Set(['বাত', 'ডেঙ্গু', 'চোখ ওঠা', 'দংশন', 'এইডস']);
const BDSL_MED_SUPPLY_SET = new Set(['ব্যান্ডেজ', 'ক্যাপসুল']);
const BDSL_FOOD_SET = new Set(['চা', 'আম', 'আলু', 'আনারস', 'আঙ্গুর', 'আপেল', 'বিস্কুট', 'বরই', 'কেক', 'চাল', 'চিনি', 'চিপস', 'চকলেট', 'ডাল']);
const BDSL_EVERYDAY_SET = new Set(['আমি', 'তুমি', 'কোথায়', 'কেমন', 'ভালো', 'ক্ষুধা', 'খাওয়া', 'থাকা', 'যাওয়া']);
const BDSL_HONORIFIC_FAMILY = new Set(['বাবা', 'মা', 'চাচা', 'চাচী', 'দাদা/নানা', 'দাদী/নানী', 'দুলাভাই']);

const formatBanglaList = (items) => {
  const unique = [...new Set(items)];
  if (unique.length === 0) return '';
  if (unique.length === 1) return unique[0];
  if (unique.length === 2) return `${unique[0]} এবং ${unique[1]}`;
  return `${unique.slice(0, -1).join(', ')} এবং ${unique[unique.length - 1]}`;
};

const getBanglaPossessive = (word) => {
  const map = {
    'মা': 'মায়ের',
    'বাবা': 'বাবার',
    'ভাই': 'ভাইয়ের',
    'বোন': 'বোনের',
    'বৌ': 'বৌয়ের',
    'চাচা': 'চাচার',
    'চাচী': 'চাচীর',
    'কন্যা': 'কন্যার',
    'দেবর': 'দেবরের',
    'দুলাভাই': 'দুলাভাইয়ের',
    'আত্মীয়': 'আত্মীয়ের',
    'দাদা/নানা': 'দাদার',
    'দাদী/নানী': 'দাদীর',
  };
  return map[word] || `${word}-এর`;
};

const formatFoodItems = (foodTokens) =>
  foodTokens.map((item) => {
    if (item === 'চা') return 'এক কাপ চা';
    if (item === 'ডাল') return 'গরম ডাল';
    return item;
  });

/**
 * Compositional Bangla NLG engine that handles everyday words + all 60 BdSLW60 nouns
 * across greetings, questions, health/emergency requests, food/hunger, and whereabouts.
 */
const buildNaturalBanglaSentence = (rawTokens) => {
  // Collapse consecutive duplicates while preserving sign order
  const tokens = rawTokens.filter((t, i) => i === 0 || t !== rawTokens[i - 1]);
  const tokenSet = new Set(tokens);
  const has = (word) => tokenSet.has(word);

  const family = [...new Set(tokens.filter((t) => BDSL_FAMILY_SET.has(t)))];
  const medical = [...new Set(tokens.filter((t) => BDSL_MEDICAL_SET.has(t)))];
  const diseases = medical.filter((m) => BDSL_DISEASE_SET.has(m));
  const medSupplies = medical.filter((m) => BDSL_MED_SUPPLY_SET.has(m));
  const food = [...new Set(tokens.filter((t) => BDSL_FOOD_SET.has(t)))];
  const others = [
    ...new Set(
      tokens.filter(
        (t) =>
          !BDSL_FAMILY_SET.has(t) &&
          !BDSL_MEDICAL_SET.has(t) &&
          !BDSL_FOOD_SET.has(t) &&
          !BDSL_EVERYDAY_SET.has(t)
      )
    ),
  ];

  const primaryFamily = family[0] || null;
  const isHonorific = primaryFamily ? BDSL_HONORIFIC_FAMILY.has(primaryFamily) : false;

  // Determine if "তুমি" modifies the family member (e.g., তুমি বাবা কেমন -> তোমার বাবা)
  const youIndex = tokens.indexOf('তুমি');
  const meIndex = tokens.indexOf('আমি');
  const famIndex = primaryFamily ? tokens.indexOf(primaryFamily) : -1;
  const isYourFamily = Boolean(primaryFamily && has('তুমি') && (!has('আমি') || youIndex < famIndex));
  const famPrefix = isYourFamily ? 'তোমার' : 'আমার';
  const famPossessive = primaryFamily ? `${famPrefix} ${getBanglaPossessive(primaryFamily)}` : 'আমার';
  const famPlain = primaryFamily ? `${famPrefix} ${primaryFamily}` : '';

  const sentences = [];

  // 1. Greeting & Wellbeing clause (ভালো, কেমন, আমি, তুমি, family)
  const hasGood = has('ভালো');
  const hasHow = has('কেমন');
  if (hasGood && hasHow) {
    if (primaryFamily && !has('আমি')) {
      sentences.push(`${famPlain} ভালো ${isHonorific ? 'আছেন' : 'আছে'}, তুমি কেমন আছো?`);
    } else if (primaryFamily && has('আমি') && meIndex > famIndex) {
      sentences.push(`${famPlain} ভালো ${isHonorific ? 'আছেন' : 'আছে'}, আমি ও ভালো আছি; তুমি কেমন আছো?`);
    } else {
      sentences.push('আমি ভালো আছি, তুমি কেমন আছো?');
    }
  } else if (hasGood) {
    const goodIdx = tokens.indexOf('ভালো');
    const youBoundToWhereOrGo =
      has('তুমি') && (has('কোথায়') || has('থাকা') || has('যাওয়া')) && youIndex > goodIdx;
    if (primaryFamily && !has('আমি')) {
      sentences.push(
        isYourFamily
          ? `${famPlain} কি ভালো ${isHonorific ? 'আছেন' : 'আছে'}?`
          : `${famPlain} ভালো ${isHonorific ? 'আছেন' : 'আছে'}।`
      );
    } else if (has('আমি') && has('তুমি') && !youBoundToWhereOrGo) {
      sentences.push('আমি এবং তুমি—দুজনেই ভালো আছি।');
    } else if (has('তুমি') && !has('আমি') && !youBoundToWhereOrGo) {
      sentences.push('তুমি কি ভালো আছো?');
    } else {
      sentences.push('আমি ভালো আছি।');
    }
  } else if (hasHow) {
    if (primaryFamily) {
      sentences.push(`${famPlain} কেমন ${isHonorific ? 'আছেন' : 'আছে'}?`);
    } else if (has('ডাক্তার')) {
      sentences.push('ডাক্তার সাহেব কেমন আছেন?');
    } else {
      sentences.push('তুমি কেমন আছো?');
    }
  }

  // 2. Location / Movement clause (কোথায়, থাকা, যাওয়া)
  const hasWhere = has('কোথায়');
  const hasStay = has('থাকা');
  const hasGo = has('যাওয়া');

  if (hasWhere && hasStay) {
    if (primaryFamily) {
      sentences.push(`${famPlain} কোথায় ${isHonorific ? 'থাকেন' : 'থাকে'}?`);
    } else if (has('আমি') && !has('তুমি')) {
      sentences.push('আমি কোথায় থাকব?');
    } else {
      sentences.push('তুমি কোথায় থাকো?');
    }
  } else if (hasWhere && hasGo) {
    if (primaryFamily && (!has('তুমি') || isYourFamily)) {
      sentences.push(`${famPlain} কোথায় ${isHonorific ? 'যাচ্ছেন' : 'যাচ্ছে'}?`);
    } else if (has('আমি') && !has('তুমি')) {
      sentences.push('আমি এখন কোথায় যাবো?');
    } else {
      sentences.push('তুমি কোথায় যাচ্ছো?');
    }
  } else if (hasWhere) {
    if (others.length > 0) {
      const targetList = formatBanglaList(others);
      sentences.push(
        primaryFamily
          ? `${famPossessive} ${targetList} কোথায় আছে?`
          : `দয়া করে বলবেন, আমার ${targetList} কোথায় আছে?`
      );
    } else if (medical.includes('ডাক্তার')) {
      sentences.push('ডাক্তার এখন কোথায় আছেন?');
    } else if (medSupplies.length > 0 && !medical.includes('দুর্বল') && !medical.includes('চিকিৎসা')) {
      sentences.push(`দয়া করে বলবেন, ${formatBanglaList(medSupplies)} কোথায় আছে?`);
    } else if (food.length > 0 && !has('ক্ষুধা') && !has('খাওয়া')) {
      sentences.push(`দয়া করে বলবেন, ${formatBanglaList(formatFoodItems(food))} কোথায় পাওয়া যাবে?`);
    } else if (primaryFamily) {
      sentences.push(`${famPlain} এখন কোথায় ${isHonorific ? 'আছেন' : 'আছে'}?`);
    } else {
      sentences.push('তুমি এখন কোথায় আছো?');
    }
  } else if (hasGo) {
    const dest = medical.includes('ডাক্তার')
      ? 'ডাক্তারের কাছে'
      : food.length > 0 && !has('ক্ষুধা') && !has('খাওয়া')
      ? `${formatBanglaList(food)} আনতে`
      : '';
    if (primaryFamily && !has('তুমি') && !has('আমি')) {
      sentences.push(`${famPlain} ${dest ? `${dest} ` : 'বাইরে '}${isHonorific ? 'যাচ্ছেন' : 'যাচ্ছে'}।`);
    } else if (has('তুমি') && !has('আমি')) {
      sentences.push(`তুমি কি ${dest ? `${dest} ` : 'এখন '}যাচ্ছো?`);
    } else {
      sentences.push(`আমি ${dest ? `${dest} ` : 'এখন '}যাচ্ছি।`);
    }
  } else if (hasStay) {
    if (primaryFamily && !has('তুমি') && !has('আমি')) {
      sentences.push(`${famPlain} আমাদের সাথেই ${isHonorific ? 'থাকছেন' : 'থাকছে'}।`);
    } else if (has('তুমি') && !has('আমি')) {
      sentences.push('তুমি কি এখানেই থাকবে?');
    } else {
      sentences.push('আমি এখানেই থাকছি।');
    }
  }

  // 3. Medical & Health clause (skip ডাক্তার if already handled by whereabouts/going/how)
  const handledDoctorEarlier =
    medical.includes('ডাক্তার') &&
    ((hasWhere && !medical.includes('দুর্বল') && !medical.includes('চিকিৎসা') && diseases.length === 0) ||
      (hasGo && !medical.includes('দুর্বল') && !medical.includes('চিকিৎসা') && diseases.length === 0) ||
      (hasHow && medical.length === 1));

  if (medical.length > 0 && !handledDoctorEarlier) {
    const hasWeak = medical.includes('দুর্বল');
    const hasDoctor = medical.includes('ডাক্তার');
    const hasTreatment = medical.includes('চিকিৎসা');

    const goodIdx = tokens.indexOf('ভালো');
    const meBoundToGood = has('আমি') && goodIdx !== -1 && Math.abs(meIndex - goodIdx) <= 1;
    const medSubjectPlain =
      primaryFamily && (!has('আমি') || famIndex < meIndex || meBoundToGood)
        ? famPlain
        : has('তুমি') && !has('আমি')
        ? 'তুমি'
        : 'আমি';
    const medSubjectPoss =
      primaryFamily && (!has('আমি') || famIndex < meIndex || meBoundToGood)
        ? famPossessive
        : has('তুমি') && !has('আমি')
        ? 'তোমার'
        : 'আমার';
    const medVerb =
      medSubjectPlain === 'আমি'
        ? 'করছি'
        : medSubjectPlain === 'তুমি'
        ? 'করছো'
        : isHonorific
        ? 'করছেন'
        : 'করছে';

    const supplyNote = medSupplies.length > 0 ? ` এবং ${formatBanglaList(medSupplies)}` : '';

    if (hasWeak && hasDoctor && hasTreatment) {
      sentences.push(
        `${medSubjectPlain} খুব দুর্বল বোধ ${medVerb}, জরুরি চিকিৎসা${supplyNote}-এর জন্য দ্রুত একজন ডাক্তার ডাকা প্রয়োজন।`
      );
    } else if (hasWeak && hasDoctor) {
      sentences.push(
        `${medSubjectPlain} অনেক দুর্বল বোধ ${medVerb}, দয়া করে দ্রুত একজন ডাক্তার ডাকুন${supplyNote ? ` এবং ${formatBanglaList(medSupplies)} এনে দিন` : ''}।`
      );
    } else if (diseases.length > 0 && hasDoctor) {
      sentences.push(
        `${medSubjectPoss} ${formatBanglaList(diseases)}-এর সমস্যার জন্য দ্রুত একজন ডাক্তার দেখানো${supplyNote} প্রয়োজন।`
      );
    } else if (medSupplies.length > 0 && hasDoctor) {
      sentences.push(
        `${medSubjectPoss} জন্য ${formatBanglaList(medSupplies)} এবং একজন ডাক্তারের পরামর্শ প্রয়োজন।`
      );
    } else if (hasDoctor && hasTreatment) {
      sentences.push(`${medSubjectPoss} জরুরি চিকিৎসার জন্য একজন ডাক্তারের সাথে কথা বলা প্রয়োজন।`);
    } else if (diseases.length > 0) {
      sentences.push(
        `${medSubjectPoss} ${formatBanglaList(diseases)}-এর সমস্যা${hasWeak ? ' এবং শরীর খুব দুর্বল লাগছে' : ' হয়েছে'}, দয়া করে দ্রুত ${supplyNote ? `${formatBanglaList(medSupplies)} ও ` : ''}চিকিৎসার ব্যবস্থা করুন।`
      );
    } else if (medSupplies.length > 0 && hasTreatment) {
      sentences.push(
        `দয়া করে ${medSubjectPoss} জন্য ${formatBanglaList(medSupplies)} ও জরুরি চিকিৎসার ব্যবস্থা করুন।`
      );
    } else if (medSupplies.length > 0 && hasWeak) {
      sentences.push(
        `${medSubjectPlain} খুব দুর্বল বোধ ${medVerb}, দয়া করে ${formatBanglaList(medSupplies)} এবং একটু সাহায্য করুন।`
      );
    } else if (medSupplies.length > 0 && !hasWhere) {
      sentences.push(`দয়া করে ${medSubjectPoss} জন্য ${formatBanglaList(medSupplies)} এনে দিন।`);
    } else if (hasDoctor) {
      sentences.push(`${medSubjectPoss} জন্য জরুরি একজন ডাক্তার প্রয়োজন।`);
    } else if (hasTreatment) {
      sentences.push(`দয়া করে ${medSubjectPoss} জরুরি চিকিৎসার ব্যবস্থা করুন।`);
    } else if (hasWeak) {
      sentences.push(
        medSubjectPlain === 'তুমি'
          ? 'তুমি কি দুর্বল বোধ করছো? একটু বিশ্রাম নাও এবং পানি খাও।'
          : `${medSubjectPlain} খুব দুর্বল বোধ ${medVerb}, দয়া করে একটু সাহায্য করুন।`
      );
    }
  }

  // 4. Hunger & Food clause (ক্ষুধা, খাওয়া, খাবার তালিকা)
  const hasHunger = has('ক্ষুধা');
  const hasEat = has('খাওয়া');
  const handledFoodWhere = food.length > 0 && hasWhere && !hasHunger && !hasEat;
  const handledFoodGo = food.length > 0 && hasGo && !hasHunger && !hasEat;

  if ((hasHunger || hasEat || food.length > 0) && !handledFoodWhere && !handledFoodGo) {
    const foodDesc = formatFoodItems(food);
    const foodRecipientPoss =
      primaryFamily && (!has('আমি') || famIndex < meIndex)
        ? famPossessive
        : has('তুমি') && !has('আমি')
        ? 'তোমার'
        : 'আমার';

    if (hasHunger) {
      if (has('তুমি') && !has('আমি') && !primaryFamily) {
        sentences.push(
          foodDesc.length > 0
            ? `তোমার কি ক্ষুধা লেগেছে? ${formatBanglaList(foodDesc)} খাবে?`
            : 'তোমার কি খুব ক্ষুধা লেগেছে?'
        );
      } else {
        sentences.push(
          foodDesc.length > 0
            ? `${foodRecipientPoss} খুব ক্ষুধা লেগেছে, দয়া করে ${formatBanglaList(foodDesc)} দিন।`
            : `${foodRecipientPoss} খুব ক্ষুধা লেগেছে, কিছু খেতে চাই।`
        );
      }
    } else if (hasEat && foodDesc.length > 0) {
      if (has('তুমি') && !has('আমি') && !primaryFamily) {
        sentences.push(`তুমি কি ${formatBanglaList(foodDesc)} খাবে?`);
      } else if (primaryFamily && (!has('আমি') || famIndex < meIndex)) {
        sentences.push(`${famPlain} ${formatBanglaList(foodDesc)} খেতে ${isHonorific ? 'চাইছেন' : 'চাইছে'}।`);
      } else {
        sentences.push(`আমি ${formatBanglaList(foodDesc)} খেতে চাই।`);
      }
    } else if (hasEat) {
      if (has('তুমি') && !has('আমি') && !primaryFamily) {
        sentences.push('তুমি কি কিছু খেয়েছো?');
      } else if (primaryFamily && (!has('আমি') || famIndex < meIndex)) {
        sentences.push(`${famPlain} এখন কিছু খেতে ${isHonorific ? 'চাইছেন' : 'চাইছে'}।`);
      } else {
        sentences.push('আমি এখন কিছু খেতে চাই।');
      }
    } else if (foodDesc.length > 0) {
      const targetRecipient =
        primaryFamily && (!has('আমি') || famIndex < meIndex) ? `${famPossessive} জন্য` : 'আমাকে';
      sentences.push(`দয়া করে ${targetRecipient} ${formatBanglaList(foodDesc)} দিন।`);
    }
  }

  // 5. Personal items / Household objects (if not already answered as "... কোথায় আছে?")
  if (others.length > 0 && !hasWhere) {
    const targetRecipient = primaryFamily ? famPossessive : 'আমার';
    sentences.push(`দয়া করে ${targetRecipient} জন্য ${formatBanglaList(others)} নিয়ে আসুন।`);
  }

  if (sentences.length > 0) {
    // Combine clauses naturally (use polite comma when appropriate)
    return sentences.join(' ');
  }

  // Standalone pronouns / family fallbacks
  if (primaryFamily && family.length > 1) {
    return `আমি ${famPrefix} ${formatBanglaList(family)}-এর সাথে কথা বলতে চাই।`;
  }
  if (primaryFamily) {
    return `${famPlain} আমার সাথেই ${isHonorific ? 'আছেন' : 'আছে'}।`;
  }
  if (has('আমি') && has('তুমি')) {
    return 'আমি এবং তুমি এখন কথা বলছি।';
  }
  if (has('আমি')) {
    return 'আমি এখানে আছি, কিছু বলতে চাই।';
  }
  if (has('তুমি')) {
    return 'তুমি কি আমার কথা বুঝতে পারছো?';
  }

  return `দয়া করে ${formatBanglaList(tokens)} সম্পর্কে সাহায্য করুন।`;
};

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
  const hasEverydaySign = tokenArray.some((t) => BDSL_EVERYDAY_SET.has(t));
  const isBangla =
    normalizedLang === 'bdsl' ||
    normalizedLang === 'bn' ||
    /[\u0980-\u09FF]/.test(tokenArray.join(' ')) ||
    hasKnownBdslSign ||
    hasEverydaySign;

  if (isBangla) {
    if (hasEverydaySign) {
      return {
        sentence: buildNaturalBanglaSentence(tokenArray),
        confidence: 0.94,
        source: 'bdsl-everyday-nlg',
        status: 'matched',
        lang: 'bn',
      };
    }
    return generateContextualBengaliSentence(tokenArray);
  }

  return {
    sentence: buildNaturalEnglishSentence(tokenArray),
    confidence: 0.92,
    source: 'asl-local-engine',
    lang: 'en',
  };
};
