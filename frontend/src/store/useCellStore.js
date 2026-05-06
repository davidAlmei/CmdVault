import { create } from 'zustand';
import { cellsApi } from '../api';

export const useCellStore = create((set, get) => ({
  cells: [],
  isLoading: false,
  
  fetchCells: async (folderId) => {
    if (!folderId) {
      set({ cells: [] });
      return;
    }
    set({ isLoading: true });
    try {
      const response = await cellsApi.getByFolder(folderId);
      set({ cells: response.data, isLoading: false });
    } catch (error) {
      console.error(error);
      set({ isLoading: false });
    }
  },

  createCell: async (data) => {
    try {
      const response = await cellsApi.create(data);
      set((state) => ({ cells: [...state.cells, response.data] }));
      return response.data;
    } catch (error) {
      console.error(error);
    }
  },

  updateCell: async (id, data) => {
    try {
      // Optimistic update
      set((state) => ({
        cells: state.cells.map(c => c._id === id ? { ...c, ...data } : c)
      }));
      const response = await cellsApi.update(id, data);
      set((state) => ({
        cells: state.cells.map(c => c._id === id ? response.data : c)
      }));
    } catch (error) {
      console.error(error);
    }
  },
  
  reorderCellsLocally: (newCells) => {
      set({ cells: newCells });
  },

  saveReorder: async (items) => {
     try {
         await cellsApi.reorder(items);
     } catch (e) {
         console.error(e);
     }
  },

  deleteCell: async (id) => {
    try {
      // Optimistically remove cell and children
      set((state) => ({
        cells: state.cells.filter(c => c._id !== id && c.parent_id !== id) 
      }));
      await cellsApi.delete(id);
    } catch (error) {
      console.error(error);
    }
  }
}));
