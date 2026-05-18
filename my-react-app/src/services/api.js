import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
   console.log("TOKEN:", token);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si le serveur répond 403 et que le message contient 'bloqué' ou 'suspendu'
    if (
      error.response?.status === 403 && 
      (error.response?.data?.message?.includes('bloqué') || error.response?.data?.message?.includes('suspendu'))
    ) {
      // Nettoyage propre du LocalStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // ✅ Redirection immédiate vers le login avec le paramètre d'URL
      window.location.href = '/login?blocked=true';
    }
    
    return Promise.reject(error);
  }
);




export const getAnnonces = (params) => api.get('/annonces/listerAnnonces',{params});
export const getAnnonce = (id) => api.get(`/annonces/${id}`);
export const createAnnonce = (data) => api.post('/annonces/addAnnonce', data);
export const register = (nom, email, password, type_user) =>
  api.post('/auth/register', { nom, email, password, type_user });
export const getSujets = (ouvertsUniquement = false) =>
  api.get('/forum', { params: { ouverts: ouvertsUniquement } });
export const rechercherSujets = (motCle) =>
  api.get('/forum/recherche', { params: { q: motCle } });

export const getSujet = (id) => api.get(`/forum/${id}`);

export const creerSujet = (titre, contenu) =>
  api.post('/forum', { titre, contenu });

export const fermerSujet = (id) => api.patch(`/forum/${id}/fermer`);

export const supprimerSujet = (id) => api.delete(`/forum/${id}`);

export const ajouterCommentaire = (sujetId, contenu) =>
  api.post(`/forum/${sujetId}/commentaires`, { contenu });

export const supprimerCommentaire = (sujetId, commentaireId) =>
  api.delete(`/forum/${sujetId}/commentaires/${commentaireId}`);
export const getPhotoUrl = (photo) => {
  if (!photo) return 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80'
  return `http://localhost:3000/uploads/${photo}`
}

//-----messagerie---
export const getOrCreateConversation = (id_prestataire, id_annonce) =>
  api.post('/messages/conversations', { id_prestataire, id_annonce })

export const getMyConversations = () =>
  api.get('/messages/conversations')

export const getMessages = (id) =>
  api.get(`/messages/conversations/${id}/messages`)

export const sendMessage = (id, contenu) =>
  api.post(`/messages/conversations/${id}/messages`, { contenu })

// ── Profil utilisateur ────────────────────────────────────
export const getProfile = () => api.get('/users/profile');

export const updateProfile = (data) => api.put('/users/profile', data);

export const uploadPhoto = (formData) =>
  api.post('/users/profile/upload-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const changePassword = (data) => api.put('/users/profile/password', data);

export const getMesAnnonces = () => api.get('/users/profile/annonces');
export const supprimerMonAnnonce = (id) => api.delete(`/annonces/removeAnnonce/${id}`);

export const getMesPosts = () => api.get('/users/profile/posts');
export const supprimerMonPost = (id) => api.delete(`/users/profile/posts${id}`);

export const getMesFavoris = () => api.get('/users/profile/favoris');
export const supprimerFavori = (id) => api.delete(`/users/profile/favoris/${id}`);


export const deleteAccount = () => api.delete('/users/profile');


export default api;