import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import EditorPanel from './components/Editor/EditorPanel';
import CommandPalette from './components/CommandPalette/CommandPalette';
import { useFolderStore } from './store/useFolderStore';

function App() {
  const { fetchFolders, isLoading } = useFolderStore();
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex w-full h-screen bg-background text-gray-200 overflow-hidden">
      <Sidebar />
      <EditorPanel />
      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
      
      {/* Global help hint */}
      <div className="fixed bottom-4 right-4 bg-white/5 border border-white/10 px-3 py-2 rounded-lg text-xs text-gray-500 backdrop-blur pointer-events-none fade-in">
        Press <span className="text-gray-300 font-mono bg-white/10 px-1.5 py-0.5 rounded">Ctrl + K</span> to search
      </div>
    </div>
  );
}

export default App;
