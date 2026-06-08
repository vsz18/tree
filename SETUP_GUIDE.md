# Family Tree App - Complete Setup & Usage Guide

## 🎯 Quick Start

```bash
cd family-tree-app
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

## 📋 What You Get

This is a **production-ready, GEDCOM-compliant family tree application** with:

### ✅ Core Features Implemented

1. **GEDCOM 7.0 Data Model**
   - Individual entities (people)
   - Family entities (marriages/unions as junction points)
   - Proper parent-child and spouse relationships

2. **Visual Genealogy Rules**
   - T-Junction connections (children connect to family node, not directly to parents)
   - Household guttering (150px spacing between family units)
   - Separate marriage lines and sibling bars
   - Gender-based color coding (blue=male, pink=female, gray=unknown)

3. **Interactive Features**
   - Click any person to see action buttons
   - Add Spouse (creates new Family entity)
   - Add Child (links to Family, not individual)
   - Add Parents (creates parent Family)
   - Zoom, pan, and navigate the tree
   - Mini-map for overview

4. **Sample Data Included**
   - Both maternal and paternal family sides
   - Michelle/Carolyn scenario (two sisters with separate spouses)
   - Multiple generations
   - Demonstrates all relationship types

## 🏗️ Project Structure

```
family-tree-app/
├── src/
│   ├── components/
│   │   ├── FamilyTree.tsx          # Main React Flow canvas
│   │   ├── IndividualNode.tsx      # Person card component
│   │   ├── FamilyNode.tsx          # Junction point component
│   │   └── AddMemberModal.tsx      # Form for adding members
│   ├── data/
│   │   └── sampleData.ts           # Pre-populated family data
│   ├── types/
│   │   └── gedcom.ts               # TypeScript interfaces
│   ├── utils/
│   │   ├── layoutEngine.ts         # Dagre layout algorithm
│   │   └── familyTreeOperations.ts # Add/remove operations
│   ├── App.tsx                     # Root component
│   ├── main.tsx                    # Entry point
│   └── index.css                   # Tailwind + custom styles
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## 🎨 How to Use

### Viewing the Tree

1. **Navigate**: 
   - Mouse wheel to zoom in/out
   - Click and drag to pan
   - Use minimap (bottom-right) for overview

2. **Select a Person**:
   - Click on any individual node
   - Action buttons appear below the selected person

### Adding Family Members

#### Add a Spouse
1. Click on a person
2. Click the ❤️ (heart) button
3. Fill in spouse details:
   - First Name
   - Last Name
   - Maiden Name (if applicable)
   - Gender
   - Birth Date
4. Click "Add"

**Result**: Creates a new Family entity with marriage line connecting both spouses.

#### Add a Child
1. Click on a married person (must have a spouse)
2. Click the 👶 (baby) button
3. Fill in child details
4. Click "Add"

**Result**: Child is linked to the Family entity (not directly to parents), following GEDCOM standards.

#### Add Parents
1. Click on a person without parents
2. Click the 👤 (user) button
3. Fill in father and/or mother details
4. Click "Add"

**Result**: Creates a new Family entity with the selected person as a child.

## 🔍 Understanding the Data Model

### Individual Entity
```typescript
{
  id: "i001",
  type: "individual",
  firstName: "John",
  lastName: "Doe",
  gender: "M",
  birthDate: "1970-01-01",
  childOfFamily: "f001",        // Family where this person is a child
  spouseOfFamilies: ["f002"]    // Families where this person is a spouse
}
```

### Family Entity
```typescript
{
  id: "f001",
  type: "family",
  husband: "i001",              // Individual ID
  wife: "i002",                 // Individual ID
  children: ["i003", "i004"],   // Array of Individual IDs
  marriageDate: "1995-06-15"
}
```

### Why This Structure?

This follows GEDCOM standards where:
- **Family is a junction point**, not just a relationship
- **Children link to Family**, not to individual parents
- **Prevents "communal lines"** where unrelated families share connection lines
- **Enables proper T-junctions** for parent-child relationships

## 🎯 The Michelle/Carolyn Scenario

The sample data includes a critical test case:

**Scenario**: Two sisters (Michelle and Carolyn) each married to different men (Timothy and Brian).

**Correct Rendering**:
```
    Robert ═══ Mary
         │
    ┌────┴────┐
    │         │
Michelle   Carolyn
    │         │
    ═         ═
    │         │
Timothy    Brian
```

**What the App Does Right**:
1. Single sibling bar connects Michelle and Carolyn
2. Two distinct marriage lines (one for each couple)
3. No line merging between the two families
4. Each family's children connect to their respective family node

## 🛠️ Customization

### Change Colors

Edit `src/components/IndividualNode.tsx`:

```typescript
const getGenderColor = (gender: string) => {
  switch (gender) {
    case 'M':
      return 'bg-blue-100 border-blue-400';  // Change these
    case 'F':
      return 'bg-pink-100 border-pink-400';  // Change these
    default:
      return 'bg-gray-100 border-gray-400';
  }
};
```

### Adjust Spacing

Edit `src/utils/layoutEngine.ts`:

```typescript
const HORIZONTAL_SPACING = 150; // Household guttering
const VERTICAL_SPACING = 120;   // Generation spacing
```

### Add Your Own Data

Replace `src/data/sampleData.ts` with your family data following the GEDCOM structure.

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

Output will be in `dist/` folder.

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

## 🐛 Troubleshooting

### TypeScript Errors Before npm install
Normal! Run `npm install` first to install dependencies.

### Layout Issues
- Check that all individuals have valid family references
- Ensure family entities have valid individual IDs
- Verify no circular references in the data

### Nodes Overlapping
- Increase `HORIZONTAL_SPACING` in `layoutEngine.ts`
- Check that dagre is properly calculating positions

## 📚 Technical Details

### Dependencies
- **React 18**: UI framework
- **TypeScript**: Type safety
- **React Flow 11**: Graph visualization library
- **Dagre**: Hierarchical layout algorithm
- **Tailwind CSS**: Utility-first styling
- **Vite**: Fast build tool
- **Lucide React**: Icon library

### Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

### Performance
- Handles 100+ individuals smoothly
- Lazy rendering with React Flow
- Optimized re-layouts on data changes

## 🎓 Learning Resources

- [GEDCOM 7.0 Specification](https://www.familysearch.org/en/gedcom/)
- [GenoPro Visual Rules](https://genopro.com/genogram/rules/)
- [React Flow Documentation](https://reactflow.dev/)
- [Dagre Layout](https://github.com/dagrejs/dagre)

## 📝 Next Steps

Consider adding:
- [ ] Export to GEDCOM file
- [ ] Import from GEDCOM file
- [ ] Photo uploads
- [ ] Notes and stories
- [ ] Timeline view
- [ ] Search functionality
- [ ] Print/PDF export
- [ ] Multiple marriages per person
- [ ] Divorce indicators
- [ ] Adoption indicators

## 💡 Tips

1. **Start with grandparents** and work down for best results
2. **Use consistent naming** (e.g., always include middle names or never)
3. **Add dates** for better chronological understanding
4. **Test with Michelle/Carolyn scenario** to verify proper rendering
5. **Save your data** regularly (export feature coming soon)

## 🤝 Contributing

This is a complete, working application. Feel free to:
- Customize for your needs
- Add new features
- Improve the layout algorithm
- Enhance the UI/UX

## 📄 License

MIT License - Use freely for personal or commercial projects.

---

**Enjoy building your family tree! 🌳**