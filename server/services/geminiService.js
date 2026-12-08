import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
let genAI = null;

if (apiKey && apiKey !== 'YOUR_GEMINI_API_KEY') {
  genAI = new GoogleGenerativeAI(apiKey);
}

const BDSL_FAMILY_SET = new Set(['বাবা', 'মা', 'ভাই', 'বোন', 'বৌ', 'চাচা', 'চাচী', 'দাদা/নানা', 'দাদী/নানী', 'দেবর', 'দুলাভাই', 'কন্যা', 'আত্মীয়']);
const BDSL_MEDICAL_SET = new Set(['ডাক্তার', 'চিকিৎসা', 'দুর্বল', 'ব্যান্ডেজ', 'ক্যাপসুল', 'ডেঙ্গু', 'বাত', 'চোখ ওঠা', 'দংশন', 'এইডস']);
const BDSL_FOOD_SET = new Set(['চা', 'আম', 'আলু', 'আনারস', 'আঙ্গুর', 'আপেল', 'বিস্কুট', 'বরই', 'কেক', 'চাল', 'চিনি', 'চিপস', 'চকলেট', 'ডাল']);
const BDSL_EVERYDAY_SET = new Set(['আমি', 'তুমি', 'কোথায়', 'কেমন', 'ভালো', 'ক্ষুধা', 'খাওয়া', 'থাকা', 'যাওয়া']);

