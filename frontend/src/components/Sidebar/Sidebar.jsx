import React, { useState } from 'react';
import { useFolderStore } from '../../store/useFolderStore';
import { Folder, Plus, Trash2, Edit2, Check, X } from 'lucide-react';

const Sidebar = () => {
  const { folders, activeFolderId, setActiveFolder, createFolder, deleteFolder, updateFolder } = useFolderStore();
  const [isCreating, setIsCreating] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const handleCreate = async () => {
    if (newFolderName.trim()) {
      await createFolder({ name: newFolderName, icon: 'folder', color: '#7C3AED' });
      setNewFolderName('');
      setIsCreating(false);
    }
  };

  const handleSaveEdit = async (id) => {
    if (editName.trim()) {
      await updateFolder(id, { name: editName });
      setEditingId(null);
    }
  };

  return (
    <div className="w-64 bg-surface h-screen border-r border-white/5 flex flex-col shrink-0">
      <div className="p-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center">
            <span className="text-primary font-bold text-xs">CV</span>
          </div>
          <h1 className="font-semibold text-lg tracking-tight">CmdVault</h1>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition-colors"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-hide">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">Folders</div>
        
        {isCreating && (
          <div className="flex items-center gap-2 px-2 py-1.5 bg-white/5 rounded-md mb-1">
            <Folder size={16} className="text-gray-400" />
            <input
              autoFocus
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              className="bg-transparent border-none outline-none text-sm w-full text-white placeholder-gray-500"
              placeholder="Folder name..."
            />
            <button onClick={() => setIsCreating(false)} className="text-gray-500 hover:text-white">
               <X size={14} />
            </button>
          </div>
        )}

        {folders.map(folder => (
          <div 
            key={folder._id}
            className={`group flex items-center justify-between px-2 py-2 rounded-md cursor-pointer transition-colors ${
              activeFolderId === folder._id ? 'bg-primary/20 text-white' : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'
            }`}
            onClick={() => setActiveFolder(folder._id)}
          >
            {editingId === folder._id ? (
              <div className="flex items-center gap-2 w-full pr-2">
                <Folder size={16} style={{ color: folder.color }}/>
                <input
                  autoFocus
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(folder._id)}
                  onBlur={() => handleSaveEdit(folder._id)}
                  className="bg-transparent border-none outline-none text-sm w-full text-white"
                />
              </div>
            ) : (
               <div className="flex items-center gap-2 overflow-hidden">
                 <Folder size={16} style={{ color: activeFolderId === folder._id ? folder.color : undefined }} className="shrink-0" />
                 <span className="text-sm truncate">{folder.name}</span>
               </div>
            )}
            
            {!editingId && (
              <div className="hidden group-hover:flex items-center gap-1">
                <button 
                  onClick={(e) => { e.stopPropagation(); setEditName(folder.name); setEditingId(folder._id); }}
                  className="p-1 hover:bg-white/10 rounded text-gray-500 hover:text-gray-300 transition-colors"
                >
                  <Edit2 size={12} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteFolder(folder._id); }}
                  className="p-1 hover:bg-red-500/20 hover:text-red-400 rounded text-gray-500 transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
