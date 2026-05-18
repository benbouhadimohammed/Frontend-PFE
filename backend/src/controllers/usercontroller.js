const bcrypt = require('bcrypt');
const path = require('path');
const fs = require('fs');
const {
  getUserById,
  updateUser,
  updatePhoto,
  updatePassword,
  deleteUser,
  findUserByEmail,
} = require('../models/usermodel');
const { getAnnoncesByUser, deleteAnnonce } = require('../models/annoncemodel');
const { getPostsByUserDb, deletePostByUserDb } = require('../models/forumModel');
const { getFavoris, addFavori, removeFavori } = require('../models/favorismodel');
const { getNotifications, markAllAsRead } = require('../models/notificationmodel');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

// GET /profile
const getProfile = async (req, res) => {
  try {
    const user = await getUserById(req.user.id_user);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
    const { mot_de_passe, ...profile } = user;
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /profile
const updateProfile = async (req, res) => {
  try {
    const { nom, email, telephone, bio } = req.body;
    if (!nom || !email) return res.status(400).json({ message: 'Nom et email requis' });
    if (nom.trim().length < 2) return res.status(400).json({ message: 'Nom trop court (minimum 2 caractères)' });
    if (!EMAIL_REGEX.test(email)) return res.status(400).json({ message: 'Format email invalide' });

    const existing = await findUserByEmail(email);
    if (existing && existing.id_user !== req.user.id_user) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' });
    }

    const bioValue = req.user.type_user === 'prestataire' ? (bio || null) : null;

    const user = await updateUser(req.user.id_user, nom.trim(), email, telephone || null, bioValue);
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /profile/upload-photo
const uploadPhoto = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Aucune image fournie' });

    const user = await getUserById(req.user.id_user);
    if (user.photo_profil) {
      const oldPath = path.join(__dirname, '../../uploads', path.basename(user.photo_profil));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const photoUrl = `/uploads/${req.file.filename}`;
    const updated = await updatePhoto(req.user.id_user, photoUrl);
    res.json({ message: 'Photo mise à jour', photo_profil: updated.photo_profil });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /profile/password
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmPassword } = req.body;
    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'Tous les champs sont requis' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Les mots de passe ne correspondent pas' });
    }
    if (!PASSWORD_REGEX.test(newPassword)) {
      return res.status(400).json({
        message: 'Mot de passe invalide : 8 caractères minimum, une majuscule, une minuscule et un chiffre',
      });
    }

    const user = await getUserById(req.user.id_user);
    const isMatch = await bcrypt.compare(oldPassword, user.mot_de_passe);
    if (!isMatch) return res.status(400).json({ message: 'Ancien mot de passe incorrect' });

    await updatePassword(req.user.id_user, await bcrypt.hash(newPassword, 10));
    res.json({ message: 'Mot de passe mis à jour' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /profile/annonces
const getMesAnnonces = async (req, res) => {
  try {
    const annonces = await getAnnoncesByUser(req.user.id_user);
    res.json(annonces);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /profile/annonces/:id
const supprimerMonAnnonce = async (req, res) => {
  try {
    const annonce = await deleteAnnonce(req.params.id, req.user.id_user);
    if (!annonce) return res.status(404).json({ message: 'Annonce introuvable ou non autorisée' });
    res.json({ message: 'Annonce supprimée' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /profile/posts
const getMesPosts = async (req, res) => {
  try {
    const posts = await getPostsByUserDb(req.user.id_user);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /profile/posts/:id
const supprimerMonPost = async (req, res) => {
  try {
    const post = await deletePostByUserDb(parseInt(req.params.id), req.user.id_user);
    if (!post) return res.status(404).json({ message: 'Post introuvable ou non autorisé' });
    res.json({ message: 'Post supprimé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /profile/favoris
const getMesFavoris = async (req, res) => {
  try {
    const favoris = await getFavoris(req.user.id_user);
    res.json(favoris);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /profile/favoris
const ajouterFavori = async (req, res) => {
  try {
    const { id_annonce } = req.body;
    if (!id_annonce) return res.status(400).json({ message: 'id_annonce requis' });
    const favori = await addFavori(req.user.id_user, id_annonce);
    res.status(201).json(favori);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ message: 'Annonce déjà en favoris' });
    res.status(500).json({ message: err.message });
  }
};

// DELETE /profile/favoris/:id
const supprimerFavori = async (req, res) => {
  try {
    const favori = await removeFavori(req.params.id, req.user.id_user);
    if (!favori) return res.status(404).json({ message: 'Favori introuvable' });
    res.json({ message: 'Favori retiré' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /profile/notifications
const getMesNotifications = async (req, res) => {
  try {
    const notifications = await getNotifications(req.user.id_user);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /profile/notifications/read
const marquerNotificationsLues = async (req, res) => {
  try {
    await markAllAsRead(req.user.id_user);
    res.json({ message: 'Notifications marquées comme lues' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /profile
const deleteAccount = async (req, res) => {
  try {
    await deleteUser(req.user.id_user);
    res.json({ message: 'Compte supprimé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadPhoto,
  changePassword,
  getMesAnnonces,
  supprimerMonAnnonce,
  getMesPosts,
  supprimerMonPost,
  getMesFavoris,
  ajouterFavori,
  supprimerFavori,
  getMesNotifications,
  marquerNotificationsLues,
  deleteAccount,
};
