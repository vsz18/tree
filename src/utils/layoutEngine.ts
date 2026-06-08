import { Node, Edge } from 'reactflow';
import { FamilyTreeData, Individual, Family } from '../types/gedcom';

const NODE_WIDTH = 168;
const NODE_HEIGHT = 72;
const FAMILY_NODE_WIDTH = 32;
const FAMILY_NODE_HEIGHT = 32;

export interface LayoutNode extends Node {
  data: {
    individual?: Individual;
    family?: Family;
    label: string;
  };
}

export function convertToReactFlowElements(data: FamilyTreeData): {
  nodes: LayoutNode[];
  edges: Edge[];
} {
  const nodes: LayoutNode[] = [];
  const edges: Edge[] = [];

  // Create individual nodes
  Object.values(data.individuals).forEach((individual) => {
    nodes.push({
      id: individual.id,
      type: 'individualNode',
      position: { x: 0, y: 0 },
      data: {
        individual,
        label: `${individual.firstName} ${individual.lastName}`,
      },
    });
  });

  // Create family (union) nodes
  Object.values(data.families).forEach((family) => {
    nodes.push({
      id: family.id,
      type: 'familyNode',
      position: { x: 0, y: 0 },
      data: {
        family,
        label: '',
      },
    });

    // Marriage edges - straight lines, no fixed handles so ReactFlow picks nearest sides
    if (family.husband) {
      edges.push({
        id: `${family.husband}-${family.id}`,
        source: family.husband,
        target: family.id,
        type: 'straight',
        className: 'marriage-line',
        style: { stroke: '#6366F1', strokeWidth: 2 },
      });
    }
    if (family.wife) {
      edges.push({
        id: `${family.wife}-${family.id}`,
        source: family.wife,
        target: family.id,
        type: 'straight',
        className: 'marriage-line',
        style: { stroke: '#6366F1', strokeWidth: 2 },
      });
    }

    // Children edges - smoothstep with explicit top/bottom handles
    family.children.forEach((childId) => {
      edges.push({
        id: `${family.id}-${childId}`,
        source: family.id,
        sourceHandle: 'bottom',
        target: childId,
        targetHandle: 'top',
        type: 'smoothstep',
        className: 'parent-child-line',
        style: { stroke: '#9CA3AF', strokeWidth: 1.5 },
      });
    });
  });

  return { nodes, edges };
}

/**
 * Calculate generation level for each individual (0 = oldest generation)
 */
function calculateGenerations(data: FamilyTreeData): Map<string, number> {
  const generations = new Map<string, number>();
  const visited = new Set<string>();

  // Find root individuals (those without parents)
  const roots: string[] = [];
  Object.values(data.individuals).forEach((individual) => {
    if (!individual.childOfFamily) {
      roots.push(individual.id);
    }
  });

  // BFS to assign generation levels
  const queue: Array<{ id: string; generation: number }> = roots.map(id => ({ id, generation: 0 }));

  while (queue.length > 0) {
    const { id, generation } = queue.shift()!;
    
    if (visited.has(id)) continue;
    visited.add(id);
    generations.set(id, generation);

    // Find families where this individual is a spouse
    const individual = data.individuals[id];
    individual.spouseOfFamilies.forEach(familyId => {
      const family = data.families[familyId];
      if (family) {
        // Add children to next generation
        family.children.forEach(childId => {
          if (!visited.has(childId)) {
            queue.push({ id: childId, generation: generation + 1 });
          }
        });
      }
    });
  }

  return generations;
}

/**
 * Get the average horizontal position of an individual's parents
 * Returns a large number if no parents exist (to sort them to the right)
 */
function getAverageParentPosition(
  individualIds: string[],
  familyData: FamilyTreeData,
  individualPositions: Map<string, number>
): number {
  let totalPosition = 0;
  let count = 0;

  for (const indId of individualIds) {
    const individual = familyData.individuals[indId];
    if (individual.childOfFamily) {
      const parentFamily = familyData.families[individual.childOfFamily];
      if (parentFamily) {
        if (parentFamily.husband && individualPositions.has(parentFamily.husband)) {
          totalPosition += individualPositions.get(parentFamily.husband)!;
          count++;
        }
        if (parentFamily.wife && individualPositions.has(parentFamily.wife)) {
          totalPosition += individualPositions.get(parentFamily.wife)!;
          count++;
        }
      }
    }
  }

  // If no parents found, return a large number to sort to the right
  return count > 0 ? totalPosition / count : Number.MAX_SAFE_INTEGER;
}

