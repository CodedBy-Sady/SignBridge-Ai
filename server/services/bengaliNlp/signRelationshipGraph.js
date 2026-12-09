import { BDSLW60_ENTRIES, ALL_SIGN_ENTRIES } from './signDictionary.js';

/**
 * Semantic Relationship Graph for all 60 BDSLW60 classes + 10 New Signs + 8 Everyday Live Signs.
 * Connects only semantically justified pairs with weighted relationship types.
 */

const BY_ID = new Map(ALL_SIGN_ENTRIES.map((e) => [e.id, e]));

const FAMILY_PEOPLE_IDS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W11', 'W12', 'W19', 'W20'];
const FOOD_FRUIT_IDS = ['W37', 'W39', 'W40', 'W41', 'W43'];
const FOOD_SNACK_IDS = ['W42', 'W44', 'W48', 'W49'];
const FOOD_STAPLE_IDS = ['W38', 'W46', 'W47', 'W50'];
const TEA_ID = 'W45';

const CLOTHING_IDS = ['W92', 'W93', 'W95', 'W96', 'W112', 'W212', 'W91'];
const GROOMING_IDS = ['W94', 'W97', 'W98', 'W211'];
const APPLIANCE_IDS = ['W213', 'W214', 'W215', 'W217'];
const PLACE_IDS = ['W216'];
const HOUSEHOLD_ITEM_IDS = ['W218', 'W219', 'W220'];

const MEDICAL_CONDITION_IDS = ['W351', 'W352', 'W356', 'W357', 'W359', 'W360'];
const DOCTOR_ID = 'W358';
const TREATMENT_ID = 'W355';
const BANDAGE_ID = 'W353';
const CAPSULE_ID = 'W354';
const MEDICINE_ID = 'L9';

const nodes = new Map();
const edges = [];
const edgeKeySet = new Set();

for (const entry of ALL_SIGN_ENTRIES) {
  nodes.set(entry.id, {
    id: entry.id,
    bn: entry.bn,
    en: entry.en,
    cat: entry.cat,
    role: entry.role,
    outgoing: [],
    incoming: [],
  });
}

const addEdge = (from, to, type, weight = 0.85, reason = '') => {
  if (from === to || !nodes.has(from) || !nodes.has(to)) return;
  const key = `${from}->${to}:${type}`;
  if (edgeKeySet.has(key)) return;
  edgeKeySet.add(key);

  const edge = { from, to, type, weight, reason };
  edges.push(edge);
  nodes.get(from).outgoing.push(edge);
  nodes.get(to).incoming.push(edge);
};