const formatBanglaList = (items) => {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} এবং ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} এবং ${items[items.length - 1]}`;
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
    'দাদা/নানা': 'দাদার',
    'দাদী/নানী': 'দাদীর',
  };
  return map[word] || `${word}-এর`;
};

const buildNaturalBanglaSentence = (tokens) => {
  const family = tokens.filter((t) => BDSL_FAMILY_SET.has(t));
  const medical = tokens.filter((t) => BDSL_MEDICAL_SET.has(t));
  const food = tokens.filter((t) => BDSL_FOOD_SET.has(t));
  const others = tokens.filter(
    (t) =>
      !BDSL_FAMILY_SET.has(t) &&
      !BDSL_MEDICAL_SET.has(t) &&
      !BDSL_FOOD_SET.has(t) &&
      !BDSL_EVERYDAY_SET.has(t)
  );

  const tokenSet = new Set(tokens);
  const has = (word) => tokenSet.has(word);

  const famPossessive = family.length > 0 ? getBanglaPossessive(family[0]) : '';
  const subject = family.length > 0 ? `আমার ${famPossessive}` : 'আমার';
  const subjectPlain = family.length > 0 ? `আমার ${family[0]}` : 'আমি';

  // Everyday conversation & greetings (আমি, তুমি, ভালো, কেমন, কোথায়, থাকা, যাওয়া, ক্ষুধা, খাওয়া)
  const clauses = [];
  if (has('ভালো') && has('কেমন')) {
    clauses.push('আমি ভালো আছি, তুমি কেমন আছো?');
  } else if (has('ভালো') && has('আমি') && !has('তুমি')) {
    clauses.push('আমি ভালো আছি।');
  } else if (has('তুমি') && has('ভালো') && !has('আমি') && !has('কেমন')) {
    clauses.push('তুমি কি ভালো আছো?');
  } else if (has('ভালো') && !has('কোথায়') && !has('ক্ষুধা') && !has('খাওয়া') && medical.length === 0 && food.length === 0) {
    clauses.push('আমি ভালো আছি।');
  } else if (has('কেমন')) {
    if (family.length > 0) {
      clauses.push(`আমার ${family[0]} কেমন আছেন?`);
    } else {
      clauses.push('তুমি কেমন আছো?');
    }
  }

  if (has('কোথায়') && has('থাকা')) {
    clauses.push(family.length > 0 ? `আমার ${family[0]} কোথায় থাকেন?` : 'তুমি কোথায় থাকো?');
  } else if (has('কোথায়') && has('যাওয়া')) {
    clauses.push(has('আমি') && !has('তুমি') ? 'আমি কোথায় যাবো?' : 'তুমি কোথায় যাচ্ছো?');
  } else if (has('কোথায়')) {
    if (family.length > 0) {
      clauses.push(`আমার ${family[0]} কোথায় আছেন?`);
    } else if (medical.includes('ডাক্তার')) {
      clauses.push('ডাক্তার কোথায় আছেন?');
    } else {
      clauses.push('তুমি এখন কোথায় আছো?');
    }
  } else if (has('থাকা') && !has('কেমন') && !has('ভালো')) {
    clauses.push(has('তুমি') ? 'তুমি কি এখানেই থাকবে?' : 'আমি এখানেই থাকছি।');
  } else if (has('যাওয়া')) {
    clauses.push(has('তুমি') ? 'তুমি কি এখন যাচ্ছো?' : 'আমি এখন যাচ্ছি।');
  }

  if (has('ক্ষুধা') || has('খাওয়া')) {
    const foodDesc = food.map((item) => (item === 'চা' ? 'এক কাপ চা' : item));
    if (has('ক্ষুধা')) {
      clauses.push(
        foodDesc.length > 0
          ? `আমার খুব ক্ষুধা লেগেছে, দয়া করে ${formatBanglaList(foodDesc)} দিন।`
          : 'আমার খুব ক্ষুধা লেগেছে, কিছু খেতে চাই।'
      );
    } else if (foodDesc.length > 0) {
      clauses.push(
        has('তুমি') && !has('আমি')
          ? `তুমি কি ${formatBanglaList(foodDesc)} খাবে?`
          : `আমি ${formatBanglaList(foodDesc)} খেতে চাই।`
      );
    } else {
      clauses.push(has('তুমি') && !has('আমি') ? 'তুমি কি খেয়েছো?' : 'আমি এখন কিছু খেতে চাই।');
    }
    if (clauses.length > 0) {
      return clauses.join(' ');
    }
  }

  if (clauses.length > 0 && medical.length === 0 && food.length === 0 && others.length === 0) {
    return clauses.join(' ');
  }

  if (medical.length > 0) {
    const hasWeak = medical.includes('দুর্বল');
    const hasDoctor = medical.includes('ডাক্তার');
    const hasTreatment = medical.includes('চিকিৎসা');
    const extras = medical.filter((m) => !['দুর্বল', 'ডাক্তার', 'চিকিৎসা'].includes(m));

    if (hasWeak && hasDoctor && hasTreatment) {
      return `${subjectPlain} খুব দুর্বল বোধ ${family.length ? 'করছেন' : 'করছি'}, জরুরি চিকিৎসার জন্য একজন ডাক্তার ডাকা প্রয়োজন।`;
    }
    if (hasWeak && hasDoctor) {
      return `${subjectPlain} অনেক দুর্বল বোধ ${family.length ? 'করছেন' : 'করছি'}, দয়া করে দ্রুত একজন ডাক্তার ডাকুন।`;
    }
    if (hasDoctor && hasTreatment) {
      return `${subject} জরুরি চিকিৎসার জন্য একজন ডাক্তারের সাথে কথা বলা প্রয়োজন।`;
    }
    if (extras.length > 0 && hasDoctor) {
      return `${subject} ${formatBanglaList(extras)}-এর সমস্যার জন্য দ্রুত একজন ডাক্তার দেখানো প্রয়োজন।`;
    }
    if (extras.length > 0) {
      return `${subject} জন্য দয়া করে ${formatBanglaList(extras)} এবং প্রয়োজনীয় চিকিৎসা সহায়তা দিন।`;
    }
    if (hasDoctor) {
      return `${subject} জন্য জরুরি একজন ডাক্তার প্রয়োজন।`;
    }
    if (hasTreatment) {
      return `দয়া করে ${subject} জরুরি চিকিৎসার ব্যবস্থা করুন।`;
    }
    if (hasWeak) {
      return `${subjectPlain} খুব দুর্বল বোধ ${family.length ? 'করছেন' : 'করছি'}, একটু সাহায্য করুন।`;
    }
  }

  if (food.length > 0) {
    const foodDesc = food.map((item) => (item === 'চা' ? 'এক কাপ চা' : item));
    const recipient = family.length > 0 ? `আমার ${famPossessive} জন্য ` : 'আমাকে ';
    return `দয়া করে ${recipient}${formatBanglaList(foodDesc)} দিন।`;
  }

  if (others.length > 0) {
    const recipient = family.length > 0 ? `আমার ${famPossessive} ` : 'আমার ';
    return `দয়া করে ${recipient}${formatBanglaList(others)} প্রয়োজন, একটু সাহায্য করবেন কি?`;
  }

  if (family.length > 0) {
    return `আমি আমার ${formatBanglaList(family)}-এর সাথে যোগাযোগ করতে চাই।`;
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

/**
 * Fallback linguistic reconstructor for isolated sign language glosses
 * when GEMINI_API_KEY is not configured or offline.
 */
const fallbackReconstruct = (glosses, isBangla = false) => {
  const tokens = Array.isArray(glosses)
    ? glosses.map((t) => String(t).trim()).filter(Boolean)
    : String(glosses).trim().split(/\s+/).filter(Boolean);

  if (tokens.length === 0) {
    return isBangla ? 'নমস্কার / আসসালামু আলাইকুম।' : 'Hello.';
  }

  if (isBangla) {
    const cleanStr = tokens.join(' ');
    const exactPhrases = {
      'ডাক্তার চিকিৎসা দুর্বল': 'আমার শরীর খুব দুর্বল লাগছে, চিকিৎসার জন্য জরুরি একজন ডাক্তার প্রয়োজন।',
      'বাবা মা': 'আমার বাবা এবং মা আমার সাথে আছেন।',
      'মা চা': 'দয়া করে আমার মায়ের জন্য এক কাপ চা দিন।',
      'বাবা চা': 'দয়া করে আমার বাবার জন্য এক কাপ চা দিন।',
      'ভাই বোন': 'তিনি আমার ভাই ও বোন।',
      'চিকিৎসা ব্যান্ডেজ': 'আমার ক্ষতস্থানে ব্যান্ডেজ ও জরুরি চিকিৎসা প্রয়োজন।',
      'তুমি কেমন': 'তুমি কেমন আছো?',
      'আমি ভালো': 'আমি ভালো আছি।',
      'আমি ভালো তুমি কেমন': 'আমি ভালো আছি, তুমি কেমন আছো?',
      'তুমি কেমন আমি ভালো': 'আমি ভালো আছি, তুমি কেমন আছো?',
      'তুমি কোথায় থাকা': 'তুমি কোথায় থাকো?',
      'তুমি কোথায় যাওয়া': 'তুমি কোথায় যাচ্ছো?',
      'আমি ক্ষুধা': 'আমার খুব ক্ষুধা লেগেছে, কিছু খেতে চাই।',
      'আমি খাওয়া': 'আমি এখন কিছু খেতে চাই।',
    };
    if (exactPhrases[cleanStr]) {
      return exactPhrases[cleanStr];
    }
    return buildNaturalBanglaSentence(tokens);
  }

  return buildNaturalEnglishSentence(tokens);
};

export const reconstructSentenceFromGlosses = async (glossTokens, conversationHistory = [], lang = 'asl') => {
  const glossInput = Array.isArray(glossTokens) ? glossTokens.join(' ') : String(glossTokens);

  if (!glossInput || !glossInput.trim()) {
    return {
      sentence: '',
      confidence: 0,
      source: 'empty'
    };
  }

  // Detect whether target is Bangla / BdSL
  const isBangla = lang.toLowerCase() === 'bdsl' || 
                   lang.toLowerCase() === 'bn' || 
                   /[\u0980-\u09FF]/.test(glossInput);

  // If Gemini API is available, invoke it
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      let prompt = '';
      if (isBangla) {
        prompt = `You are the linguistic translation engine for SignBridge AI, an assistive communication system for deaf individuals.
