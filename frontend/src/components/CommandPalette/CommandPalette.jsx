import React, { useState, useEffect, useRef } from 'react';
import { Search, Folder, Terminal, Command } from 'lucide-react';
import { searchApi } from '../../api';
import { useFolderStore } from '../../store/useFolderStore';
import { motion, AnimatePresence } from 'framer-motion';

const CommandPalette = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const { setActiveFolder } = useFolderStore();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const fetchResults = async () => {
      if (query.trim().length > 1) {
        try {
          const res = await searchApi.search(query);
          setResults(res.data);
          setSelectedIndex(0);
        } catch (e) {
          console.error(e);
        }
      } else {
        setResults([]);
      }
    };
    const timeoutId = setTimeout(fetchResults, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const handleSelect = (item) => {
    // Navigate to the folder containing the result
    if (item.folder_id) {
       setActiveFolder(item.folder_id);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose} 
          className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.15 }}
          className="relative w-full max-w-2xl bg-surface/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[60vh]"
        >
          <div className="flex items-center px-4 py-4 border-b border-white/10 text-gray-300">
            <Search size={20} className="text-gray-500 mr-3 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search commands, cells, or folders..."
              className="flex-1 bg-transparent border-none outline-none text-lg text-white placeholder-gray-500 font-sans"
            />
            <div className="flex gap-1 ml-4 shrink-0">
               <span className="px-1.5 py-0.5 rounded bg-white/10 text-xs font-mono text-gray-400">ESC</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto w-full scrollbar-hide py-2">
            {results.length === 0 && query.trim().length > 1 && (
              <div className="p-8 text-center text-gray-500">No results found for "{query}"</div>
            )}
            
            {results.length === 0 && query.trim().length <= 1 && (
              <div className="p-8 text-center text-gray-600 flex flex-col items-center gap-3">
                 <Command size={32} className="opacity-50" />
                 <span>Type to start searching globally</span>
              </div>
            )}

            {results.map((result, idx) => (
              <div
                key={result.id + idx}
                onClick={() => handleSelect(result)}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`px-4 py-3 cursor-pointer flex items-start gap-4 transition-colors ${
                  idx === selectedIndex ? 'bg-primary/20 border-l-2 border-primary' : 'border-l-2 border-transparent hover:bg-white/5'
                }`}
              >
                <div className="mt-1">
                   {result.type === 'folder' ? <Folder size={18} className="text-gray-400" /> : <Terminal size={18} className="text-secondary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`text-white font-medium truncate ${idx === selectedIndex ? 'text-primary' : ''}`}>
                    {result.title || 'Untitled'}
                  </div>
                  {result.content && (
                    <div className="text-sm font-mono text-gray-400 truncate mt-1">
                      {result.content}
                    </div>
                  )}
                </div>
                <div className="text-xs text-gray-600 uppercase tracking-wider font-semibold pt-1 shrink-0">
                  {result.type}
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-3 border-t border-white/5 bg-black/20 flex justify-between items-center text-xs text-gray-500">
             <div className="flex gap-4">
                <span className="flex items-center gap-1"><span className="bg-white/10 px-1 rounded">↑</span><span className="bg-white/10 px-1 rounded">↓</span> to navigate</span>
                <span className="flex items-center gap-1"><span className="bg-white/10 px-1 rounded">↵</span> to select</span>
             </div>
             <div>Global Search</div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CommandPalette;
