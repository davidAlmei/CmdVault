import React, { useState, useEffect, useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useCellStore } from '../../store/useCellStore';
import { ChevronRight, GripVertical, Plus, Trash2, Copy, Check, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CellItem = ({ cell, allCells, depth = 0 }) => {
  const { updateCell, createCell, deleteCell, reorderCellsLocally, saveReorder } = useCellStore();
  const [isExpanded, setIsExpanded] = useState(true);
  const [title, setTitle] = useState(cell.title || '');
  const [content, setContent] = useState(cell.content || '');
  const [copied, setCopied] = useState(false);
  
  const contentRef = useRef(null);
  
  const subCells = allCells
    .filter(c => c.parent_id === cell._id)
    .sort((a, b) => a.order - b.order);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: cell._id, data: { depth } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  useEffect(() => {
    setTitle(cell.title || '');
    setContent(cell.content || '');
  }, [cell.title, cell.content]);

  // Debounced save could be used here, but for simplicity we save on blur
  const handleSave = () => {
    if (title !== cell.title || content !== cell.content) {
      updateCell(cell._id, { title, content });
    }
  };

  const handleKeyDown = async (e) => {
    if (e.key === 'Enter' && !e.shiftKey && depth === 0) {
      e.preventDefault();
      // Add sub cell
      if (!isExpanded) setIsExpanded(true);
      await createCell({
        folder_id: cell.folder_id,
        parent_id: cell._id,
        type: 'sub',
        title: '',
        content: '',
        order: subCells.length
      });
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`group relative flex flex-col rounded-xl border border-white/5 bg-surfaceHighlight/50 mb-3`}
    >
      <div className="flex items-start p-3 gap-2">
        <div 
          {...attributes} 
          {...listeners} 
          className="mt-1 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded"
        >
          <GripVertical size={16} className="text-gray-500" />
        </div>
        
        {depth === 0 && (
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-1 p-1 hover:bg-white/10 rounded text-gray-400"
          >
            <motion.div animate={{ rotate: isExpanded ? 90 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronRight size={16} />
            </motion.div>
          </button>
        )}

        <div className="flex-1 flex flex-col gap-1 min-w-0">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            placeholder={depth === 0 ? "Main Concept (e.g. Git Push)" : "Description..."}
            className={`bg-transparent outline-none border-none w-full placeholder-gray-600 ${
              depth === 0 ? 'text-lg font-semibold text-white' : 'text-sm text-gray-300'
            }`}
          />
          {depth > 0 && (
             <div className="relative mt-1 group/code">
               <textarea
                 ref={contentRef}
                 value={content}
                 onChange={(e) => {
                     setContent(e.target.value);
                     e.target.style.height = 'inherit';
                     e.target.style.height = `${e.target.scrollHeight}px`;
                 }}
                 onBlur={handleSave}
                 placeholder="Command..."
                 className="w-full bg-black/40 text-secondary font-mono text-sm p-3 rounded-md outline-none resize-none overflow-hidden"
                 style={{ minHeight: '44px' }}
               />
               {content && (
                  <button 
                    onClick={handleCopy}
                    className="absolute top-2 right-2 p-1.5 rounded bg-white/10 opacity-0 group-hover/code:opacity-100 hover:bg-white/20 transition-all text-gray-300"
                  >
                    {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                  </button>
               )}
             </div>
          )}
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => updateCell(cell._id, { is_starred: !cell.is_starred })}
            className="p-1.5 hover:bg-white/10 rounded transition-colors"
          >
            <Star size={16} className={cell.is_starred ? 'fill-yellow-500 text-yellow-500' : 'text-gray-500'} />
          </button>
          {depth === 0 && (
              <button 
              onClick={async () => {
                  if (!isExpanded) setIsExpanded(true);
                  await createCell({
                    folder_id: cell.folder_id,
                    parent_id: cell._id,
                    type: 'sub',
                    title: '',
                    content: '',
                    order: subCells.length
                  });
              }}
              className="p-1.5 hover:bg-white/10 rounded text-gray-500 hover:text-gray-300 transition-colors"
            >
              <Plus size={16} />
            </button>
          )}
          <button 
            onClick={() => deleteCell(cell._id)}
            className="p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded text-gray-500 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && subCells.length > 0 && depth === 0 && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="pl-12 pr-4 pb-4 space-y-2 overflow-hidden"
          >
             {/* 
                 For simplicity in this snippet, we don't nest a SortableContext here, 
                 but in a full build you could add nested DND. 
             */}
             {subCells.map(subCell => (
                 <CellItem key={subCell._id} cell={subCell} allCells={allCells} depth={depth + 1} />
             ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CellItem;