A deaf user produced the following Bangla Sign Language (BdSL) sign tokens:
"${glossInput}"

Recent conversation context:
${conversationHistory.slice(-3).map(m => `${m.sender_role}: ${m.final_content}`).join('\n') || 'None'}

TASK:
Convert these isolated Bangla sign language words into a single natural, polite, and grammatically complete Bengali sentence (বাংলা বাক্য).
The sentence will be vocalized to hearing people in Bangladesh via Text-to-Speech.
Examples:
- ["ডাক্তার", "চিকিৎসা", "দুর্বল"] -> "আমার শরীর খুব দুর্বল লাগছে, চিকিৎসার জন্য একজন ডাক্তার ডাকুন।"
- ["তুমি", "কোথায়", "থাকা"] -> "তুমি কোথায় থাকো?"
- ["তুমি", "কোথায়", "যাওয়া"] -> "তুমি কোথায় যাচ্ছো?"
- ["আমি", "ভালো", "তুমি", "কেমন"] -> "আমি ভালো আছি, তুমি কেমন আছো?"
- ["আমি", "ক্ষুধা"] -> "আমার খুব ক্ষুধা লেগেছে, কিছু খেতে চাই।"
- ["বাবা", "অসুস্থ", "হাসপাতাল"] -> "আমার বাবা খুব অসুস্থ, তাকে দ্রুত হাসপাতালে নেওয়া দরকার।"

Do NOT include English explanations, notes, or quotation marks. Output ONLY the reconstructed Bengali sentence.`;
      } else {
        prompt = `You are the linguistic translation engine for SignBridge AI, an assistive communication system for deaf individuals.
A deaf user produced the following American Sign Language (ASL) gloss tokens:
"${glossInput}"

Recent conversation context:
${conversationHistory.slice(-3).map(m => `${m.sender_role}: ${m.final_content}`).join('\n') || 'None'}

TASK:
Convert these isolated sign language glosses into a single natural, grammatically correct, polite English sentence representing what the deaf speaker wants to communicate.
Do NOT include explanations, notes, or quotes. Output ONLY the reconstructed sentence.`;
      }

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim().replace(/^["']|["']$/g, '');

      return {
        sentence: text,
        confidence: 0.95,
        source: 'gemini-1.5-flash',
        lang: isBangla ? 'bn' : 'en'
      };
    } catch (error) {
      console.warn('[Gemini API Notice] Fallback used due to:', error.message);
    }
  }

  // Deterministic high-quality fallback
  return {
    sentence: fallbackReconstruct(glossTokens, isBangla),
    confidence: 0.90,
    source: 'linguistic-heuristics-fallback',
    lang: isBangla ? 'bn' : 'en'
  };
};
