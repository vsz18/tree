import React, { useState, useCallback, useMemo, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  ControlButton,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  NodeTypes,
  Node,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { FamilyTreeData, Individual, Gender } from '../types/gedcom';
import { IndividualNode } from './IndividualNode';
import { FamilyNode } from './FamilyNode';
import { convertToReactFlowElements, applyDagreLayout } from '../utils/layoutEngine';
import {
  addSpouse,
  addChild,
  addParents,
  addSibling,
  addChildToSingleParent,
  updateIndividual,
  updateFamily,
} from '../utils/familyTreeOperations';
import { AddMemberModal } from './AddMemberModal';
import { EditPersonModal } from './EditPersonModal';
import { ProfilePanel } from './ProfilePanel';
import { StatsPanel } from './StatsPanel';
import { Header } from './Header';
import { LayoutGrid } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const STORAGE_KEY = 'family-tree-data';

const loadFromLocalStorage = (): FamilyTreeData | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as FamilyTreeData;
  } catch {
    // ignore parse errors
  }
  return null;
};

const saveToLocalStorage = (data: FamilyTreeData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
};

const fetchFromServer = async (): Promise<FamilyTreeData | null> => {
  try {
    const res = await fetch('/api/family');
    if (!res.ok) return null;
    const data = await res.json();
    return data as FamilyTreeData | null;
  } catch {
    return null;
  }
};

let saveTimeout: ReturnType<typeof setTimeout> | null = null;
const saveToServer = (data: FamilyTreeData): void => {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    fetch('/api/family', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).catch(() => {
      // Server might not be available locally — that's fine
    });
  }, 800);
};

// Separate component for reformat button to access useReactFlow hook
interface ReformatButtonProps {
  familyData: FamilyTreeData;
  highlightedIds: string[];
  handleAddSpouseClick: (id: string) => void;
  handleAddChildClick: (id: string) => void;
  handleAddParentsClick: (id: string) => void;
  handleAddSiblingClick: (id: string) => void;
  setNodes: (nodes: any) => void;
  setEdges: (edges: any) => void;
}

const ReformatButton: React.FC<ReformatButtonProps> = ({
  familyData,
  highlightedIds,
  handleAddSpouseClick,
  handleAddChildClick,
  handleAddParentsClick,
  handleAddSiblingClick,
  setNodes,
  setEdges,
}) => {
  const { fitView } = useReactFlow();

  const handleReformat = () => {
    // Force a complete re-layout
    const { nodes: newNodes, edges: newEdges } = convertToReactFlowElements(familyData);
    const layoutedNodes = applyDagreLayout(newNodes, newEdges, familyData);

    // Inject dynamic data into nodes
    const nodesWithData = layoutedNodes.map((node) => {
      if (node.type === 'individualNode') {
        const individual = familyData.individuals[node.id];
        let hasParents = false;

        if (individual && individual.childOfFamily) {
          const parentsFamily = familyData.families[individual.childOfFamily];
          if (parentsFamily && (parentsFamily.husband || parentsFamily.wife)) {
            hasParents = true;
          }
        }

        return {
          ...node,
          data: {
            ...node.data,
            isHighlighted: highlightedIds.includes(node.id),
            hasParents,
            onAddSpouse: handleAddSpouseClick,
            onAddChild: handleAddChildClick,
            onAddParents: handleAddParentsClick,
            onAddSibling: handleAddSiblingClick,
          },
        };
      }
      return node;
    });

    setNodes(nodesWithData);
    setEdges(newEdges);

    // Fit view after a short delay to let nodes render
    setTimeout(() => {
      fitView({ padding: 0.2, duration: 300 });
    }, 50);
  };

  return (
    <ControlButton onClick={handleReformat} title="Reformat Tree Layout">
      <LayoutGrid className="w-4 h-4" />
    </ControlButton>
  );
};

interface FamilyTreeProps {
  initialData: FamilyTreeData;
}

