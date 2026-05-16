'use strict';

const express       = require('express');
const router        = express.Router();
const { authMiddleware } = require('../middleware/authmiddleware');
const {
  creerSujet,
  listerSujets,
  rechercherSujets,
  obtenirSujet,
  fermerSujet,
  supprimerSujet,
  ajouterCommentaire,
  supprimerCommentaire,
} = require('../controllers/forumController');

// ── Routes publiques (pas de token requis) ─────────────────────
router.get('/',          listerSujets);
router.get('/recherche', rechercherSujets);
router.get('/:id',       obtenirSujet);

// ── Routes protégées (token requis) ───────────────────────────
router.post('/',                                          authMiddleware, creerSujet);
router.patch('/:id/fermer',                               authMiddleware, fermerSujet);
router.delete('/:id',                                     authMiddleware, supprimerSujet);
router.post('/:id/commentaires',                          authMiddleware, ajouterCommentaire);
router.delete('/:sujetId/commentaires/:commentaireId',    authMiddleware, supprimerCommentaire);

module.exports = router;
