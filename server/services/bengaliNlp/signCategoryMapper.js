import { lookupSign } from './signDictionary.js';

/**
 * Normalizes raw sign tokens (array or whitespace-delimited string),
 * preserves original order, removes consecutive duplicates while tracking emphasis repeats,
 * and maps each token to its dictionary entry and semantic bucket.
 */
export const mapRecognizedSigns = (glossTokens) => {
  const rawList = Array.isArray(glossTokens)
    ? glossTokens
    : String(glossTokens ?? '').trim().split(/\s+/);

  const orderedTokens = [];
  const repeatCounts = new Map();

  for (const item of rawList) {
    const clean = String(item ?? '').trim();
    if (!clean) continue;
    const mapped = lookupSign(clean);
    if (!mapped) continue;

    const key = mapped.id || mapped.bnNormalized.toLowerCase();
    repeatCounts.set(key, (repeatCounts.get(key) || 0) + 1);

    const prev = orderedTokens[orderedTokens.length - 1];
    const isConsecutiveDuplicate =
      prev &&
      ((prev.id && mapped.id && prev.id === mapped.id) ||
        prev.bnNormalized === mapped.bnNormalized);

    if (!isConsecutiveDuplicate) {
      orderedTokens.push(mapped);
    }
  }

  // Deduplicated unique signs preserving first appearance order
  const seenKeys = new Set();
  const uniqueSigns = [];
  for (const sign of orderedTokens) {
    const key = sign.id || sign.bnNormalized.toLowerCase();
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      uniqueSigns.push({
        ...sign,
        repeatCount: repeatCounts.get(key) || 1,
      });
    }
  }

  const buckets = {
    // Existing BDSLW60 roles
    people: [],
    personRoles: [],
    medicalProfessionals: [],
    conditions: [],
    symptoms: [],
    medicalActions: [],
    medicalSupplies: [],
    foods: [],
    drinks: [],
    clothing: [],
    grooming: [],
    appliances: [],
    places: [],
    householdItems: [],
    abstractConcepts: [],

    // 10 New Signs & Everyday Live Signs
    affirmatives: [],
    negations: [],
    gratitudes: [],
    apologies: [],
    illnessStates: [],
    toiletPlaces: [],
    helpRequests: [],
    emergencyStates: [],
    eatActions: [],
    needModifiers: [],
    pronounsSelf: [],
    pronounsOther: [],
    questionsWhere: [],
    questionsHow: [],
    positiveStates: [],
    hungerStates: [],
    stayActions: [],
    goActions: [],

    unknown: [],
  };

  for (const sign of uniqueSigns) {
    switch (sign.role) {
      case 'person':
        buckets.people.push(sign);
        break;
      case 'person_role':
        buckets.personRoles.push(sign);
        break;
      case 'medical_professional':
        buckets.medicalProfessionals.push(sign);
        break;
      case 'condition':
        buckets.conditions.push(sign);
        break;
      case 'symptom':
        buckets.symptoms.push(sign);
        break;
      case 'medical_action':
        buckets.medicalActions.push(sign);
        break;
      case 'medical_supply':
        buckets.medicalSupplies.push(sign);
        break;
      case 'food_drink':
        buckets.drinks.push(sign);
        break;
      case 'food_fruit':
      case 'food_snack':
      case 'food_staple':
        buckets.foods.push(sign);
        break;
      case 'clothing':
      case 'clothing_accessory':
        buckets.clothing.push(sign);
        break;
      case 'grooming':
        buckets.grooming.push(sign);
        break;
      case 'appliance':
        buckets.appliances.push(sign);
        break;
      case 'place':
        buckets.places.push(sign);
        break;
      case 'household_item':
        buckets.householdItems.push(sign);
        break;
      case 'abstract_concept':
        buckets.abstractConcepts.push(sign);
        break;
      case 'affirmative':
        buckets.affirmatives.push(sign);
        break;
      case 'negation':
        buckets.negations.push(sign);
        break;
      case 'gratitude':
        buckets.gratitudes.push(sign);
        break;
      case 'apology':
        buckets.apologies.push(sign);
        break;
      case 'illness_state':
        buckets.illnessStates.push(sign);
        break;
      case 'toilet_place':
        buckets.toiletPlaces.push(sign);
        break;
      case 'help_request':
        buckets.helpRequests.push(sign);
        break;
      case 'emergency_state':
        buckets.emergencyStates.push(sign);
        break;
      case 'eat_action':
        buckets.eatActions.push(sign);
        break;
      case 'need_modifier':
        buckets.needModifiers.push(sign);
        break;
      case 'pronoun_self':
        buckets.pronounsSelf.push(sign);
        break;
      case 'pronoun_other':
        buckets.pronounsOther.push(sign);
        break;
      case 'question_where':
        buckets.questionsWhere.push(sign);
        break;
      case 'question_how':
        buckets.questionsHow.push(sign);
        break;
      case 'positive_state':
        buckets.positiveStates.push(sign);
        break;
      case 'hunger_state':
        buckets.hungerStates.push(sign);
        break;
      case 'stay_action':
        buckets.stayActions.push(sign);
        break;
      case 'go_action':
        buckets.goActions.push(sign);
        break;
      default:
        buckets.unknown.push(sign);
        break;
    }
  }

  return {
    orderedTokens,
    uniqueSigns,
    buckets,
    categoriesPresent: Array.from(new Set(uniqueSigns.map((s) => s.cat))),
  };
};
