import { FamilyTreeData } from '../types/gedcom';

export interface FamilyStatistics {
    totalMembers: number;
    genderCount: {
        male: number;
        female: number;
        unknown: number;
    };
    averageChildrenPerFamily: number;
    averageMarriageAge: number | null;
    mostPopularFirstName: { name: string; count: number } | null;
    mostPopularLastName: { name: string; count: number } | null;
}

const getAgeAtDate = (birthDate: string, date: string): number | null => {
    const birth = new Date(birthDate);
    const event = new Date(date);
    if (isNaN(birth.getTime()) || isNaN(event.getTime())) return null;

    let age = event.getFullYear() - birth.getFullYear();
    const m = event.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && event.getDate() < birth.getDate())) {
        age--;
    }
    return age;
};

const getMostPopularName = (names: string[]): { name: string; count: number } | null => {
    const filtered = names.filter(n => n && n.trim().length > 0);
    if (filtered.length === 0) return null;

    const counts: Record<string, number> = {};
    filtered.forEach(name => {
        const normalized = name.trim();
        counts[normalized] = (counts[normalized] || 0) + 1;
    });

    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted.length > 0 ? { name: sorted[0][0], count: sorted[0][1] } : null;
};

export const calculateStatistics = (data: FamilyTreeData): FamilyStatistics => {
    const individuals = Object.values(data.individuals);
    const families = Object.values(data.families);

    // 1. Demographics
    const genderCount = {
        male: individuals.filter(i => i.gender === 'M').length,
        female: individuals.filter(i => i.gender === 'F').length,
        unknown: individuals.filter(i => i.gender === 'U').length,
    };

    // Popular Names
    const firstNames = individuals.map(i => i.firstName);
    const lastNames = individuals.map(i => i.lastName);
    const mostPopularFirstName = getMostPopularName(firstNames);
    const mostPopularLastName = getMostPopularName(lastNames);

    // 2. Family Stats
    let totalChildren = 0;
    let familiesWithChildren = 0;
    families.forEach(f => {
        if (f.children.length > 0) {
            totalChildren += f.children.length;
            familiesWithChildren++;
        }
    });
    const averageChildrenPerFamily = familiesWithChildren > 0
        ? parseFloat((totalChildren / familiesWithChildren).toFixed(1))
        : 0;

    // 3. Marriage Age
    const marriageAges: number[] = [];
    families.forEach(f => {
        if (f.marriageDate) {
            if (f.husband) {
                const husband = data.individuals[f.husband];
                if (husband?.birthDate) {
                    const age = getAgeAtDate(husband.birthDate, f.marriageDate);
                    if (age !== null && age > 10) marriageAges.push(age); // Basic sanity check > 10
                }
            }
            if (f.wife) {
                const wife = data.individuals[f.wife];
                if (wife?.birthDate) {
                    const age = getAgeAtDate(wife.birthDate, f.marriageDate);
                    if (age !== null && age > 10) marriageAges.push(age);
                }
            }
        }
    });

    const averageMarriageAge = marriageAges.length > 0
        ? parseFloat((marriageAges.reduce((a, b) => a + b, 0) / marriageAges.length).toFixed(1))
        : null;

    return {
        totalMembers: individuals.length,
        genderCount,
        averageChildrenPerFamily,
        averageMarriageAge,
        mostPopularFirstName,
        mostPopularLastName
    };
};
