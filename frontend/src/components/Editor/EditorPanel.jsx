import React, { useEffect, useState, useRef } from 'react';
import { useFolderStore } from '../../store/useFolderStore';
import { useCellStore } from '../../store/useCellStore';
import { Plus, GripVertical } from 'lucide-react';
import CellItem from './CellItem';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

const EditorPanel = () => {
  const { activeFolderId, folders } = useFolderStore();
  const { cells, fetchCells, createCell, reorderCellsLocally, saveReorder } = useCellStore();
  
  useEffect(() => {
    if (activeFolderId) {
      fetchCells(activeFolderId);
    }
  }, [activeFolderId, fetchCells]);

  const activeFolder = folders.find(f => f._id === activeFolderId);

  const mainCells = cells.filter(c => !c.parent_id).sort((a,b) => a.order - b.order);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (active.id !== over.id) {
      const oldIndex = mainCells.findIndex((cell) => cell._id === active.id);
      const newIndex = mainCells.findIndex((cell) => cell._id === over.id);
      
      const newMainCells = arrayMove(mainCells, oldIndex, newIndex);
      
      // Compute full new array
      let updatedCells = [...cells];
      const itemsToUpdate = [];
      
      newMainCells.forEach((cell, index) => {
          const cellIndex = updatedCells.findIndex(c => c._id === cell._id);
          updatedCells[cellIndex].order = index;
          itemsToUpdate.push({ id: cell._id, order: index, parent_id: null });
      });
      
      reorderCellsLocally(updatedCells);
      saveReorder(itemsToUpdate);
    }
  };

  const handleAddMainCell = async () => {
    if (!activeFolderId) return;
    await createCell({
      folder_id: activeFolderId,
      type: 'main',
      title: '',
      content: '',
      order: mainCells.length
    });
  };

  if (!activeFolderId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
          <Plus size={24} className="text-gray-600" />
        </div>
        <p>Select or create a folder to get started</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-background">
      <header className="h-14 border-b border-white/5 px-8 flex items-center gap-3 shrink-0">
         <div className="w-3 h-3 rounded-full" style={{ backgroundColor: activeFolder?.color || '#7C3AED' }} />
         <h2 className="font-medium text-lg">{activeFolder?.name}</h2>
      </header>
      
      <main className="flex-1 overflow-y-auto px-8 py-6 scrollbar-hide">
        <div className="max-w-4xl mx-auto space-y-4">
          
          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis]}
          >
            <SortableContext 
              items={mainCells.map(c => c._id)}
              strategy={verticalListSortingStrategy}
            >
              {mainCells.map(cell => (
                <CellItem key={cell._id} cell={cell} allCells={cells} depth={0} />
              ))}
            </SortableContext>
          </DndContext>

          <button 
            onClick={handleAddMainCell}
            className="w-full py-3 rounded-lg border border-dashed border-white/10 text-gray-500 hover:text-gray-300 hover:border-white/20 hover:bg-white/5 transition-all flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            <span>Add Cell</span>
          </button>

        </div>
      </main>
    </div>
  );
};

export default EditorPanel;
