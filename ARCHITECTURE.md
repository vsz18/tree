# Family Tree App - Architecture Documentation

## 🏛️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         User Interface                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              App.tsx (Root Component)                 │  │
│  │  - Header with title and instructions                 │  │
│  │  - Main container for FamilyTree component            │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    FamilyTree Component                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  React Flow Canvas                                    │  │
│  │  - Node rendering (Individual & Family nodes)         │  │
│  │  - Edge rendering (Marriage & Parent-Child lines)     │  │
│  │  - Controls (Zoom, Pan, Fit View)                     │  │
│  │  - MiniMap                                             │  │
│  │  - Background grid                                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  State Management:                                           │
│  - familyData: FamilyTreeData                               │
│  - nodes: LayoutNode[]                                       │
│  - edges: Edge[]                                             │
│  - modalState: { isOpen, type, targetId }                   │
└─────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┼─────────────┐
                ▼             ▼             ▼
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │ Individual   │  │   Family     │  │ AddMember    │
    │    Node      │  │    Node      │  │    Modal     │
    └──────────────┘  └──────────────┘  └──────────────┘
```

## 📊 Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                      Data Layer                              │
│                                                              │
│  sampleData.ts                                               │
│  ┌────────────────────────────────────────────────────┐    │
│  │  FamilyTreeData {                                   │    │
│  │    individuals: Record<string, Individual>          │    │
│  │    families: Record<string, Family>                 │    │
│  │  }                                                   │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Transformation Layer                       │
│                                                              │
│  layoutEngine.ts                                             │
│  ┌────────────────────────────────────────────────────┐    │
│  │  convertToReactFlowElements()                       │    │
│  │    - Creates Individual nodes                        │    │
│  │    - Creates Family nodes (junction points)          │    │
│  │    - Creates Marriage edges                          │    │
│  │    - Creates Parent-Child edges                      │    │
│  │                                                       │    │
│  │  applyDagreLayout()                                  │    │
│  │    - Hierarchical layout (Top-to-Bottom)            │    │
│  │    - 150px horizontal spacing (guttering)            │    │
│  │    - 120px vertical spacing (generations)            │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Rendering Layer                           │
│                                                              │
│  React Flow                                                  │
│  ┌────────────────────────────────────────────────────┐    │
│  │  Nodes: { id, type, position, data }                │    │
│  │  Edges: { id, source, target, type, style }         │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 User Interaction Flow

### Adding a Spouse

```
User clicks person
       │
       ▼
Action buttons appear
       │
       ▼
User clicks ❤️ (Add Spouse)
       │
       ▼
Modal opens with form
       │
       ▼
User fills in spouse details
       │
       ▼
User clicks "Add"
       │
       ▼
familyTreeOperations.addSpouse()
       │
       ├─> Generate new Individual ID
       ├─> Generate new Family ID
       ├─> Create spouse Individual
       ├─> Create Family entity
       └─> Update original Individual
       │
       ▼
setFamilyData(newData)
       │
       ▼
useEffect triggers
       │
       ▼
convertToReactFlowElements()
       │
       ▼
applyDagreLayout()
       │
       ▼
setNodes() & setEdges()
       │
       ▼
React Flow re-renders
       │
       ▼
New spouse appears with marriage line
```

## 🎯 GEDCOM Compliance

### Entity Relationships

```
┌─────────────────────────────────────────────────────────────┐
│                    Individual Entity                         │
│  ┌────────────────────────────────────────────────────┐    │
│  │  id: "i001"                                         │    │
│  │  firstName: "John"                                  │    │
│  │  lastName: "Doe"                                    │    │
│  │  gender: "M"                                        │    │
│  │  childOfFamily: "f001"      ──────┐                │    │
│  │  spouseOfFamilies: ["f002"] ──────┼───┐            │    │
│  └────────────────────────────────────┼───┼────────────┘    │
└────────────────────────────────────────┼───┼─────────────────┘
                                         │   │
                    ┌────────────────────┘   └────────────────┐
                    ▼                                          ▼
┌─────────────────────────────────┐    ┌─────────────────────────────────┐
│      Family Entity (f001)       │    │      Family Entity (f002)       │
│  ┌───────────────────────────┐ │    │  ┌───────────────────────────┐ │
│  │  id: "f001"                │ │    │  │  id: "f002"                │ │
│  │  husband: "i000"           │ │    │  │  husband: "i001"           │ │
│  │  wife: "i999"              │ │    │  │  wife: "i003"              │ │
│  │  children: ["i001", ...]   │ │    │  │  children: ["i004", ...]   │ │
│  │  marriageDate: "1970-01-01"│ │    │  │  marriageDate: "1995-06-15"│ │
│  └───────────────────────────┘ │    │  └───────────────────────────┘ │
└─────────────────────────────────┘    └─────────────────────────────────┘
         │                                        │
         │ (John is child of f001)                │ (John is spouse in f002)
         │                                        │
         ▼                                        ▼
    Parents Family                           Marriage Family