// 1. Family -> Medical conditions, Doctor, Treatment, Supplies
for (const famId of FAMILY_PEOPLE_IDS) {
  for (const condId of MEDICAL_CONDITION_IDS) {
    addEdge(famId, condId, 'HAS_CONDITION', 0.92, 'Family member experiencing health condition');
  }
  addEdge(famId, DOCTOR_ID, 'REQUIRES_PROFESSIONAL', 0.94, 'Family member needs doctor');
  addEdge(famId, TREATMENT_ID, 'REQUIRES_TREATMENT', 0.94, 'Family member needs treatment');
  addEdge(famId, BANDAGE_ID, 'NEEDS', 0.84, 'Family member needs bandage');
  addEdge(famId, CAPSULE_ID, 'NEEDS', 0.88, 'Family member needs medicine capsule');
  addEdge(famId, MEDICINE_ID, 'NEEDS', 0.9, 'Family member needs medicine');

  // Family -> Food & Tea
  addEdge(famId, TEA_ID, 'CONSUMES', 0.9, 'Family member wants/needs tea');
  for (const fId of [...FOOD_FRUIT_IDS, ...FOOD_SNACK_IDS]) {
    addEdge(famId, fId, 'CONSUMES', 0.84, 'Family member wants food/fruit/snack');
  }
  for (const sId of FOOD_STAPLE_IDS) {
    addEdge(famId, sId, 'NEEDS', 0.8, 'Family member needs household food staple');
  }

  // Family -> Clothing & Grooming
  for (const cId of CLOTHING_IDS) {
    addEdge(famId, cId, 'NEEDS', 0.86, 'Family member needs clothing/wearable');
  }
  for (const gId of GROOMING_IDS) {
    addEdge(famId, gId, 'USES', 0.82, 'Family member uses grooming item');
  }

  // Family -> Appliances & Place & Mirror/Bucket
  for (const aId of APPLIANCE_IDS) {
    addEdge(famId, aId, 'USES', 0.82, 'Family member uses household appliance');
  }
  addEdge(famId, 'W216', 'BELONGS_TO', 0.85, 'Family member lives in/visits apartment');
  addEdge(famId, 'W218', 'USES', 0.78, 'Family member uses mirror');
  addEdge(famId, 'W219', 'NEEDS', 0.78, 'Family member needs water bucket');

  // Family -> Responsibility & Twin & Info
  addEdge(famId, 'W10', 'SUBJECT_OF', 0.86, 'Responsibility toward family member');
  addEdge(famId, 'W99', 'NEEDS', 0.78, 'Information regarding family member');
  if (['W3', 'W4', 'W19'].includes(famId)) {
    addEdge(famId, 'W111', 'DESCRIBES', 0.88, 'Twin sibling or twin daughter');
  }
}

// Family <-> Family pairs (core close family pairings)
const closePairs = [
  ['W1', 'W20'], ['W3', 'W4'], ['W8', 'W9'], ['W6', 'W7'], ['W1', 'W19'], ['W20', 'W19'],
  ['W3', 'W12'], ['W4', 'W12'], ['W1', 'W2'], ['W20', 'W2'],
];
for (const [a, b] of closePairs) {
  addEdge(a, b, 'RELATED_TO', 0.85, 'Close family relationship');
  addEdge(b, a, 'RELATED_TO', 0.85, 'Close family relationship');
}

// 2. Medical internal relationships
for (const condId of MEDICAL_CONDITION_IDS) {
  addEdge(condId, DOCTOR_ID, 'REQUIRES_PROFESSIONAL', 0.96, 'Health condition requires doctor consultation');
  addEdge(condId, TREATMENT_ID, 'REQUIRES_TREATMENT', 0.95, 'Health condition requires medical treatment');
}
addEdge(DOCTOR_ID, TREATMENT_ID, 'RELATED_TO', 0.96, 'Doctor provides medical treatment');
addEdge(TREATMENT_ID, DOCTOR_ID, 'REQUIRES_PROFESSIONAL', 0.96, 'Treatment involves consulting a doctor');
addEdge(DOCTOR_ID, CAPSULE_ID, 'RELATED_TO', 0.88, 'Doctor prescribes capsule medicine');
addEdge(DOCTOR_ID, MEDICINE_ID, 'RELATED_TO', 0.9, 'Doctor prescribes medicine');
addEdge(TREATMENT_ID, CAPSULE_ID, 'USED_WITH', 0.88, 'Treatment includes capsule');
addEdge(TREATMENT_ID, MEDICINE_ID, 'USED_WITH', 0.9, 'Treatment includes medicine');
addEdge(TREATMENT_ID, BANDAGE_ID, 'USED_WITH', 0.88, 'Treatment includes bandage');
addEdge('W359', BANDAGE_ID, 'NEEDS', 0.93, 'Bite wound requires bandage');
for (const cId of ['W352', 'W356', 'W357', 'W360']) {
  addEdge(cId, CAPSULE_ID, 'NEEDS', 0.86, 'Medical condition may need capsule medicine');
  addEdge(cId, MEDICINE_ID, 'NEEDS', 0.88, 'Medical condition may need medicine');
}

