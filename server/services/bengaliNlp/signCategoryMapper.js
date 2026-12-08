import { lookupSign } from './signDictionary.js';

/**
 * Normalizes raw sign tokens (array or whitespace-delimited string),
 * preserves original order, removes consecutive duplicate signs,
 * and maps each token to its BDSLW60 dictionary entry and semantic bucket.
 */
export const mapRecognizedSigns = (glossTokens) => {
  const rawList = Array.isArray(glossTokens)
    ? glossTokens
    : String(glossTokens ?? '').trim().split(/\s+/);

  const orderedTokens = [];
  for (const item of rawList) {
    const clean = String(item ?? '').trim();
    if (!clean) continue;
    const mapped = lookupSign(clean);
    if (!mapped) continue;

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
      uniqueSigns.push(sign);
    }
  }

  const buckets = {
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
