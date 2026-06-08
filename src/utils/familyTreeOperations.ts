import {
  FamilyTreeData,
  Individual,
  Family,
  AddSpouseParams,
  AddChildParams,
  AddParentsParams,
} from '../types/gedcom';
import { generateId } from './layoutEngine';

/**
 * Add a spouse to an existing individual
 * Creates a new Family entity
 */
export function addSpouse(
  data: FamilyTreeData,
  params: AddSpouseParams
): FamilyTreeData {
  const { individualId, newSpouse, marriageDate } = params;
  const individual = data.individuals[individualId];

  if (!individual) {
    throw new Error(`Individual ${individualId} not found`);
  }

  // Generate IDs
  const spouseId = generateId('i', Object.keys(data.individuals));
  const familyId = generateId('f', Object.keys(data.families));

  // Create new spouse individual
  const spouse: Individual = {
    ...newSpouse,
    id: spouseId,
    type: 'individual',
    spouseOfFamilies: [familyId],
    childOfFamily: undefined,
  };

  // Create new family
  const family: Family = {
    id: familyId,
    type: 'family',
    husband: individual.gender === 'F' ? spouseId : individualId,
    wife: individual.gender === 'F' ? individualId : spouseId,
    children: [],
    marriageDate,
  };

  // Update original individual
  const updatedIndividual: Individual = {
    ...individual,
    spouseOfFamilies: [...individual.spouseOfFamilies, familyId],
  };

  return {
    individuals: {
      ...data.individuals,
      [individualId]: updatedIndividual,
      [spouseId]: spouse,
    },
    families: {
      ...data.families,
      [familyId]: family,
    },
  };
}

/**
 * Add a child to a family
 * Links child to Family entity, not individual parents
 */
export function addChild(
  data: FamilyTreeData,
  params: AddChildParams
): FamilyTreeData {
  const { familyId, newChild } = params;
  const family = data.families[familyId];

  if (!family) {
    throw new Error(`Family ${familyId} not found`);
  }

  // Generate child ID
  const childId = generateId('i', Object.keys(data.individuals));

  // Create new child individual
  const child: Individual = {
    ...newChild,
    id: childId,
    type: 'individual',
    childOfFamily: familyId,
    spouseOfFamilies: [],
  };

  // Update family with new child
  const updatedFamily: Family = {
    ...family,
    children: [...family.children, childId],
  };

  return {
    individuals: {
      ...data.individuals,
      [childId]: child,
    },
    families: {
      ...data.families,
      [familyId]: updatedFamily,
    },
  };
}

/**
 * Add a child to a single parent (creates a new family)
 */
export function addChildToSingleParent(
  data: FamilyTreeData,
  params: {
    parentId: string;
    newChild: Omit<Individual, 'id' | 'type' | 'spouseOfFamilies' | 'childOfFamily'>;
  }
): FamilyTreeData {
  const { parentId, newChild } = params;
  const parent = data.individuals[parentId];

  if (!parent) {
    throw new Error(`Individual ${parentId} not found`);
  }

  // Generate IDs
  const familyId = generateId('f', Object.keys(data.families));
  const childId = generateId('i', Object.keys(data.individuals));

  // Create new family with single parent
  const family: Family = {
    id: familyId,
    type: 'family',
    husband: parent.gender === 'M' ? parentId : undefined,
    wife: parent.gender === 'F' ? parentId : undefined,
    // If gender is U, assign to husband (default)
    ...(parent.gender === 'U' ? { husband: parentId } : {}),
    children: [childId],
  };

  // Create new child individual
  const child: Individual = {
    ...newChild,
    id: childId,
    type: 'individual',
    childOfFamily: familyId,
    spouseOfFamilies: [],
  };

  // Update parent
  const updatedParent: Individual = {
    ...parent,
    spouseOfFamilies: [...parent.spouseOfFamilies, familyId],
  };

  return {
    individuals: {
      ...data.individuals,
      [parentId]: updatedParent,
      [childId]: child,
    },
    families: {
      ...data.families,
      [familyId]: family,
    },
  };
}

/**
 * Add parents to an individual
 * Creates a new Family entity with the individual as a child
 * Both parents are required to be added together
 */
export function addParents(
  data: FamilyTreeData,
  params: AddParentsParams
): FamilyTreeData {
  const { childId, father, mother, marriageDate } = params;
  const child = data.individuals[childId];

  if (!child) {
    throw new Error(`Individual ${childId} not found`);
  }

  // Check if individual already has parents
  let familyId = child.childOfFamily;
  let isNewFamily = false;

  if (familyId) {
    const existingFamily = data.families[familyId];
    if (existingFamily && (existingFamily.husband || existingFamily.wife)) {
      throw new Error(`Individual ${childId} already has parents`);
    }
    // If family exists but has no parents, we'll use this family (it's a sibling group)
  } else {
    // Generate new family ID
    familyId = generateId('f', Object.keys(data.families));
    isNewFamily = true;
  }

  // Both parents are required
  if (!father || !mother) {
    throw new Error('Both father and mother are required when adding parents');
  }

  // Generate IDs for parents
  const fatherId = generateId('i', Object.keys(data.individuals));
  const motherId = generateId('i', [...Object.keys(data.individuals), fatherId]);

  const newIndividuals: Record<string, Individual> = { ...data.individuals };

  // Create father
  newIndividuals[fatherId] = {
    ...father,
    id: fatherId,
    type: 'individual',
    gender: 'M',
    spouseOfFamilies: [familyId],
    childOfFamily: undefined,
  };

  // Create mother
  newIndividuals[motherId] = {
    ...mother,
    id: motherId,
    type: 'individual',
    gender: 'F',
    spouseOfFamilies: [familyId],
    childOfFamily: undefined,
  };

  // Update child (only if creating new family)
  if (isNewFamily) {
    newIndividuals[childId] = {
      ...child,
      childOfFamily: familyId,
    };
  }

  // Create or Update family
  const familyToUpdate = isNewFamily ? null : data.families[familyId!];
  const family: Family = {
    id: familyId!,
    type: 'family',
    husband: fatherId,
    wife: motherId,
    children: isNewFamily ? [childId] : familyToUpdate!.children, // Keep existing children (siblings)
    marriageDate,
  };

  return {
    individuals: newIndividuals,
    families: {
      ...data.families,
      [familyId!]: family,
    },
  };
}

