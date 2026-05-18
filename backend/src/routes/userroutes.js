const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authmiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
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
} = require('../controllers/usercontroller');

router.get('/profile',                    authMiddleware, getProfile);
router.put('/profile',                    authMiddleware, updateProfile);
router.post('/profile/upload-photo',      authMiddleware, upload.single('photo'), uploadPhoto);
router.put('/profile/password',           authMiddleware, changePassword);

router.get('/profile/annonces',           authMiddleware, getMesAnnonces);
router.delete('/profile/annonces/:id',    authMiddleware, supprimerMonAnnonce);

router.get('/profile/posts',              authMiddleware, getMesPosts);
router.delete('/profile/posts/:id',       authMiddleware, supprimerMonPost);

router.get('/profile/favoris',            authMiddleware, getMesFavoris);
router.post('/profile/favoris',           authMiddleware, ajouterFavori);
router.delete('/profile/favoris/:id',     authMiddleware, supprimerFavori);

router.get('/profile/notifications',      authMiddleware, getMesNotifications);
router.put('/profile/notifications/read', authMiddleware, marquerNotificationsLues);

router.delete('/profile',                 authMiddleware, deleteAccount);

module.exports = router;
