/**
 * Complete BDSLW60 Sign Dictionary (60 classes from ai_engine/bdsl60_metadata.json).
 * Maps Bangla labels, English dataset labels, and class IDs (W1-W360) without inventing classes.
 */

export const BDSLW60_ENTRIES = [
  // Family (14)
  { id: 'W1', bn: 'বাবা', en: 'Father', cat: 'family', role: 'person', possessive: 'বাবার', pluralLabel: 'বাবা' },
  { id: 'W2', bn: 'আত্মীয়', en: 'Relatives', cat: 'family', role: 'person', possessive: 'আত্মীয়ের', plural: true },
  { id: 'W3', bn: 'ভাই', en: 'Brother', cat: 'family', role: 'person', possessive: 'ভাইয়ের' },
  { id: 'W4', bn: 'বোন', en: 'Sister', cat: 'family', role: 'person', possessive: 'বোনের' },
  { id: 'W5', bn: 'বৌ', en: 'Wife', cat: 'family', role: 'person', possessive: 'স্ত্রীর' },
  { id: 'W6', bn: 'চাচা', en: 'Uncle', cat: 'family', role: 'person', possessive: 'চাচার' },
  { id: 'W7', bn: 'চাচী', en: 'Aunt', cat: 'family', role: 'person', possessive: 'চাচীর' },
  { id: 'W8', bn: 'দাদা/নানা', en: 'Grandfather', cat: 'family', role: 'person', possessive: 'দাদা-নানার' },
  { id: 'W9', bn: 'দাদী/নানী', en: 'Grandmother', cat: 'family', role: 'person', possessive: 'দাদী-নানীর' },
  { id: 'W10', bn: 'দায়িত্ব', en: 'Responsibility', cat: 'family', role: 'abstract_concept', possessive: 'দায়িত্বের' },
  { id: 'W11', bn: 'দেবর', en: 'Brother-in-law', cat: 'family', role: 'person', possessive: 'দেবরের' },
  { id: 'W12', bn: 'দুলাভাই', en: "Brother-in-law (Sister's husband)", cat: 'family', role: 'person', possessive: 'দুলাভাইয়ের' },
  { id: 'W19', bn: 'কন্যা', en: 'Daughter', cat: 'family', role: 'person', possessive: 'মেয়ের' },
  { id: 'W20', bn: 'মা', en: 'Mother', cat: 'family', role: 'person', possessive: 'মায়ের' },

  // Food & Fruits (14)
  { id: 'W37', bn: 'আম', en: 'Mango', cat: 'food', role: 'food_fruit', verb: 'খেতে চাই', measure: 'আম' },
  { id: 'W38', bn: 'আলু', en: 'Potato', cat: 'food', role: 'food_staple', verb: 'খেতে চাই', measure: 'আলু' },
  { id: 'W39', bn: 'আনারস', en: 'Pineapple', cat: 'food', role: 'food_fruit', verb: 'খেতে চাই', measure: 'আনারস' },
  { id: 'W40', bn: 'আঙ্গুর', en: 'Grapes', cat: 'food', role: 'food_fruit', verb: 'খেতে চাই', measure: 'আঙ্গুর' },
  { id: 'W41', bn: 'আপেল', en: 'Apple', cat: 'food', role: 'food_fruit', verb: 'খেতে চাই', measure: 'একটি আপেল' },
  { id: 'W42', bn: 'বিস্কুট', en: 'Biscuit', cat: 'food', role: 'food_snack', verb: 'খেতে চাই', measure: 'বিস্কুট' },
  { id: 'W43', bn: 'বরই', en: 'Plum/Jujube', cat: 'food', role: 'food_fruit', verb: 'খেতে চাই', measure: 'বরই' },
  { id: 'W44', bn: 'কেক', en: 'Cake', cat: 'food', role: 'food_snack', verb: 'খেতে চাই', measure: 'এক টুকরো কেক' },
  { id: 'W45', bn: 'চা', en: 'Tea', cat: 'food', role: 'food_drink', verb: 'পান করতে চাই', measure: 'এক কাপ চা' },
  { id: 'W46', bn: 'চাল', en: 'Rice', cat: 'food', role: 'food_staple', verb: 'প্রয়োজন', measure: 'চাল' },
  { id: 'W47', bn: 'চিনি', en: 'Sugar', cat: 'food', role: 'food_staple', verb: 'প্রয়োজন', measure: 'একটু চিনি' },
  { id: 'W48', bn: 'চিপস', en: 'Chips', cat: 'food', role: 'food_snack', verb: 'খেতে চাই', measure: 'চিপস' },
  { id: 'W49', bn: 'চকলেট', en: 'Chocolate', cat: 'food', role: 'food_snack', verb: 'খেতে চাই', measure: 'একটি চকলেট' },
  { id: 'W50', bn: 'ডাল', en: 'Lentils', cat: 'food', role: 'food_staple', verb: 'খেতে চাই', measure: 'ডাল' },

  // Daily & Items (12)
  { id: 'W91', bn: 'বোতাম', en: 'Button', cat: 'items', role: 'clothing_accessory', verb: 'প্রয়োজন' },
  { id: 'W92', bn: 'টুপি', en: 'Cap', cat: 'items', role: 'clothing', verb: 'পরতে চাই', measure: 'একটি টুপি' },
  { id: 'W93', bn: 'চাদর', en: 'Shawl', cat: 'items', role: 'clothing', verb: 'প্রয়োজন', measure: 'একটি চাদর' },
  { id: 'W94', bn: 'চিরুনি', en: 'Comb', cat: 'items', role: 'grooming', verb: 'প্রয়োজন', measure: 'একটি চিরুনি' },
  { id: 'W95', bn: 'চশমা', en: 'Spectacles', cat: 'items', role: 'clothing', verb: 'প্রয়োজন', measure: 'চশমা' },
  { id: 'W96', bn: 'চুড়ি', en: 'Bangles', cat: 'items', role: 'clothing_accessory', verb: 'প্রয়োজন', measure: 'চুড়ি' },
  { id: 'W97', bn: 'ক্লিপ', en: 'Hair Clip', cat: 'items', role: 'grooming', verb: 'প্রয়োজন', measure: 'একটি ক্লিপ' },
  { id: 'W98', bn: 'ক্রিম', en: 'Cream', cat: 'items', role: 'grooming', verb: 'প্রয়োজন', measure: 'ক্রিম' },
  { id: 'W99', bn: 'তথ্য', en: 'Data/Info', cat: 'items', role: 'abstract_concept', verb: 'প্রয়োজন' },
  { id: 'W100', bn: 'দেনাদার', en: 'Debtor', cat: 'items', role: 'person_role', possessive: 'দেনাদারের' },
  { id: 'W111', bn: 'জমজ', en: 'Twin', cat: 'items', role: 'person_role', possessive: 'জমজের' },
  { id: 'W112', bn: 'জুতা', en: 'Shoe', cat: 'items', role: 'clothing', verb: 'প্রয়োজন', measure: 'এক জোড়া জুতা' },

  // Household & Lifestyle (10)
  { id: 'W211', bn: 'টুথপেস্ট', en: 'Toothpaste', cat: 'household', role: 'grooming', verb: 'প্রয়োজন', measure: 'টুথপেস্ট' },
  { id: 'W212', bn: 'টি-শার্ট', en: 'T-shirt', cat: 'household', role: 'clothing', verb: 'প্রয়োজন', measure: 'একটি টি-শার্ট' },
  { id: 'W213', bn: 'টিউবলাইট', en: 'Tubelight', cat: 'household', role: 'appliance', verb: 'জ্বালানো প্রয়োজন', measure: 'টিউবলাইট' },
  { id: 'W214', bn: 'টেলিভিশন', en: 'Television', cat: 'household', role: 'appliance', verb: 'দেখতে চাই', measure: 'টেলিভিশন' },
  { id: 'W215', bn: 'এসি', en: 'Air Conditioner', cat: 'household', role: 'appliance', verb: 'চালানো প্রয়োজন', measure: 'এসি' },
  { id: 'W216', bn: 'অ্যাপার্টমেন্ট', en: 'Apartment', cat: 'household', role: 'place', verb: 'যাব', measure: 'অ্যাপার্টমেন্ট' },
  { id: 'W217', bn: 'অডিও ক্যাসেট', en: 'Audio Cassette', cat: 'household', role: 'appliance', verb: 'শুনতে চাই', measure: 'অডিও ক্যাসেট' },
  { id: 'W218', bn: 'আয়না', en: 'Looking Mirror', cat: 'household', role: 'household_item', verb: 'প্রয়োজন', measure: 'একটি আয়না' },
  { id: 'W219', bn: 'বালতি', en: 'Water Bucket', cat: 'household', role: 'household_item', verb: 'প্রয়োজন', measure: 'একটি বালতি' },
  { id: 'W220', bn: 'বালু', en: 'Sand', cat: 'household', role: 'household_item', verb: 'প্রয়োজন', measure: 'বালু' },

  // Medical & Health (10)
  { id: 'W351', bn: 'এইডস', en: 'AIDS', cat: 'medical', role: 'condition', severe: true },
  { id: 'W352', bn: 'বাত', en: 'Arthritis', cat: 'medical', role: 'condition', symptomPhrase: 'বাতের ব্যথা' },
  { id: 'W353', bn: 'ব্যান্ডেজ', en: 'Bandage', cat: 'medical', role: 'medical_supply', measure: 'একটি ব্যান্ডেজ' },
  { id: 'W354', bn: 'ক্যাপসুল', en: 'Capsule', cat: 'medical', role: 'medical_supply', measure: 'একটি ক্যাপসুল' },
  { id: 'W355', bn: 'চিকিৎসা', en: 'Treatment', cat: 'medical', role: 'medical_action' },
  { id: 'W356', bn: 'চোখ ওঠা', en: 'Conjunctivitis', cat: 'medical', role: 'condition', symptomPhrase: 'চোখ ওঠার সমস্যা' },
  { id: 'W357', bn: 'ডেঙ্গু', en: 'Dengue', cat: 'medical', role: 'condition', severe: true, symptomPhrase: 'ডেঙ্গু জ্বর' },
  { id: 'W358', bn: 'ডাক্তার', en: 'Doctor', cat: 'medical', role: 'medical_professional' },
  { id: 'W359', bn: 'দংশন', en: 'Bite', cat: 'medical', role: 'condition', severe: true, symptomPhrase: 'দংশনজনিত আঘাত' },
  { id: 'W360', bn: 'দুর্বল', en: 'Weak', cat: 'medical', role: 'symptom', symptomPhrase: 'খুব দুর্বল' },
];