// 3. Food & Drink relationships
for (const fId of [...FOOD_FRUIT_IDS, ...FOOD_SNACK_IDS]) {
  addEdge(TEA_ID, fId, 'USED_WITH', 0.86, 'Tea served with fruits/snacks');
  addEdge(fId, TEA_ID, 'USED_WITH', 0.86, 'Fruits/snacks paired with tea');
}
// Rice + Lentils + Potato + Sugar + Tea
addEdge('W46', 'W50', 'USED_WITH', 0.92, 'Staple meal combination: Rice and Lentils');
addEdge('W50', 'W46', 'USED_WITH', 0.92, 'Staple meal combination: Lentils and Rice');
addEdge('W46', 'W38', 'USED_WITH', 0.86, 'Staple meal combination: Rice and Potato');
addEdge('W38', 'W50', 'USED_WITH', 0.84, 'Cooking ingredients: Potato and Lentils');
addEdge(TEA_ID, 'W47', 'USED_WITH', 0.9, 'Tea and Sugar');
addEdge('W47', TEA_ID, 'USED_WITH', 0.9, 'Sugar for Tea');
// Fruit + Fruit & Snack + Snack
for (let i = 0; i < FOOD_FRUIT_IDS.length; i++) {
  for (let j = i + 1; j < FOOD_FRUIT_IDS.length; j++) {
    addEdge(FOOD_FRUIT_IDS[i], FOOD_FRUIT_IDS[j], 'RELATED_TO', 0.82, 'Fruit assortment');
    addEdge(FOOD_FRUIT_IDS[j], FOOD_FRUIT_IDS[i], 'RELATED_TO', 0.82, 'Fruit assortment');
  }
}
for (let i = 0; i < FOOD_SNACK_IDS.length; i++) {
  for (let j = i + 1; j < FOOD_SNACK_IDS.length; j++) {
    addEdge(FOOD_SNACK_IDS[i], FOOD_SNACK_IDS[j], 'RELATED_TO', 0.82, 'Snack assortment');
    addEdge(FOOD_SNACK_IDS[j], FOOD_SNACK_IDS[i], 'RELATED_TO', 0.82, 'Snack assortment');
  }
}

// 4. Clothing, Grooming, Household & Appliances
const wearablePairs = [
  ['W212', 'W112'], ['W212', 'W92'], ['W92', 'W95'], ['W93', 'W212'],
  ['W91', 'W212'], ['W96', 'W97'], ['W94', 'W218'], ['W94', 'W97'],
  ['W98', 'W218'], ['W211', 'W219'],
];
for (const [a, b] of wearablePairs) {
  addEdge(a, b, 'USED_WITH', 0.86, 'Items naturally used together');
  addEdge(b, a, 'USED_WITH', 0.86, 'Items naturally used together');
}

// Appliances + Apartment
for (const aId of APPLIANCE_IDS) {
  addEdge('W216', aId, 'ASSOCIATED_WITH', 0.88, 'Apartment has household appliances');
  addEdge(aId, 'W216', 'BELONGS_TO', 0.88, 'Appliance inside apartment');
}
addEdge('W213', 'W215', 'RELATED_TO', 0.87, 'Room lighting and cooling');
addEdge('W215', 'W213', 'RELATED_TO', 0.87, 'Room cooling and lighting');
addEdge('W214', 'W217', 'RELATED_TO', 0.84, 'Home entertainment devices');
addEdge('W217', 'W214', 'RELATED_TO', 0.84, 'Home entertainment devices');
addEdge('W216', 'W220', 'ASSOCIATED_WITH', 0.8, 'Construction/maintenance material for apartment');
addEdge('W219', 'W220', 'USED_WITH', 0.82, 'Bucket and sand');

// 5. Abstract & Social Roles
addEdge('W100', 'W99', 'ASSOCIATED_WITH', 0.9, 'Debtor information');
addEdge('W100', 'W10', 'ASSOCIATED_WITH', 0.88, 'Debtor responsibility');
addEdge('W99', 'W10', 'RELATED_TO', 0.84, 'Information about responsibility');