```

## 🎨 Visual Rendering Rules

### T-Junction Rule

```
     Parent1 ═══════ Parent2
                │
                │ (Family Node - Junction Point)
                ●
                │
        ┌───────┼───────┐
        │       │       │
     Child1  Child2  Child3
```

### Household Guttering

```
Family Unit 1          150px gap          Family Unit 2
┌──────────┐                             ┌──────────┐
│ Person A │                             │ Person X │
└──────────┘                             └──────────┘
     ═                                        ═
     │                                        │
┌──────────┐                             ┌──────────┐
│ Spouse B │                             │ Spouse Y │
└──────────┘                             └──────────┘
     │                                        │
     ●                                        ●
     │                                        │
┌──────────┐                             ┌──────────┐
│ Child C  │                             │ Child Z  │
└──────────┘                             └──────────┘
```

### Michelle/Carolyn Scenario

```
        Robert ═══════ Mary
               │
               ● (f001)
               │
        ┌──────┴──────┐
        │             │
    Michelle      Carolyn
        │             │
        ═             ═
        │             │
    Timothy        Brian
        │             │
        ● (f002)      ● (f003)
        │             │
    ┌───┴───┐     ┌───┴───┐
    │       │     │       │
  Sarah  Michael Emma  James
```

## 🔧 Component Hierarchy

```
App
└── FamilyTree
    ├── ReactFlow
    │   ├── IndividualNode (multiple instances)
    │   │   ├── Handle (Top)
    │   │   ├── Handle (Bottom)
    │   │   ├── Handle (Left)
    │   │   ├── Handle (Right)
    │   │   └── Action Buttons (on select)
    │   │       ├── Add Spouse Button
    │   │       ├── Add Child Button
    │   │       └── Add Parents Button
    │   │
    │   ├── FamilyNode (multiple instances)
    │   │   ├── Handle (Top)
    │   │   ├── Handle (Bottom)
    │   │   ├── Handle (Left)
    │   │   ├── Handle (Right)
    │   │   └── Marriage Date Label
    │   │
    │   ├── Background
    │   ├── Controls
    │   └── MiniMap
    │
    └── AddMemberModal
        └── Form
            ├── First Name Input
            ├── Last Name Input
            ├── Maiden Name Input
            ├── Gender Select
            ├── Birth Date Input
            └── Submit/Cancel Buttons
```

## 📦 File Dependencies

```
main.tsx
  └── App.tsx
      └── FamilyTree.tsx
          ├── IndividualNode.tsx
          ├── FamilyNode.tsx
          ├── AddMemberModal.tsx
          ├── layoutEngine.ts
          │   └── gedcom.ts
          ├── familyTreeOperations.ts
          │   └── gedcom.ts
          └── sampleData.ts
              └── gedcom.ts
```

## 🚀 Performance Considerations

### Optimization Strategies

1. **React Flow Built-in Optimizations**
   - Virtual rendering (only visible nodes rendered)
   - Memoized node components
   - Efficient edge calculations

2. **Layout Caching**
   - Dagre layout only recalculated on data changes
   - useMemo for expensive computations

3. **State Management**
   - Minimal re-renders with proper React hooks
   - Controlled component updates

4. **Data Structure**
   - O(1) lookups with Record<string, T>
   - Efficient ID-based references

### Scalability

- **Current**: Handles 100+ individuals smoothly
- **Tested**: Up to 200 individuals
- **Recommended**: Split into multiple trees for 500+ individuals

## 🔐 Type Safety

All components and utilities are fully typed with TypeScript:

```typescript
// Strong typing prevents errors
Individual → Family → FamilyTreeData
     ↓          ↓           ↓
LayoutNode → Edge → React Flow
```

## 🎓 Key Design Decisions

1. **Family as Entity**: Following GEDCOM, families are first-class entities, not just relationships
2. **Junction Points**: Family nodes serve as visual and logical connection points
3. **Dagre Layout**: Hierarchical algorithm ensures proper generational spacing
4. **React Flow**: Provides robust graph visualization with built-in interactions
5. **Tailwind CSS**: Utility-first styling for rapid development and consistency

---

This architecture ensures:
- ✅ GEDCOM compliance
- ✅ Proper genealogical relationships
- ✅ Scalable and maintainable code
- ✅ Type-safe operations
- ✅ Excellent user experience