// 10 Newly Integrated BdSL Signs (Responses, Courtesy, Emergency, Personal Needs, Actions)
export const NEW_SIGNS_10 = [
  { id: 'E1', bn: 'হ্যাঁ', en: 'YES', cat: 'response', role: 'affirmative' },
  { id: 'E2', bn: 'না', en: 'NO', cat: 'response', role: 'negation' },
  { id: 'E3', bn: 'ধন্যবাদ', en: 'THANK YOU', cat: 'courtesy', role: 'gratitude' },
  { id: 'E4', bn: 'দুঃখিত', en: 'SORRY', cat: 'courtesy', role: 'apology' },
  { id: 'E5', bn: 'অসুস্থ', en: 'SICK', cat: 'medical', role: 'illness_state' },
  { id: 'E6', bn: 'টয়লেট', en: 'TOILET', cat: 'personal_need', role: 'toilet_place' },
  { id: 'E7', bn: 'সাহায্য', en: 'HELP', cat: 'request', role: 'help_request' },
  { id: 'E8', bn: 'বিপদ', en: 'DANGER', cat: 'emergency', role: 'emergency_state', severe: true },
  { id: 'E9', bn: 'খাওয়া', en: 'EAT', cat: 'action', role: 'eat_action' },
  { id: 'E10', bn: 'লাগবে', en: 'NEED', cat: 'need', role: 'need_modifier' },
];

