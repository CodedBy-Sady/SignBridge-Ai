import { buildSubjectContext } from './bengaliGrammar.js';

/**
 * Analyzes relationships among mapped BDSLW60 signs to extract:
 * - Subject / experiencer (speaker or family member)
 * - Active semantic domains (medical, food, clothing/grooming, household/appliance, abstract/social, family)
 * - Severity / urgency (strictly grounded in actual signs, never invented)
 * - Ambiguity or unknown-sign flags
 */
export const analyzeSignContext = (mapped) => {
  const { orderedTokens, uniqueSigns, buckets, categoriesPresent } = mapped;

  const subject = buildSubjectContext(buckets.people);

  const hasMedical =
    buckets.medicalProfessionals.length > 0 ||
    buckets.conditions.length > 0 ||
    buckets.symptoms.length > 0 ||
    buckets.medicalActions.length > 0 ||
    buckets.medicalSupplies.length > 0;

  const hasFoodOrDrink = buckets.foods.length > 0 || buckets.drinks.length > 0;
  const hasWearableOrGrooming = buckets.clothing.length > 0 || buckets.grooming.length > 0;
  const hasHouseholdOrAppliance =
    buckets.appliances.length > 0 || buckets.places.length > 0 || buckets.householdItems.length > 0;
  const hasAbstractOrRole = buckets.abstractConcepts.length > 0 || buckets.personRoles.length > 0;
  const hasUnknown = buckets.unknown.length > 0;
  const knownCount = uniqueSigns.filter((s) => s.known).length;

  const hasSevereMedical =
    buckets.conditions.some((c) => c.severe) || buckets.symptoms.some((s) => s.severe);

  // Determine if a sequence is purely unknown or too fragmented across unrelated domains
  const activeDomainCount = [
    hasMedical,
    hasFoodOrDrink,
    hasWearableOrGrooming,
    hasHouseholdOrAppliance,
    hasAbstractOrRole,
  ].filter(Boolean).length;

  const isOnlyUnknown = knownCount === 0 && hasUnknown;
  const isAmbiguous = isOnlyUnknown || (activeDomainCount >= 4 && uniqueSigns.length >= 5);

  return {
    orderedTokens,
    uniqueSigns,
    buckets,
    categoriesPresent,
    subject,
    flags: {
      hasMedical,
      hasSevereMedical,
      hasFoodOrDrink,
      hasWearableOrGrooming,
      hasHouseholdOrAppliance,
      hasAbstractOrRole,
      hasUnknown,
      isOnlyUnknown,
      isAmbiguous,
      knownCount,
      activeDomainCount,
    },
  };
};
