import { create } from 'zustand';
import { foldersApi } from '../api';

export const useFolderStore = create((set, get) => ({
  folders: [],
  activeFolderId: null,
  isLoading: false,
  error: null,

  fetchFolders: async () => {
    set({ isLoading: true });
    try {
      const response = await foldersApi.getAll();
      set({ folders: response.data, isLoading: false });
      // Auto-select first folder if none active
      const state = get();
      if (!state.activeFolderId && response.data.length > 0) {
        set({ activeFolderId: response.data[0]._id });
      }
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  setActiveFolder: (id) => set({ activeFolderId: id }),

  createFolder: async (data) => {
    try {
      const response = await foldersApi.create(data);
      set((state) => ({ folders: [...state.folders, response.data] }));
      return response.data;
    } catch (error) {
      console.error(error);
    }
  },

  updateFolder: async (id, data) => {
    try {
      const response = await foldersApi.update(id, data);
      set((state) => ({
        folders: state.folders.map(f => f._id === id ? response.data : f)
      }));
    } catch (error) {
      console.error(error);
    }
  },

  deleteFolder: async (id) => {
    try {
      await foldersApi.delete(id);
      set((state) => {
        const newFolders = state.folders.filter(f => f._id !== id);
        return {
          folders: newFolders,
          activeFolderId: state.activeFolderId === id ? (newFolders[0]?._id || null) : state.activeFolderId
        };
      });
    } catch (error) {
      console.error(error);
    }
  }
}));