// Everyday Live Conversation Signs from client BDSL_DICTIONARY
export const EVERYDAY_LIVE_SIGNS = [
  { id: 'L1', bn: 'আমি', en: 'I', cat: 'pronoun', role: 'pronoun_self' },
  { id: 'L2', bn: 'তুমি', en: 'YOU', cat: 'pronoun', role: 'pronoun_other' },
  { id: 'L3', bn: 'কোথায়', en: 'WHERE', cat: 'question', role: 'question_where' },
  { id: 'L4', bn: 'কেমন', en: 'HOW', cat: 'question', role: 'question_how' },
  { id: 'L5', bn: 'ভালো', en: 'GOOD', cat: 'state', role: 'positive_state' },
  { id: 'L6', bn: 'ক্ষুধা', en: 'HUNGRY', cat: 'food_state', role: 'hunger_state' },
  { id: 'L7', bn: 'থাকা', en: 'STAY', cat: 'action', role: 'stay_action' },
  { id: 'L8', bn: 'যাওয়া', en: 'GO', cat: 'action', role: 'go_action' },
  { id: 'L9', bn: 'ওষুধ', en: 'MEDICINE', cat: 'medical', role: 'medical_supply', measure: 'ওষুধ' },
];

export const ALL_SIGN_ENTRIES = [
  ...BDSLW60_ENTRIES,
  ...NEW_SIGNS_10,
  ...EVERYDAY_LIVE_SIGNS,
];

