// ============================================================
//  client/src/utils/api.js
//  Axios wrapper for all API calls
// ============================================================

import axios from "axios";

const API = process.env.REACT_APP_SERVER_URL || "http://localhost:5000";

const api = axios.create({ baseURL: `${API}/api` });

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Documents ─────────────────────────────────────────────
export const getDocuments     = ()         => api.get("/documents");
export const getDocument      = (id)       => api.get(`/documents/${id}`);
export const createDocument   = (data)     => api.post("/documents", data);
export const updateDocument   = (id, data) => api.put(`/documents/${id}`, data);
export const deleteDocument   = (id)       => api.delete(`/documents/${id}`);
export const addCollaborator  = (id, data) => api.post(`/documents/${id}/collaborators`, data);
export const removeCollaborator = (id, userId) => api.delete(`/documents/${id}/collaborators/${userId}`);

export default api;
