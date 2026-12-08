import { generateContextualBengaliSentence } from './bengaliNlp/sentenceGenerator.js';
import { lookupSign } from './bengaliNlp/signDictionary.js';

const BDSL_FAMILY_SET = new Set(['বাবা', 'মা', 'ভাই', 'বোন', 'বৌ', 'চাচা', 'চাচী', 'দাদা/নানা', 'দাদী/নানী', 'দেবর', 'দুলাভাই', 'কন্যা', 'আত্মীয়']);
const BDSL_MEDICAL_SET = new Set(['ডাক্তার', 'চিকিৎসা', 'দুর্বল', 'অসুস্থ', 'ব্যান্ডেজ', 'ক্যাপসুল', 'ওষুধ', 'ডেঙ্গু', 'বাত', 'চোখ ওঠা', 'দংশন', 'এইডস']);
const BDSL_DISEASE_SET = new Set(['বাত', 'ডেঙ্গু', 'চোখ ওঠা', 'দংশন', 'এইডস']);
const BDSL_MED_SUPPLY_SET = new Set(['ব্যান্ডেজ', 'ক্যাপসুল', 'ওষুধ']);
const BDSL_FOOD_SET = new Set(['চা', 'আম', 'আলু', 'আনারস', 'আঙ্গুর', 'আপেল', 'বিস্কুট', 'বরই', 'কেক', 'চাল', 'চিনি', 'চিপস', 'চকলেট', 'ডাল']);
const BDSL_EVERYDAY_SET = new Set([
  'আমি', 'তুমি', 'কোথায়', 'কেমন', 'ভালো', 'ক্ষুধা', 'খাওয়া', 'থাকা', 'যাওয়া',
  'হ্যাঁ', 'না', 'ধন্যবাদ', 'দুঃখিত', 'অসুস্থ', 'টয়লেট', 'সাহায্য', 'বিপদ', 'লাগবে', 'ওষুধ',
]);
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
  const hasYes = has('হ্যাঁ');
  const hasNo = has('না');
  const hasThanks = has('ধন্যবাদ');
  const hasSorry = has('দুঃখিত');
  const hasDanger = has('বিপদ');
  const hasHelp = has('সাহায্য');
  const hasToilet = has('টয়লেট');
  const hasNeed = has('লাগবে');

  // 0. Emergency / Danger Alert (বিপদ)
  if (hasDanger) {
    if (primaryFamily) {
      sentences.push(`${famPlain} বড় বিপদে ${isHonorific ? 'পড়েছেন' : 'পড়েছে'}, দয়া করে দ্রুত সাহায্য করুন!`);
    } else {
      sentences.push('সাবধান! আমি বড় বিপদে পড়েছি, দয়া করে দ্রুত আমাকে সাহায্য করুন!');
    }
  }

  // 1. Greeting & Wellbeing clause (ভালো, কেমন, আমি, তুমি, family)
  const hasGood = has('ভালো');
  const hasHow = has('কেমন');
  if (hasNo && hasGood && !hasHow) {
    sentences.push(
      primaryFamily
        ? `না, ${famPlain} এখন তেমন ভালো ${isHonorific ? 'নেই' : 'নেই'}।`
        : 'না, আমি এখন তেমন ভালো নেই।'
    );
  } else if (hasGood && hasHow) {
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

  // 1b. Toilet / Washroom request (টয়লেট)
  const hasWhere = has('কোথায়');
  const hasStay = has('থাকা');
  const hasGo = has('যাওয়া');

  if (hasToilet) {
    if (hasWhere) {
      sentences.push('দয়া করে বলবেন, টয়লেট কোথায় আছে?');
    } else if (hasGo || hasHelp || hasNeed) {
      sentences.push('আমাকে একটু টয়লেটে যেতে হবে, দয়া করে পথ দেখিয়ে সাহায্য করবেন কি?');
    } else {
      sentences.push('দয়া করে বলবেন, এখান থেকে টয়লেট কোন দিকে?');
    }
  }

  // 2. Location / Movement clause (কোথায়, থাকা, যাওয়া) — skip if already handled by টয়লেট
  if (hasWhere && hasStay && !hasToilet) {
    if (primaryFamily) {
      sentences.push(`${famPlain} কোথায় ${isHonorific ? 'থাকেন' : 'থাকে'}?`);
    } else if (has('আমি') && !has('তুমি')) {
      sentences.push('আমি কোথায় থাকব?');
    } else {
      sentences.push('তুমি কোথায় থাকো?');
    }
  } else if (hasWhere && hasGo && !hasToilet) {
    if (primaryFamily && (!has('তুমি') || isYourFamily)) {
      sentences.push(`${famPlain} কোথায় ${isHonorific ? 'যাচ্ছেন' : 'যাচ্ছে'}?`);
    } else if (has('আমি') && !has('তুমি')) {
      sentences.push('আমি এখন কোথায় যাবো?');
    } else {
      sentences.push('তুমি কোথায় যাচ্ছো?');
    }
  } else if (hasWhere && !hasToilet) {
    if (others.length > 0) {
      const targetList = formatBanglaList(others);
      sentences.push(
        primaryFamily
          ? `${famPossessive} ${targetList} কোথায় আছে?`
          : `দয়া করে বলবেন, আমার ${targetList} কোথায় আছে?`
      );
    } else if (medical.includes('ডাক্তার')) {
      sentences.push('ডাক্তার এখন কোথায় আছেন?');
    } else if (medSupplies.length > 0 && !medical.includes('দুর্বল') && !medical.includes('অসুস্থ') && !medical.includes('চিকিৎসা')) {
      sentences.push(`দয়া করে বলবেন, ${formatBanglaList(medSupplies)} কোথায় আছে?`);
    } else if (food.length > 0 && !has('ক্ষুধা') && !has('খাওয়া')) {
      sentences.push(`দয়া করে বলবেন, ${formatBanglaList(formatFoodItems(food))} কোথায় পাওয়া যাবে?`);
    } else if (primaryFamily) {
      sentences.push(`${famPlain} এখন কোথায় ${isHonorific ? 'আছেন' : 'আছে'}?`);
    } else {
      sentences.push('তুমি এখন কোথায় আছো?');
    }
  } else if (hasGo && !hasToilet) {
    const dest = medical.includes('ডাক্তার')
      ? 'ডাক্তারের কাছে'
      : food.length > 0 && !has('ক্ষুধা') && !has('খাওয়া')
      ? `${formatBanglaList(food)} আনতে`
      : '';
    if (hasNo && !has('তুমি')) {
      sentences.push(`না, আমি এখন ${dest ? `${dest} ` : ''}যাচ্ছি না।`);
    } else if (primaryFamily && !has('তুমি') && !has('আমি')) {
      sentences.push(`${famPlain} ${dest ? `${dest} ` : 'বাইরে '}${isHonorific ? 'যাচ্ছেন' : 'যাচ্ছে'}।`);
    } else if (has('তুমি') && !has('আমি')) {
      sentences.push(`তুমি কি ${dest ? `${dest} ` : 'এখন '}যাচ্ছো?`);
    } else {
      sentences.push(`আমি ${dest ? `${dest} ` : 'এখন '}যাচ্ছি।`);
    }
  } else if (hasStay && !hasToilet) {
    if (hasNo && !has('তুমি')) {
      sentences.push('না, আমি এখানে থাকব না।');
    } else if (primaryFamily && !has('তুমি') && !has('আমি')) {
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
    const hasSick = medical.includes('অসুস্থ');
    const hasDoctor = medical.includes('ডাক্তার');
    const hasTreatment = medical.includes('চিকিৎসা');
    const stateDesc = hasSick && hasWeak ? 'খুব অসুস্থ ও দুর্বল' : hasSick ? 'অসুস্থ' : hasWeak ? 'খুব দুর্বল' : '';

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

    if (stateDesc && hasDoctor && hasTreatment) {
      sentences.push(
        `${medSubjectPlain} ${stateDesc} বোধ ${medVerb}, জরুরি চিকিৎসা${supplyNote}-এর জন্য দ্রুত একজন ডাক্তার ডাকা প্রয়োজন।`
      );
    } else if (stateDesc && hasDoctor) {
      sentences.push(
        `${medSubjectPlain} অনেক ${stateDesc.replace(/^খুব\s+/, '')} বোধ ${medVerb}, দয়া করে দ্রুত একজন ডাক্তার ডাকুন${supplyNote ? ` এবং ${formatBanglaList(medSupplies)} এনে দিন` : ''}।`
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
        `${medSubjectPoss} ${formatBanglaList(diseases)}-এর সমস্যা${stateDesc ? ` ও শরীর ${stateDesc} লাগছে` : ' হয়েছে'}, দয়া করে দ্রুত ${supplyNote ? `${formatBanglaList(medSupplies)} ও ` : ''}চিকিৎসার ব্যবস্থা করুন।`
      );
    } else if (medSupplies.length > 0 && hasTreatment) {
      sentences.push(
        `দয়া করে ${medSubjectPoss} জন্য ${formatBanglaList(medSupplies)} ও জরুরি চিকিৎসার ব্যবস্থা করুন।`
      );
    } else if (medSupplies.length > 0 && stateDesc) {
      sentences.push(
        `${medSubjectPlain} ${stateDesc} বোধ ${medVerb}, দয়া করে দ্রুত ${formatBanglaList(medSupplies)} এনে দিন।`
      );
    } else if (medSupplies.length > 0 && !hasWhere) {
      sentences.push(
        hasNo
          ? `না, ${medSubjectPoss} এখন ${formatBanglaList(medSupplies)} লাগবে না।`
          : `${medSubjectPoss} জন্য জরুরি ${formatBanglaList(medSupplies)} ${hasNeed ? 'লাগবে' : 'প্রয়োজন'}।`
      );
    } else if (hasDoctor) {
      sentences.push(`${medSubjectPoss} জন্য জরুরি একজন ডাক্তার প্রয়োজন।`);
    } else if (hasTreatment) {
      sentences.push(`দয়া করে ${medSubjectPoss} জরুরি চিকিৎসার ব্যবস্থা করুন।`);
    } else if (stateDesc) {
      sentences.push(
        medSubjectPlain === 'তুমি'
          ? `তুমি কি ${stateDesc} বোধ করছো? একটু বিশ্রাম নাও এবং প্রয়োজনে ডাক্তার দেখাও।`
          : hasSick
          ? `${medSubjectPlain} ${stateDesc} বোধ ${medVerb}, দয়া করে একটু সাহায্য ও বিশ্রামের ব্যবস্থা করুন।`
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

    if (hasNo && !has('তুমি')) {
      sentences.push(
        foodDesc.length > 0
          ? `না, ${foodRecipientPoss} এখন ${formatBanglaList(foodDesc)} খাওয়ার ইচ্ছা নেই।`
          : `না, ${foodRecipientPoss} এখন খাওয়ার ইচ্ছা নেই।`
      );
    } else if (hasHunger) {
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
        sentences.push(
          hasNeed
            ? `আমার এখন ${formatBanglaList(foodDesc)} খাওয়া লাগবে, দয়া করে দিন।`
            : `আমি ${formatBanglaList(foodDesc)} খেতে চাই।`
        );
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
      sentences.push(
        hasNeed
          ? `${foodRecipientPoss} এখন ${formatBanglaList(foodDesc)} লাগবে।`
          : `দয়া করে ${targetRecipient} ${formatBanglaList(foodDesc)} দিন।`
      );
    }
  }

  // 5. Personal items / Household objects (if not already answered as "... কোথায় আছে?")
  if (others.length > 0 && !hasWhere) {
    const targetRecipient = primaryFamily ? famPossessive : 'আমার';
    sentences.push(
      hasNo
        ? `না, ${targetRecipient} এখন ${formatBanglaList(others)} লাগবে না।`
        : hasNeed
        ? `${targetRecipient} এখন ${formatBanglaList(others)} লাগবে।`
        : `দয়া করে ${targetRecipient} জন্য ${formatBanglaList(others)} নিয়ে আসুন।`
    );
  }

  // 6. General Help / Need when not yet covered by emergency/toilet/items/medical
  if (hasHelp && !hasDanger && !hasToilet && medical.length === 0) {
    if (sentences.length > 0 && !sentences.some((s) => s.includes('সাহায্য'))) {
      sentences.push('দয়া করে একটু সাহায্য করুন।');
    } else if (sentences.length === 0) {
      sentences.push(
        primaryFamily
          ? `${famPossessive} জন্য দয়া করে একটু সাহায্য করুন।`
          : 'দয়া করে আমাকে একটু সাহায্য করুন।'
      );
    }
  }

  if (sentences.length === 0 && hasNeed) {
    sentences.push(
      hasNo
        ? 'না, আমার আপাতত কিছু লাগবে না।'
        : 'আমার এখন এটি জরুরি লাগবে, দয়া করে সাহায্য করুন।'
    );
  }

  // Wrap apology, affirmative/negative prefix, and thank-you cleanly
  if (sentences.length > 0) {
    let result = sentences.join(' ');
    if (hasSorry && !result.includes('দুঃখিত')) {
      result = `আমি দুঃখিত। ${result}`;
    }
    if (hasYes && !/^হ্যাঁ/.test(result)) {
      result = `হ্যাঁ, ${result}`;
    } else if (hasNo && !/^না/.test(result) && !result.includes('না।') && !result.includes('নেই')) {
      result = `না, ${result}`;
    }
    if (hasThanks && !result.includes('ধন্যবাদ')) {
      result = `${result.replace(/।$/, '')}, অনেক ধন্যবাদ!`;
    }
    return result;
  }

  // Standalone courteous / affirmative / negative / pronoun fallbacks
  if (hasSorry && hasThanks) {
    return 'আমি দুঃখিত, তবুও আপনার সহযোগিতার জন্য অনেক ধন্যবাদ!';
  }
  if (hasSorry) {
    return 'আমি অত্যন্ত দুঃখিত, দয়া করে কিছু মনে করবেন না।';
  }
  if (hasThanks) {
    return hasHelp ? 'সাহায্যের জন্য আপনাকে অনেক ধন্যবাদ!' : 'আপনাকে অনেক ধন্যবাদ!';
  }
  if (hasYes) {
    return 'হ্যাঁ, আমি বুঝতে পেরেছি এবং একমত।';
  }
  if (hasNo) {
    return 'না, আমার এখন এটি প্রয়োজন নেই।';
  }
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