const normalizeKey = (value) =>
  String(value ?? '')
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

const LOOKUP_MAP = new Map();

for (const entry of ALL_SIGN_ENTRIES) {
  const canonical = {
    ...entry,
    bnNormalized: entry.bn.normalize('NFC'),
  };
  LOOKUP_MAP.set(normalizeKey(entry.bn), canonical);
  LOOKUP_MAP.set(normalizeKey(entry.bn.normalize('NFKC')), canonical);
  LOOKUP_MAP.set(normalizeKey(entry.en), canonical);
  LOOKUP_MAP.set(normalizeKey(entry.id), canonical);
}

// Common English dataset aliases/shorthands for exact BDSLW60 classes
const EXTRA_ALIASES = {
  'brother in law': 'W11',
  'sisters husband': 'W12',
  "sister's husband": 'W12',
  plum: 'W43',
  jujube: 'W43',
  'hair clip': 'W97',
  data: 'W99',
  info: 'W99',
  tshirt: 'W212',
  't shirt': 'W212',
  ac: 'W215',
  'air conditioner': 'W215',
  mirror: 'W218',
  'looking mirror': 'W218',
  bucket: 'W219',
  'water bucket': 'W219',
  me: 'L1',
  ami: 'L1',
  tumi: 'L2',
  kothay: 'L3',
  kemon: 'L4',
  valo: 'L5',
  bhalo: 'L5',
  fine: 'L5',
  khudha: 'L6',
  live: 'L7',
  thaka: 'L7',
  jawa: 'L8',
  ha: 'E1',
  han: 'E1',
  na: 'E2',
  dhonnobad: 'E3',
  thanks: 'E3',
  dukkhito: 'E4',
  osushtho: 'E5',
  osustho: 'E5',
  ill: 'E5',
  toilet: 'E6',
  washroom: 'E6',
  restroom: 'E6',
  sahajjo: 'E7',
  bipod: 'E8',
  emergency: 'E8',
  khawa: 'E9',
  lagbe: 'E10',
  medicine: 'L9',
  oshudh: 'L9',
  osudh: 'L9',
};

for (const [alias, id] of Object.entries(EXTRA_ALIASES)) {
  const target = LOOKUP_MAP.get(normalizeKey(id));
  if (target) {
    LOOKUP_MAP.set(normalizeKey(alias), target);
  }
}

export const lookupSign = (rawToken) => {
  const cleaned = String(rawToken ?? '').trim();
  if (!cleaned) return null;

  const entry = LOOKUP_MAP.get(normalizeKey(cleaned)) || LOOKUP_MAP.get(normalizeKey(cleaned.normalize('NFKC')));
  if (entry) {
    return {
      ...entry,
      raw: cleaned,
      known: true,
    };
  }

  return {
    id: null,
    bn: cleaned.normalize('NFC'),
    bnNormalized: cleaned.normalize('NFC'),
    en: cleaned,
    cat: 'unknown',
    role: 'unknown',
    raw: cleaned,
    known: false,
  };
};
