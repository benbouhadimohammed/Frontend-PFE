import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ──────────────────────────────────────────────────────
export const register = (nom, email, password, type_user) =>
  api.post('/auth/register', { nom, email, password, type_user });

export const login = (email, password) =>
  api.post('/auth/login', { email, password });

// ── Helpers ───────────────────────────────────────────────────
export const getPhotoUrl = (photo) =>
  photo ? `/uploads/${photo}` : null;

// ── Annonces ──────────────────────────────────────────────────
export const getAnnonces = (params) =>
  api.get('/annonces/listerAnnonces', { params });

export const addAnnonce    = (data) => api.post('/annonces/addAnnonce', data);
export const createAnnonce = (data) => api.post('/annonces/addAnnonce', data);
export const getAnnonce    = (id)   => api.get(`/annonces/voirAnnonce/${id}`);

// ── Forum ─────────────────────────────────────────────────────
export const getSujets = (ouvertsUniquement = false) =>
  api.get('/forum', { params: ouvertsUniquement ? { ouverts: 'true' } : {} });

export const rechercherSujets = (q) =>
  api.get('/forum/recherche', { params: { q } });

export const getSujet = (id) => api.get(`/forum/${id}`);

export const creerSujet = (titre, contenu) =>
  api.post('/forum', { titre, contenu });

export const fermerSujet = (id) => api.patch(`/forum/${id}/fermer`);

export const supprimerSujet = (id) => api.delete(`/forum/${id}`);

export const ajouterCommentaire = (sujetId, contenu) =>
  api.post(`/forum/${sujetId}/commentaires`, { contenu });

export const supprimerCommentaire = (sujetId, commentaireId) =>
  api.delete(`/forum/${sujetId}/commentaires/${commentaireId}`);

// ── Profil utilisateur ────────────────────────────────────
export const getProfile = () => api.get('/users/profile');

export const updateProfile = (data) => api.put('/users/profile', data);

export const uploadPhoto = (formData) =>
  api.post('/users/profile/upload-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const changePassword = (data) => api.put('/users/profile/password', data);

export const getMesAnnonces = () => api.get('/users/profile/annonces');
export const supprimerMonAnnonce = (id) => api.delete(`/users/profile/annonces/${id}`);

export const getMesPosts = () => api.get('/users/profile/posts');
export const supprimerMonPost = (id) => api.delete(`/users/profile/posts/${id}`);

export const getMesFavoris = () => api.get('/users/profile/favoris');
export const supprimerFavori = (id) => api.delete(`/users/profile/favoris/${id}`);

export const getMesNotifications = () => api.get('/users/profile/notifications');
export const marquerNotificationsLues = () => api.put('/users/profile/notifications/read');

export const deleteAccount = () => api.delete('/users/profile');

export default api;
