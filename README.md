# Interactive Family Tree Application

A GEDCOM-compliant family tree visualization app built with React, TypeScript, React Flow, and Tailwind CSS.

## Features

✅ **GEDCOM 7.0 Compliant Data Model**
- Proper separation of Individual and Family entities
- Family nodes serve as junction points for marriages and parent-child relationships

✅ **Genealogical Relationship Logic**
- T-Junction Rule: Children connect to a vertical stem from parents' marriage line
- Household Guttering: 150px minimum spacing between family units
- Separate Marriage Lines and Sibling Bars (no line merging)

✅ **Interactive Features**
- Add Spouse: Creates new Family entity with proper marriage line
- Add Child: Links child to Family entity (not individual parents)
- Add Parents: Creates new Family with individual as child
- Visual node selection with action buttons

✅ **Michelle/Carolyn Scenario**
- Demonstrates two sisters (Michelle and Carolyn) with separate spouses
- Each sister has distinct marriage line to their respective husband
- Proper sibling bar connects the sisters
- Children correctly linked to their respective family units

## Installation

```bash
cd family-tree-app
npm install
```

## Development

```bash
npm run dev
```

Open your browser to `http://localhost:5173`

## Usage

1. **View the Tree**: The app loads with sample data showing both maternal and paternal family sides
2. **Select a Person**: Click on any individual node to see action buttons
3. **Add Family Members**:
   - 💗 Add Spouse: Creates a marriage and new family unit
   - 👶 Add Child: Adds a child to the selected person's family
   - 👤 Add Parents: Creates parent nodes for the selected person
4. **Navigate**: Use mouse wheel to zoom, drag to pan
5. **Minimap**: Bottom-right corner shows overview of entire tree

## Architecture

### Data Model (`src/types/gedcom.ts`)
- `Individual`: Person with biographical data and family references
- `Family`: Union/marriage entity linking spouses and children
- Follows GEDCOM 7.0 standard structure

### Layout Engine (`src/utils/layoutEngine.ts`)
- Uses Dagre algorithm for hierarchical layout
- Enforces 150px horizontal spacing (household guttering)
- Converts GEDCOM data to React Flow nodes and edges

### Components
- `IndividualNode`: Person card with gender-based styling
- `FamilyNode`: Small junction point for family relationships
- `FamilyTree`: Main React Flow canvas with controls
- `AddMemberModal`: Form for adding new family members

### Sample Data (`src/data/sampleData.ts`)
Includes:
- Maternal grandparents (Robert & Mary Johnson)
- Two sisters: Michelle (married to Timothy) and Carolyn (married to Brian)
- Their children
- Paternal side with grandparents and parents
- Demonstrates proper GEDCOM structure

## Technical Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **React Flow 11** - Graph visualization
- **Dagre** - Layout algorithm
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **Lucide React** - Icons

## GEDCOM Compliance

This app follows GEDCOM 7.0 standards:
- Family entities are junction points (not just relationships)
- Individuals reference families (not other individuals directly)
- Proper parent-child and spouse relationships
- Support for maiden names, birth/death dates, marriage dates

## GenoPro Visual Rules

Implements GenoPro genogram standards:
- Gender-based color coding (blue for male, pink for female)
- Marriage lines connect spouses to family node
- Children connect to family node (T-junction from marriage line)
- Sibling bars connect children of same parents
- No line merging between different family units

## Future Enhancements

- [ ] Export to GEDCOM file format
- [ ] Import from GEDCOM files
- [ ] Multiple marriage support per individual
- [ ] Divorce indicators
- [ ] Photo support
- [ ] Search and filter
- [ ] Print/PDF export
- [ ] Collaborative editing
- [ ] Timeline view

## License

MIT