// 6. 10 New Signs (E1-E10) & Everyday Live Signs (L1-L8) -> Cross-Category 10x60 Relationships
// E5 (অসুস্থ / SICK) <-> Medical & Family & Need & Help
addEdge('E5', DOCTOR_ID, 'REQUIRES_PROFESSIONAL', 0.96, 'Sick person needs doctor');
addEdge('E5', TREATMENT_ID, 'REQUIRES_TREATMENT', 0.96, 'Sick person needs treatment');
addEdge('E5', 'E7', 'NEEDS', 0.95, 'Sick person needs help');
addEdge('E5', 'E10', 'NEEDS', 0.93, 'Sick person needs care');
addEdge('E5', CAPSULE_ID, 'NEEDS', 0.88, 'Sick person may need capsule');
for (const famId of FAMILY_PEOPLE_IDS) {
  addEdge(famId, 'E5', 'HAS_CONDITION', 0.94, 'Family member is sick');
  addEdge(famId, 'E7', 'NEEDS', 0.92, 'Family member needs help');
  addEdge(famId, 'E8', 'HAS_CONDITION', 0.95, 'Family member is in danger');
  addEdge(famId, 'E9', 'CONSUMES', 0.88, 'Family member wants to eat');
  addEdge(famId, 'E10', 'NEEDS', 0.88, 'Family member needs something');
}
for (const condId of MEDICAL_CONDITION_IDS) {
  addEdge(condId, 'E5', 'DESCRIBES', 0.9, 'Medical condition causes sickness');
  addEdge(condId, 'E7', 'NEEDS', 0.93, 'Medical condition needs help');
  addEdge(condId, 'E10', 'NEEDS', 0.9, 'Medical condition needs attention');
}
// E8 (বিপদ / DANGER) <-> Help, Doctor, Treatment, Toilet, Severe Conditions
addEdge('E8', 'E7', 'NEEDS', 0.98, 'Danger urgently requires help');
addEdge('E8', DOCTOR_ID, 'REQUIRES_PROFESSIONAL', 0.95, 'Danger may require doctor');
addEdge('E8', TREATMENT_ID, 'REQUIRES_TREATMENT', 0.94, 'Danger may require treatment');
// E6 (টয়লেট / TOILET) <-> Need, Help, Where, Apartment, Go
addEdge('E6', 'E10', 'NEEDS', 0.95, 'Need to use toilet');
addEdge('E6', 'E7', 'NEEDS', 0.92, 'Help finding/reaching toilet');
addEdge('E6', 'L3', 'RELATED_TO', 0.96, 'Asking where toilet is');
addEdge('E6', 'W216', 'BELONGS_TO', 0.86, 'Toilet in apartment');
addEdge('E6', 'L8', 'RELATED_TO', 0.92, 'Going to toilet');
// E9 (খাওয়া / EAT) <-> Food, Hunger, Need, No, Yes
for (const fId of [...FOOD_FRUIT_IDS, ...FOOD_SNACK_IDS, ...FOOD_STAPLE_IDS, TEA_ID]) {
  addEdge('E9', fId, 'CONSUMES', 0.92, 'Eating/consuming food item');
  addEdge(fId, 'E10', 'NEEDS', 0.9, 'Food item needed');
}
addEdge('E9', 'E10', 'NEEDS', 0.94, 'Need to eat');
addEdge('E9', 'L6', 'RELATED_TO', 0.95, 'Hunger relates to eating');
// E10 (লাগবে / NEED) <-> Doctor, Treatment, Supplies, Clothing, Grooming, Household
for (const itemId of [DOCTOR_ID, TREATMENT_ID, BANDAGE_ID, CAPSULE_ID, MEDICINE_ID, ...CLOTHING_IDS, ...GROOMING_IDS, ...HOUSEHOLD_ITEM_IDS]) {
  addEdge(itemId, 'E10', 'NEEDS', 0.9, 'Item/care is needed');
}
// E1 (হ্যাঁ), E2 (না), E3 (ধন্যবাদ), E4 (দুঃখিত)
addEdge('E1', 'E3', 'RELATED_TO', 0.94, 'Polite affirmative');
addEdge('E2', 'E3', 'RELATED_TO', 0.94, 'Polite refusal');
addEdge('E4', 'E2', 'RELATED_TO', 0.9, 'Polite apology/refusal');
addEdge('E4', 'E3', 'RELATED_TO', 0.92, 'Apology and gratitude');
addEdge('E4', 'E7', 'RELATED_TO', 0.88, 'Apology with help request');
addEdge('E3', 'E7', 'RELATED_TO', 0.92, 'Thanking for help');
for (const actId of [TREATMENT_ID, DOCTOR_ID, 'E9', 'E7']) {
  addEdge('E1', actId, 'RELATED_TO', 0.86, 'Affirming action/care');
  addEdge('E2', actId, 'RELATED_TO', 0.88, 'Negating action/care');
}
// L1 (আমি) & L2 (তুমি)
for (const targetId of ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', DOCTOR_ID, TREATMENT_ID, MEDICINE_ID, 'W360']) {
  addEdge('L1', targetId, 'SUBJECT_OF', 0.9, 'First-person subject');
  addEdge('L2', targetId, 'SUBJECT_OF', 0.88, 'Second-person subject');
}
addEdge('E5', MEDICINE_ID, 'NEEDS', 0.92, 'Sick person needs medicine');
addEdge('E7', MEDICINE_ID, 'RELATED_TO', 0.88, 'Help getting medicine');
addEdge('L3', MEDICINE_ID, 'RELATED_TO', 0.88, 'Where to get medicine');
addEdge('L3', DOCTOR_ID, 'RELATED_TO', 0.92, 'Where is doctor');
addEdge('L3', 'L7', 'RELATED_TO', 0.92, 'Where do you live');
addEdge('L3', 'L8', 'RELATED_TO', 0.92, 'Where are you going');
addEdge('L4', 'L5', 'RELATED_TO', 0.94, 'How are you / fine');
addEdge('L4', 'E5', 'RELATED_TO', 0.9, 'Asking how sick person is');

