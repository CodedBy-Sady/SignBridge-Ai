/**
 * Semantic Intent Resolver (Phase 5 & 6):
 * Resolves primary & secondary semantic intents with strict priority rules:
 *   1. Emergency & Danger (বিপদ / severe medical + help)
 *   2. Medical Assistance & Illness (অসুস্থ, ডাক্তার, চিকিৎসা, symptoms/conditions + সাহায্য)
 *   3. Personal Needs (টয়লেট)
 *   4. Food & Hunger (খাওয়া, ক্ষুধা, foods, drinks)
 *   5. Help Requests (সাহায্য)
 *   6. Location & Directions (কোথায়)
 *   7. Yes/No, Gratitude, Apology (হ্যাঁ, না, ধন্যবাদ, দুঃখিত)
 *   8. Everyday & Family Communication
 * Respects explicit negation (না), affirmative (হ্যাঁ), and 1st/2nd/3rd person subject.
 */

export const INTENT_PRIORITY = {
  EMERGENCY_AND_DANGER: 100,
  MEDICAL_ASSISTANCE: 90,
  ILLNESS_AND_SYMPTOMS: 85,
  DOCTOR_AND_TREATMENT: 80,
  TOILET_AND_PERSONAL_NEEDS: 75,
  FOOD_AND_HUNGER: 70,
  HELP_REQUESTS: 65,
  LOCATION_AND_DIRECTIONS: 60,
  WEARABLES_AND_HOUSEHOLD: 55,
  APOLOGY: 45,
  GRATITUDE: 40,
  YES_NO_RESPONSES: 35,
  EVERYDAY_COMMUNICATION: 30,
  FAMILY_COMMUNICATION: 25,
};

export const resolveSemanticIntent = (mapped, baseSubject) => {
  const { buckets } = mapped;

  const hasSelf = buckets.pronounsSelf.length > 0;
  const hasOther = buckets.pronounsOther.length > 0;
  const hasFamily = buckets.people.length > 0;

  // Determine grammatical subject perspective
  let perspective = '1st';
  if (hasFamily) {
    perspective = 'family';
  } else if (hasOther && !hasSelf) {
    perspective = '2nd';
  }

  const hasEmergency = buckets.emergencyStates.length > 0;
  const hasSick = buckets.illnessStates.length > 0;
  const hasHelp = buckets.helpRequests.length > 0;
  const hasToilet = buckets.toiletPlaces.length > 0;
  const hasEat = buckets.eatActions.length > 0;
  const hasHunger = buckets.hungerStates.length > 0;
  const hasNeed = buckets.needModifiers.length > 0;
  const hasYes = buckets.affirmatives.length > 0;
  const hasNo = buckets.negations.length > 0;
  const hasThanks = buckets.gratitudes.length > 0;
  const hasSorry = buckets.apologies.length > 0;
  const hasWhere = buckets.questionsWhere.length > 0;
  const hasHow = buckets.questionsHow.length > 0;
  const hasGood = buckets.positiveStates.length > 0;
  const hasStay = buckets.stayActions.length > 0;
  const hasGo = buckets.goActions.length > 0;

  const hasMedical =
    hasSick ||
    buckets.medicalProfessionals.length > 0 ||
    buckets.conditions.length > 0 ||
    buckets.symptoms.length > 0 ||
    buckets.medicalActions.length > 0 ||
    buckets.medicalSupplies.length > 0;

  const hasFood = buckets.foods.length > 0 || buckets.drinks.length > 0 || hasEat || hasHunger;

  let primaryIntent = 'EVERYDAY_COMMUNICATION';
  let priority = INTENT_PRIORITY.EVERYDAY_COMMUNICATION;

  if (hasEmergency) {
    primaryIntent = 'EMERGENCY_AND_DANGER';
    priority = INTENT_PRIORITY.EMERGENCY_AND_DANGER;
  } else if (hasMedical && hasHelp) {
    primaryIntent = 'MEDICAL_ASSISTANCE';
    priority = INTENT_PRIORITY.MEDICAL_ASSISTANCE;
  } else if (hasSick || buckets.conditions.length > 0 || buckets.symptoms.length > 0) {
    primaryIntent = 'ILLNESS_AND_SYMPTOMS';
    priority = INTENT_PRIORITY.ILLNESS_AND_SYMPTOMS;
  } else if (buckets.medicalProfessionals.length > 0 || buckets.medicalActions.length > 0 || buckets.medicalSupplies.length > 0) {
    primaryIntent = 'DOCTOR_AND_TREATMENT';
    priority = INTENT_PRIORITY.DOCTOR_AND_TREATMENT;
  } else if (hasToilet) {
    primaryIntent = 'TOILET_AND_PERSONAL_NEEDS';
    priority = INTENT_PRIORITY.TOILET_AND_PERSONAL_NEEDS;
  } else if (hasFood) {
    primaryIntent = 'FOOD_AND_HUNGER';
    priority = INTENT_PRIORITY.FOOD_AND_HUNGER;
  } else if (hasHelp) {
    primaryIntent = 'HELP_REQUESTS';
    priority = INTENT_PRIORITY.HELP_REQUESTS;
  } else if (hasWhere) {
    primaryIntent = 'LOCATION_AND_DIRECTIONS';
    priority = INTENT_PRIORITY.LOCATION_AND_DIRECTIONS;
  } else if (
    buckets.clothing.length > 0 ||
    buckets.grooming.length > 0 ||
    buckets.appliances.length > 0 ||
    buckets.places.length > 0 ||
    buckets.householdItems.length > 0
  ) {
    primaryIntent = 'WEARABLES_AND_HOUSEHOLD';
    priority = INTENT_PRIORITY.WEARABLES_AND_HOUSEHOLD;
  } else if (hasSorry) {
    primaryIntent = 'APOLOGY';
    priority = INTENT_PRIORITY.APOLOGY;
  } else if (hasThanks) {
    primaryIntent = 'GRATITUDE';
    priority = INTENT_PRIORITY.GRATITUDE;
  } else if (hasYes || hasNo) {
    primaryIntent = 'YES_NO_RESPONSES';
    priority = INTENT_PRIORITY.YES_NO_RESPONSES;
  } else if (hasFamily && !hasHow && !hasStay && !hasGo && !hasGood) {
    primaryIntent = 'FAMILY_COMMUNICATION';
    priority = INTENT_PRIORITY.FAMILY_COMMUNICATION;
  }

  // Track polarity cleanly (explicit negation overrides affirmative if both appear without separate clauses)
  const polarity = hasNo ? 'negative' : hasYes ? 'affirmative' : 'neutral';

  // Detect emphasis from repeated signs
  const hasEmphasis = mapped.uniqueSigns.some((s) => s.repeatCount >= 2);

  return {
    primaryIntent,
    priority,
    perspective,
    polarity,
    hasEmphasis,
    subject: baseSubject,
    signals: {
      hasSelf,
      hasOther,
      hasFamily,
      hasEmergency,
      hasMedical,
      hasSick,
      hasHelp,
      hasToilet,
      hasFood,
      hasEat,
      hasHunger,
      hasNeed,
      hasYes,
      hasNo,
      hasThanks,
      hasSorry,
      hasWhere,
      hasHow,
      hasGood,
      hasStay,
      hasGo,
    },
  };
};