/**
 * Add a sibling to an individual
 * If the individual has no parents, creates a family for them first
 */
export function addSibling(
  data: FamilyTreeData,
  params: {
    individualId: string;
    newSibling: Omit<Individual, 'id' | 'type' | 'spouseOfFamilies' | 'childOfFamily'>;
  }
): FamilyTreeData {
  const { individualId, newSibling } = params;
  const individual = data.individuals[individualId];

  if (!individual) {
    throw new Error(`Individual ${individualId} not found`);
  }

  let familyId = individual.childOfFamily;
  let updatedData = { ...data };

  // If individual has no parents, create a family for them
  if (!familyId) {
    familyId = generateId('f', Object.keys(data.families));

    // Create a new family with just this individual as a child
    const newFamily: Family = {
      id: familyId,
      type: 'family',
      husband: undefined,
      wife: undefined,
      children: [individualId],
    };

    // Update the individual to be part of this family
    updatedData = {
      individuals: {
        ...data.individuals,
        [individualId]: {
          ...individual,
          childOfFamily: familyId,
        },
      },
      families: {
        ...data.families,
        [familyId]: newFamily,
      },
    };
  }

  const family = updatedData.families[familyId];
  if (!family) {
    throw new Error(`Family ${familyId} not found`);
  }

  // Generate sibling ID
  const siblingId = generateId('i', Object.keys(updatedData.individuals));

  // Create new sibling individual
  const sibling: Individual = {
    ...newSibling,
    id: siblingId,
    type: 'individual',
    childOfFamily: familyId,
    spouseOfFamilies: [],
  };

  // Update family with new child
  const updatedFamily: Family = {
    ...family,
    children: [...family.children, siblingId],
  };

  return {
    individuals: {
      ...updatedData.individuals,
      [siblingId]: sibling,
    },
    families: {
      ...updatedData.families,
      [familyId]: updatedFamily,
    },
  };
}

/**
 * Update an individual's information
 */
export function updateIndividual(
  data: FamilyTreeData,
  individualId: string,
  updates: Partial<Omit<Individual, 'id' | 'type' | 'spouseOfFamilies' | 'childOfFamily'>>
): FamilyTreeData {
  const individual = data.individuals[individualId];

  if (!individual) {
    throw new Error(`Individual ${individualId} not found`);
  }

  const updatedIndividual: Individual = {
    ...individual,
    ...updates,
  };

  return {
    individuals: {
      ...data.individuals,
      [individualId]: updatedIndividual,
    },
    families: data.families,
  };
}

/**
 * Update a family's information (e.g. marriage date)
 */
export function updateFamily(
  data: FamilyTreeData,
  familyId: string,
  updates: Partial<Omit<Family, 'id' | 'type' | 'husband' | 'wife' | 'children'>>
): FamilyTreeData {
  const family = data.families[familyId];

  if (!family) {
    throw new Error(`Family ${familyId} not found`);
  }

  const updatedFamily: Family = {
    ...family,
    ...updates,
  };

  return {
    individuals: data.individuals,
    families: {
      ...data.families,
      [familyId]: updatedFamily,
    },
  };
}

/**
 * Remove an individual from the tree
 * Also cleans up related family references
 */
export function removeIndividual(
  data: FamilyTreeData,
  individualId: string
): FamilyTreeData {
  const individual = data.individuals[individualId];

  if (!individual) {
    throw new Error(`Individual ${individualId} not found`);
  }

  const newIndividuals = { ...data.individuals };
  const newFamilies = { ...data.families };

  // Remove from spouse families
  individual.spouseOfFamilies.forEach((familyId) => {
    const family = newFamilies[familyId];
    if (family) {
      if (family.husband === individualId) {
        family.husband = undefined;
      }
      if (family.wife === individualId) {
        family.wife = undefined;
      }
      // If family has no spouses and no children, remove it
      if (!family.husband && !family.wife && family.children.length === 0) {
        delete newFamilies[familyId];
      }
    }
  });

  // Remove from child family
  if (individual.childOfFamily) {
    const family = newFamilies[individual.childOfFamily];
    if (family) {
      family.children = family.children.filter((id) => id !== individualId);
    }
  }

  // Remove individual
  delete newIndividuals[individualId];

  return {
    individuals: newIndividuals,
    families: newFamilies,
  };
}

// Made with Bob