export const getRelatedSigns = (signId) => {
  const node = nodes.get(signId);
  if (!node) return [];
  return node.outgoing.map((e) => ({
    ...e,
    target: BY_ID.get(e.to),
  }));
};

export const getRelationshipEdges = (signIds = []) => {
  const idSet = new Set(signIds.filter(Boolean));
  return edges.filter((e) => idSet.has(e.from) && idSet.has(e.to));
};

export const computeGraphCohesionScore = (signIds = []) => {
  const uniqueIds = Array.from(new Set(signIds.filter((id) => nodes.has(id))));
  if (uniqueIds.length <= 1) {
    return uniqueIds.length === 1 ? 0.95 : 0;
  }

  const matchedEdges = getRelationshipEdges(uniqueIds);
  const connectedNodes = new Set();
  let weightSum = 0;

  for (const edge of matchedEdges) {
    connectedNodes.add(edge.from);
    connectedNodes.add(edge.to);
    weightSum += edge.weight;
  }

  const coverageRatio = connectedNodes.size / uniqueIds.length;
  const avgWeight = matchedEdges.length > 0 ? weightSum / matchedEdges.length : 0.45;
  return Math.min(0.99, Number((0.45 * coverageRatio + 0.55 * avgWeight).toFixed(3)));
};

export const getGraphStats = () => ({
  totalNodes: nodes.size,
  totalEdges: edges.length,
  categoriesCovered: Array.from(new Set(ALL_SIGN_ENTRIES.map((e) => e.cat))),
});
