import { FamilyTreeData } from '../types/gedcom';

/**
 * Sample family tree data - starts with You, your parents, and grandparents
 * Users can add more family members from here
 */
export const sampleFamilyTree: FamilyTreeData = {
  individuals: {
    // Maternal Grandparents
    'i001': {
      id: 'i001',
      type: 'individual',
      firstName: 'Robert',
      lastName: 'Johnson',
      gender: 'M',
      birthDate: '1945-03-15',
      spouseOfFamilies: ['f001'],
    },
    'i002': {
      id: 'i002',
      type: 'individual',
      firstName: 'Mary',
      lastName: 'Johnson',
      maidenName: 'Smith',
      gender: 'F',
      birthDate: '1947-07-22',
      spouseOfFamilies: ['f001'],
    },
    
    // Paternal Grandparents
    'i003': {
      id: 'i003',
      type: 'individual',
      firstName: 'David',
      lastName: 'Brown',
      gender: 'M',
      birthDate: '1943-01-20',
      spouseOfFamilies: ['f002'],
    },
    'i004': {
      id: 'i004',
      type: 'individual',
      firstName: 'Patricia',
      lastName: 'Brown',
      maidenName: 'Davis',
      gender: 'F',
      birthDate: '1945-08-14',
      spouseOfFamilies: ['f002'],
    },
    
    // Mother
    'i005': {
      id: 'i005',
      type: 'individual',
      firstName: 'Jennifer',
      lastName: 'Brown',
      maidenName: 'Johnson',
      gender: 'F',
      birthDate: '1971-11-22',
      childOfFamily: 'f001',
      spouseOfFamilies: ['f003'],
    },
    
    // Father
    'i006': {
      id: 'i006',
      type: 'individual',
      firstName: 'John',
      lastName: 'Brown',
      gender: 'M',
      birthDate: '1969-03-05',
      childOfFamily: 'f002',
      spouseOfFamilies: ['f003'],
    },
    
    // You
    'i007': {
      id: 'i007',
      type: 'individual',
      firstName: 'You',
      lastName: 'Brown',
      gender: 'U',
      birthDate: '1995-07-15',
      childOfFamily: 'f003',
      spouseOfFamilies: [],
    },
  },
  
  families: {
    // Maternal grandparents family
    'f001': {
      id: 'f001',
      type: 'family',
      husband: 'i001',
      wife: 'i002',
      children: ['i005'],
      marriageDate: '1969-06-14',
    },
    
    // Paternal grandparents family
    'f002': {
      id: 'f002',
      type: 'family',
      husband: 'i003',
      wife: 'i004',
      children: ['i006'],
      marriageDate: '1968-04-12',
    },
    
    // Your parents' family
    'f003': {
      id: 'f003',
      type: 'family',
      husband: 'i006',
      wife: 'i005',
      children: ['i007'],
      marriageDate: '1994-08-06',
    },
  },
};

// Made with Bob
