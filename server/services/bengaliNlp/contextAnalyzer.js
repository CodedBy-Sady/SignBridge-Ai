import { buildSubjectContext } from './bengaliGrammar.js';
import { resolveSemanticIntent } from './semanticIntentResolver.js';

/**
 * Analyzes relationships among mapped signs to extract:
 * - Subject / experiencer (speaker, listener, or family member)
 * - Semantic intent & priority (via semanticIntentResolver)
 * - Active semantic domains & grounded severity
 * - Ambiguity or unknown-sign flags
 */
export const analyzeSignContext = (mapped) => {
  const { orderedTokens, uniqueSigns, buckets, categoriesPresent } = mapped;

  const baseSubject = buildSubjectContext(buckets.people);
  const intent = resolveSemanticIntent(mapped, baseSubject);

  // Adjust subject if 2nd person perspective (তুমি without আমি/family)
  const subject =
    intent.perspective === '2nd'
      ? {
          ...baseSubject,
          isSecondPerson: true,
          subjectNominative: 'তুমি',
          subjectPossessive: 'তোমার',
          subjectObject: 'তোমাকে',
          presentFeelVerb: 'অনুভব করছো',
        }
      : { ...baseSubject, isSecondPerson: false };

  const hasMedical = intent.signals.hasMedical;
  const hasFoodOrDrink = intent.signals.hasFood;
  const hasWearableOrGrooming = buckets.clothing.length > 0 || buckets.grooming.length > 0;
  const hasHouseholdOrAppliance =
    buckets.appliances.length > 0 || buckets.places.length > 0 || buckets.householdItems.length > 0;
  const hasAbstractOrRole = buckets.abstractConcepts.length > 0 || buckets.personRoles.length > 0;
  const hasUnknown = buckets.unknown.length > 0;
  const knownCount = uniqueSigns.filter((s) => s.known).length;

  const hasSevereMedical =
    intent.signals.hasEmergency ||
    buckets.conditions.some((c) => c.severe) ||
    buckets.symptoms.some((s) => s.severe);

  const activeDomainCount = [
    hasMedical,
    hasFoodOrDrink,
    hasWearableOrGrooming,
    hasHouseholdOrAppliance,
    hasAbstractOrRole,
    intent.signals.hasToilet,
  ].filter(Boolean).length;

  const isOnlyUnknown = knownCount === 0 && hasUnknown;
  const isAmbiguous = isOnlyUnknown || (activeDomainCount >= 4 && uniqueSigns.length >= 6);

  return {
    orderedTokens,
    uniqueSigns,
    buckets,
    categoriesPresent,
    subject,
    intent,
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
