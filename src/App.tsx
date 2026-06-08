import { FamilyTree } from './components/FamilyTree';
import { sampleFamilyTree } from './data/sampleData';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <div className="w-full h-screen">
        <FamilyTree initialData={sampleFamilyTree} />
      </div>
    </ThemeProvider>
  );
}

export default App;

// Made with Bob
