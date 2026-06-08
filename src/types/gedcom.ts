/**
 * GEDCOM 7.0 Compatible Data Model
 * Enforces proper genealogical relationship logic
 */

export type Gender = 'M' | 'F' | 'U'; // Male, Female, Unknown

export interface Individual {
  id: string;
  type: 'individual';
  firstName: string;
  lastName: string;
  maidenName?: string;
  gender: Gender;
  birthDate?: string;
  deathDate?: string;
  story?: string; // Personal story or lore about this person
  // References to family units
  childOfFamily?: string; // ID of Family where this person is a child
  spouseOfFamilies: string[]; // IDs of Families where this person is a spouse
}

export interface Family {
  id: string;
  type: 'family';
  // The two parents (spouses)
  husband?: string; // Individual ID
  wife?: string; // Individual ID
  // Children of this union
  children: string[]; // Individual IDs
  marriageDate?: string;
  divorceDate?: string;
}

/**
 * Complete family tree data structure
 */
export interface FamilyTreeData {
  individuals: Record<string, Individual>;
  families: Record<string, Family>;
}

/**
 * Helper type for adding new members
 */
export interface AddSpouseParams {
  individualId: string;
  newSpouse: Omit<Individual, 'id' | 'type' | 'spouseOfFamilies' | 'childOfFamily'>;
  marriageDate?: string;
}

export interface AddChildParams {
  familyId: string;
  newChild: Omit<Individual, 'id' | 'type' | 'spouseOfFamilies' | 'childOfFamily'>;
}

export interface AddParentsParams {
  childId: string;
  father?: Omit<Individual, 'id' | 'type' | 'spouseOfFamilies' | 'childOfFamily'>;
  mother?: Omit<Individual, 'id' | 'type' | 'spouseOfFamilies' | 'childOfFamily'>;
  marriageDate?: string;
}

// Made with Bob