export const FamilyTree: React.FC<FamilyTreeProps> = ({ initialData }) => {
  const { theme, toggleTheme } = useTheme();
  // Start with localStorage (instant), then sync from server on mount
  const [familyData, setFamilyData] = useState<FamilyTreeData>(() => {
    return loadFromLocalStorage() || initialData;
  });
  const [history, setHistory] = useState<FamilyTreeData[]>([]);

  // On mount: pull authoritative data from server (overrides localStorage if different)
  useEffect(() => {
    fetchFromServer().then((serverData) => {
      if (serverData) {
        setFamilyData(serverData);
        saveToLocalStorage(serverData);
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Whenever data changes: save to both localStorage (immediate) and server (debounced)
  useEffect(() => {
    saveToLocalStorage(familyData);
    saveToServer(familyData);
  }, [familyData]);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIds, setHighlightedIds] = useState<string[]>([]);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: 'spouse' | 'child' | 'parents' | 'sibling' | null;
    targetId: string | null;
  }>({
    isOpen: false,
    type: null,
    targetId: null,
  });
  const [profilePanelState, setProfilePanelState] = useState<{
    isOpen: boolean;
    individual: Individual | null;
  }>({
    isOpen: false,
    individual: null,
  });
  const [editModalState, setEditModalState] = useState<{
    isOpen: boolean;
    individual: Individual | null;
  }>({
    isOpen: false,
    individual: null,
  });

  // Convert family data to React Flow elements
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    const { nodes, edges } = convertToReactFlowElements(familyData);
    return {
      nodes: applyDagreLayout(nodes, edges),
      edges,
    };
  }, [familyData]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // React Flow node types - memoized and static to prevent re-renders
  const nodeTypes: NodeTypes = useMemo(
    () => ({
      individualNode: IndividualNode as any,
      familyNode: FamilyNode,
    }),
    []
  );

  // Save current state to history before making changes
  const saveToHistory = useCallback(() => {
    setHistory((prev) => [...prev, familyData]);
  }, [familyData]);

  // Undo last action
  const handleUndo = useCallback(() => {
    if (history.length > 0) {
      const previousState = history[history.length - 1];
      setFamilyData(previousState);
      setHistory((prev) => prev.slice(0, -1));
    }
  }, [history]);

  // Handle node click to open profile panel
  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      if (node.type === 'individualNode' && node.data.individual) {
        setProfilePanelState({
          isOpen: true,
          individual: node.data.individual,
        });
      }
    },
    []
  );

  // Search functionality - searches by name and family names
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const lowerQuery = query.toLowerCase();
      const matchingIndividual = Object.values(familyData.individuals).find(
        (ind) => {
          // Search by first name and last name
          if (ind.firstName.toLowerCase().includes(lowerQuery) ||
            ind.lastName.toLowerCase().includes(lowerQuery)) {
            return true;
          }

          // Search by maiden name
          if (ind.maidenName && ind.maidenName.toLowerCase().includes(lowerQuery)) {
            return true;
          }

          // Search by patrilineal family (father's last name)
          if (ind.childOfFamily) {
            const family = familyData.families[ind.childOfFamily];
            if (family?.husband) {
              const father = familyData.individuals[family.husband];
              if (father && father.lastName.toLowerCase().includes(lowerQuery)) {
                return true;
              }
            }

            // Search by matrilineal family (mother's maiden name)
            if (family?.wife) {
              const mother = familyData.individuals[family.wife];
              if (mother?.maidenName && mother.maidenName.toLowerCase().includes(lowerQuery)) {
                return true;
              }
            }
          }

          return false;
        }
      );

      // Find ALL matches for highlighting
      const allMatches = Object.values(familyData.individuals).filter((ind) => {
        // Search by first name and last name
        if (ind.firstName.toLowerCase().includes(lowerQuery) ||
          ind.lastName.toLowerCase().includes(lowerQuery)) {
          return true;
        }
        // Search by maiden name
        if (ind.maidenName && ind.maidenName.toLowerCase().includes(lowerQuery)) {
          return true;
        }
        return false;
      }).map(ind => ind.id);

      setHighlightedIds(allMatches);

      if (matchingIndividual) {
        setProfilePanelState({
          isOpen: true,
          individual: matchingIndividual,
        });
      }
    } else {
      setHighlightedIds([]);
    }
  }, [familyData]);



  // Modal handlers
  const handleAddSpouseClick = useCallback((individualId: string) => {
    setModalState({
      isOpen: true,
      type: 'spouse',
      targetId: individualId,
    });
  }, []);

  const handleAddChildClick = useCallback((individualId: string) => {
    const individual = familyData.individuals[individualId];
    if (individual) {
      // If individual has a spouse family, use the first one. 
      // Otherwise, pass individual ID to signal creating a new family.
      const targetId = individual.spouseOfFamilies.length > 0
        ? individual.spouseOfFamilies[0]
        : individualId;

      setModalState({
        isOpen: true,
        type: 'child',
        targetId: targetId,
      });
    }
  }, [familyData]);

  const handleAddParentsClick = useCallback((individualId: string) => {
    setModalState({
      isOpen: true,
      type: 'parents',
      targetId: individualId,
    });
  }, []);

  const handleAddSiblingClick = useCallback((individualId: string) => {
    setModalState({
      isOpen: true,
      type: 'sibling',
      targetId: individualId,
    });
  }, []);

  const handleModalClose = useCallback(() => {
    setModalState({
      isOpen: false,
      type: null,
      targetId: null,
    });
  }, []);

  const handleAddMember = useCallback(
    (data: {
      firstName: string;
      lastName: string;
      maidenName?: string;
      gender: Gender;
      birthDate?: string;
      fatherFirstName?: string;
      fatherLastName?: string;
      motherFirstName?: string;
      motherLastName?: string;
      motherMaidenName?: string;
      marriageDate?: string;
    } | Array<{
      firstName: string;
      lastName: string;
      maidenName?: string;
      gender: Gender;
      birthDate?: string;
      fatherFirstName?: string;
      fatherLastName?: string;
      motherFirstName?: string;
      motherLastName?: string;
      motherMaidenName?: string;
      marriageDate?: string;
    }>) => {
      saveToHistory();
      let newData = familyData;

      // Normalize to array
      const entries = Array.isArray(data) ? data : [data];

      for (const entry of entries) {
        if (modalState.type === 'spouse' && modalState.targetId) {
          newData = addSpouse(newData, {
            individualId: modalState.targetId,
            newSpouse: {
              firstName: entry.firstName,
              lastName: entry.lastName,
              maidenName: entry.maidenName,
              gender: entry.gender,
              birthDate: entry.birthDate,
            },
            marriageDate: entry.marriageDate,
          });
        } else if (modalState.type === 'child' && modalState.targetId) {
          // Check if targetId is an individual (starts with 'i') or family (starts with 'f')
          if (modalState.targetId.startsWith('i')) {
            // Check if this parent ALREADY has a family (potentially created in previous iteration)
            const parent = newData.individuals[modalState.targetId];

            // Find a family where this parent is husband or wife to add subsequent children to
            const existingFamilyId = parent.spouseOfFamilies.find(fid => {
              const f = newData.families[fid];
              // We want to add to the family where they are a parent
              return f && (f.husband === parent.id || f.wife === parent.id);
            });

            if (existingFamilyId) {
              // Add to the now-existing family
              newData = addChild(newData, {
                familyId: existingFamilyId,
                newChild: {
                  firstName: entry.firstName,
                  lastName: entry.lastName,
                  maidenName: entry.maidenName,
                  gender: entry.gender,
                  birthDate: entry.birthDate,
                },
              });
            } else {
              // Create new family context for single parent
              newData = addChildToSingleParent(newData, {
                parentId: modalState.targetId,
                newChild: {
                  firstName: entry.firstName,
                  lastName: entry.lastName,
                  maidenName: entry.maidenName,
                  gender: entry.gender,
                  birthDate: entry.birthDate,
                },
              });
            }
          } else {
            // Existing family case: Add child to the existing family
            newData = addChild(newData, {
              familyId: modalState.targetId,
              newChild: {
                firstName: entry.firstName,
                lastName: entry.lastName,
                maidenName: entry.maidenName,
                gender: entry.gender,
                birthDate: entry.birthDate,
              },
            });
          }
        } else if (modalState.type === 'sibling' && modalState.targetId) {
          newData = addSibling(newData, {
            individualId: modalState.targetId,
            newSibling: {
              firstName: entry.firstName,
              lastName: entry.lastName,
              maidenName: entry.maidenName,
              gender: entry.gender,
              birthDate: entry.birthDate,
            },
          });
        } else if (modalState.type === 'parents' && modalState.targetId) {
          const father = entry.fatherFirstName
            ? {
              firstName: entry.fatherFirstName,
              lastName: entry.fatherLastName || entry.lastName,
              gender: 'M' as Gender,
            }
            : undefined;

          const mother = entry.motherFirstName
            ? {
              firstName: entry.motherFirstName,
              lastName: entry.motherLastName || entry.lastName,
              maidenName: entry.motherMaidenName,
              gender: 'F' as Gender,
            }
            : undefined;

          newData = addParents(newData, {
            childId: modalState.targetId,
            father,
            mother,
            marriageDate: entry.marriageDate,
          });
        }
      }

      setFamilyData(newData);
      handleModalClose();
    },
    [familyData, modalState, handleModalClose, saveToHistory]
  );

  const handleEditPerson = useCallback(
    (data: {
      id: string;
      firstName: string;
      lastName: string;
      maidenName?: string;
      gender: Gender;
      birthDate?: string;
      deathDate?: string;
      story?: string;
    }) => {
      saveToHistory();
      const newData = updateIndividual(familyData, data.id, {
        firstName: data.firstName,
        lastName: data.lastName,
        maidenName: data.maidenName,
        gender: data.gender,
        birthDate: data.birthDate,
        deathDate: data.deathDate,
        story: data.story,
      });
      setFamilyData(newData);
      setEditModalState({ isOpen: false, individual: null });
    },
    [familyData, saveToHistory]
  );

  const handleEditModalClose = useCallback(() => {
    setEditModalState({ isOpen: false, individual: null });
  }, []);

  const handleProfilePanelClose = useCallback(() => {
    setProfilePanelState({ isOpen: false, individual: null });
  }, []);

  const handleProfileUpdate = useCallback(
    (data: {
      id: string;
      firstName: string;
      lastName: string;
      maidenName?: string;
      gender: Gender;
      birthDate?: string;
      deathDate?: string;
      story?: string;
      marriageUpdates?: Array<{ familyId: string; marriageDate?: string }>;
    }) => {
      saveToHistory();
      let newData = updateIndividual(familyData, data.id, {
        firstName: data.firstName,
        lastName: data.lastName,
        maidenName: data.maidenName,
        gender: data.gender,
        birthDate: data.birthDate,
        deathDate: data.deathDate,
        story: data.story,
      });
      // Update marriage dates if provided
      if (data.marriageUpdates) {
        for (const update of data.marriageUpdates) {
          newData = updateFamily(newData, update.familyId, {
            marriageDate: update.marriageDate,
          });
        }
      }
      setFamilyData(newData);
      // Update the profile panel with the new data
      setProfilePanelState({
        isOpen: true,
        individual: newData.individuals[data.id],
      });
    },
    [familyData, saveToHistory]
  );

  // Update nodes when family data OR handlers/state changes
  React.useEffect(() => {
    const { nodes: newNodes, edges: newEdges } = convertToReactFlowElements(familyData);
    const layoutedNodes = applyDagreLayout(newNodes, newEdges, familyData);

    // Inject dynamic data (handlers, highlighting) into nodes
    const nodesWithData = layoutedNodes.map((node) => {
      if (node.type === 'individualNode') {
        const individual = familyData.individuals[node.id];
        let hasParents = false;

        if (individual && individual.childOfFamily) {
          const parentsFamily = familyData.families[individual.childOfFamily];
          if (parentsFamily && (parentsFamily.husband || parentsFamily.wife)) {
            hasParents = true;
          }
        }

        return {
          ...node,
          data: {
            ...node.data,
            isHighlighted: highlightedIds.includes(node.id),
            hasParents,
            onAddSpouse: handleAddSpouseClick,
            onAddChild: handleAddChildClick,
            onAddParents: handleAddParentsClick,
            onAddSibling: handleAddSiblingClick,
          },
        };
      }
      return node;
    });

    setNodes(nodesWithData);
    setEdges(newEdges);
  }, [
    familyData,
    highlightedIds,
    handleAddSpouseClick,
    handleAddChildClick,
    handleAddParentsClick,
    handleAddSiblingClick,
    setNodes,
    setEdges
  ]);

  return (
    <div className="w-full h-full flex flex-col bg-gray-50 dark:bg-gray-900">
      <Header
        searchQuery={searchQuery}
        onSearch={handleSearch}
        canUndo={history.length > 0}
        onUndo={handleUndo}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenStats={() => setIsStatsOpen(true)}
      />

      <div className="flex-1 relative min-h-0">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.1}
          maxZoom={2}
          defaultEdgeOptions={{
            type: 'smoothstep',
            animated: false,
            style: { stroke: theme === 'dark' ? '#6366F1' : '#6366F1', strokeWidth: 1.5 }
          }}
        >
          <Background color={theme === 'dark' ? '#374151' : '#D1D5DB'} gap={20} size={1} />
          <Controls
            className="!bg-white dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700 !shadow-md [&>button]:!bg-white dark:[&>button]:!bg-gray-800 [&>button]:!border-b-gray-200 dark:[&>button]:!border-b-gray-700 [&>button]:!text-gray-600 dark:[&>button]:!text-gray-300 [&>button:hover]:!bg-gray-50 dark:[&>button:hover]:!bg-gray-700"
          >
            <ReformatButton familyData={familyData} highlightedIds={highlightedIds} handleAddSpouseClick={handleAddSpouseClick} handleAddChildClick={handleAddChildClick} handleAddParentsClick={handleAddParentsClick} handleAddSiblingClick={handleAddSiblingClick} setNodes={setNodes} setEdges={setEdges} />
          </Controls>
          <MiniMap
            nodeColor={(node) => {
              if (node.type === 'familyNode') return '#6366F1';
              if (node.data?.individual?.gender === 'M') return '#93C5FD';
              if (node.data?.individual?.gender === 'F') return '#FDA4AF';
              return theme === 'dark' ? '#374151' : '#FFFFFF';
            }}
            className="!bg-white dark:!bg-gray-800 !border-gray-200 dark:!border-gray-700 !shadow-md"
          />
        </ReactFlow>
      </div>

      <AddMemberModal
        isOpen={modalState.isOpen}
        type={modalState.type}
        onClose={handleModalClose}
        onSubmit={handleAddMember}
      />

      <ProfilePanel
        individual={profilePanelState.individual}
        familyData={familyData}
        onClose={handleProfilePanelClose}
        onUpdate={handleProfileUpdate}
      />

      <EditPersonModal
        isOpen={editModalState.isOpen}
        individual={editModalState.individual}
        onClose={handleEditModalClose}
        onSubmit={handleEditPerson}
      />

      <StatsPanel
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        data={familyData}
      />
    </div>
  );
};