/**
 * Order two spouses based on their parent positions to prevent line crossings
 * The spouse whose parents are positioned to the left should be on the left
 */
function orderSpousesByParentPosition(
  spouse1Id: string,
  spouse2Id: string,
  familyData: FamilyTreeData,
  individualPositions: Map<string, number>
): [string, string] {
  const pos1 = getAverageParentPosition([spouse1Id], familyData, individualPositions);
  const pos2 = getAverageParentPosition([spouse2Id], familyData, individualPositions);

  // If spouse1's parents are to the left, spouse1 should be on the left
  if (pos1 < pos2) {
    return [spouse1Id, spouse2Id];
  } else if (pos2 < pos1) {
    return [spouse2Id, spouse1Id];
  }

  // If no clear ordering from parents, maintain original order (husband, wife)
  const family = familyData.families[familyData.individuals[spouse1Id].spouseOfFamilies[0]];
  if (family.husband === spouse1Id) {
    return [spouse1Id, spouse2Id];
  } else {
    return [spouse2Id, spouse1Id];
  }
}

/**
 * Apply hierarchical tree layout with generation-based positioning
 */
export function applyDagreLayout(
  nodes: LayoutNode[],
  _edges: Edge[],
  familyData?: FamilyTreeData
): LayoutNode[] {
  if (!familyData) {
    // Fallback to simple grid layout
    return nodes.map((node, index) => ({
      ...node,
      position: { x: (index % 3) * 300, y: Math.floor(index / 3) * 200 },
    }));
  }

  // Calculate generation levels
  const generations = calculateGenerations(familyData);

  // Group individuals by generation
  const generationGroups = new Map<number, string[]>();
  generations.forEach((gen, id) => {
    if (!generationGroups.has(gen)) {
      generationGroups.set(gen, []);
    }
    generationGroups.get(gen)!.push(id);
  });

  // Sort generations
  const sortedGenerations = Array.from(generationGroups.keys()).sort((a, b) => a - b);

  // Layout parameters
  const HORIZONTAL_SPACING = 320;
  const VERTICAL_SPACING = 200;
  const SPOUSE_SPACING = 80;
  const START_X = 100;
  const START_Y = 100;

  const nodeMap = new Map<string, LayoutNode>();
  nodes.forEach(node => nodeMap.set(node.id, node));

  // Track horizontal positions of individuals for proper ordering
  const individualPositions = new Map<string, number>();

  // Position nodes generation by generation
  sortedGenerations.forEach((genLevel, genIndex) => {
    const individualsInGen = generationGroups.get(genLevel)!;
    
    // Group individuals by family (spouses together)
    const familyGroups: Array<{ individuals: string[]; familyId?: string }> = [];
    const processed = new Set<string>();

    individualsInGen.forEach(indId => {
      if (processed.has(indId)) return;

      const individual = familyData.individuals[indId];
      const spouseFamilies = individual.spouseOfFamilies;

      if (spouseFamilies.length > 0) {
        // Find spouse in same generation
        const familyId = spouseFamilies[0];
        const family = familyData.families[familyId];
        const spouseId = family.husband === indId ? family.wife : family.husband;

        if (spouseId && generations.get(spouseId) === genLevel && !processed.has(spouseId)) {
          // Order spouses based on their parent positions to prevent line crossings
          const orderedSpouses = orderSpousesByParentPosition(
            indId,
            spouseId,
            familyData,
            individualPositions
          );
          familyGroups.push({ individuals: orderedSpouses, familyId });
          processed.add(indId);
          processed.add(spouseId);
        } else {
          familyGroups.push({ individuals: [indId], familyId });
          processed.add(indId);
        }
      } else {
        familyGroups.push({ individuals: [indId] });
        processed.add(indId);
      }
    });

    // Sort family groups by their parent positions to maintain proper ordering
    familyGroups.sort((a, b) => {
      const aParentPos = getAverageParentPosition(a.individuals, familyData, individualPositions);
      const bParentPos = getAverageParentPosition(b.individuals, familyData, individualPositions);
      return aParentPos - bParentPos;
    });

    // Calculate total width needed for this generation
    const totalWidth = familyGroups.reduce((sum, group) => {
      return sum + (group.individuals.length * NODE_WIDTH) +
             ((group.individuals.length - 1) * SPOUSE_SPACING);
    }, 0) + ((familyGroups.length - 1) * HORIZONTAL_SPACING);

    // Center the generation
    let currentX = START_X + (1200 - totalWidth) / 2; // Assuming viewport width ~1200
    const y = START_Y + (genIndex * VERTICAL_SPACING);

    familyGroups.forEach((group, groupIndex) => {
      group.individuals.forEach((indId, indIndex) => {
        const node = nodeMap.get(indId);
        if (node) {
          node.position = {
            x: currentX,
            y: y
          };
          node.width = NODE_WIDTH;
          node.height = NODE_HEIGHT;
          node.style = { width: NODE_WIDTH, height: NODE_HEIGHT };

          // Track this individual's position for ordering children in next generation
          individualPositions.set(indId, currentX + NODE_WIDTH / 2);

          currentX += NODE_WIDTH;
          if (indIndex < group.individuals.length - 1) {
            currentX += SPOUSE_SPACING;
          }
        }
      });

      // Position family node between spouses
      if (group.familyId && group.individuals.length === 2) {
        const familyNode = nodeMap.get(group.familyId);
        if (familyNode) {
          const spouse1 = nodeMap.get(group.individuals[0]);
          const spouse2 = nodeMap.get(group.individuals[1]);
          if (spouse1 && spouse2) {
            familyNode.position = {
              x: (spouse1.position.x + spouse2.position.x + NODE_WIDTH) / 2 - FAMILY_NODE_WIDTH / 2,
              y: y + NODE_HEIGHT / 2 - FAMILY_NODE_HEIGHT / 2
            };
            familyNode.width = FAMILY_NODE_WIDTH;
            familyNode.height = FAMILY_NODE_HEIGHT;
            familyNode.style = { width: FAMILY_NODE_WIDTH, height: FAMILY_NODE_HEIGHT };
          }
        }
      } else if (group.familyId && group.individuals.length === 1) {
        // Single parent family
        const familyNode = nodeMap.get(group.familyId);
        const parent = nodeMap.get(group.individuals[0]);
        if (familyNode && parent) {
          familyNode.position = {
            x: parent.position.x + NODE_WIDTH / 2 - FAMILY_NODE_WIDTH / 2,
            y: y + NODE_HEIGHT / 2 - FAMILY_NODE_HEIGHT / 2
          };
          familyNode.width = FAMILY_NODE_WIDTH;
          familyNode.height = FAMILY_NODE_HEIGHT;
          familyNode.style = { width: FAMILY_NODE_WIDTH, height: FAMILY_NODE_HEIGHT };
        }
      }

      if (groupIndex < familyGroups.length - 1) {
        currentX += HORIZONTAL_SPACING;
      }
    });
  });

  return Array.from(nodeMap.values());
}

/**
 * Generate unique ID for new entities
 */
export function generateId(prefix: string, existingIds: string[]): string {
  let counter = 1;
  let newId = `${prefix}${String(counter).padStart(3, '0')}`;

  while (existingIds.includes(newId)) {
    counter++;
    newId = `${prefix}${String(counter).padStart(3, '0')}`;
  }

  return newId;
}

/**
 * Calculate sibling relationships for rendering sibling bars
 */
export function calculateSiblingGroups(data: FamilyTreeData): Map<string, string[]> {
  const siblingGroups = new Map<string, string[]>();

  Object.values(data.families).forEach((family) => {
    if (family.children.length > 1) {
      // Sort children by birth date if available
      const sortedChildren = [...family.children].sort((a, b) => {
        const indA = data.individuals[a];
        const indB = data.individuals[b];
        if (indA.birthDate && indB.birthDate) {
          return indA.birthDate.localeCompare(indB.birthDate);
        }
        return 0;
      });

      siblingGroups.set(family.id, sortedChildren);
    }
  });

  return siblingGroups;
}

// Made with Bob
