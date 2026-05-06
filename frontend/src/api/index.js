import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

export const foldersApi = {
  getAll: () => api.get('/folders/'),
  create: (data) => api.post('/folders/', data),
  update: (id, data) => api.patch(`/folders/${id}`, data),
  delete: (id) => api.delete(`/folders/${id}`),
};

export const cellsApi = {
  getByFolder: (folderId) => api.get(`/cells/folder/${folderId}`),
  create: (data) => api.post('/cells/', data),
  update: (id, data) => api.patch(`/cells/${id}`, data),
  reorder: (items) => api.patch('/cells/reorder/bulk', { items }),
  delete: (id) => api.delete(`/cells/${id}`),
};

export const searchApi = {
  search: (query) => api.get(`/search/?q=${query}`),
};
