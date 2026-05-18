const pool = require('../config/db');

// Ajouter une annonce
const createAnnonce = async (titre, description, type_travail, prix, wilaya, id_user, photo = null) => {
  const result = await pool.query(
    `INSERT INTO annonces (titre, description, type_travail, prix, wilaya, id_user, photo)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [titre, description, type_travail, prix, wilaya, id_user, photo]
  );
  return result.rows[0];
};

// Supprimer une annonce
const deleteAnnonce = async (id_annonce, id_user) => {
  const result = await pool.query(
    `DELETE FROM annonces WHERE id_annonce=$1 AND id_user=$2 RETURNING *`,
    [id_annonce, id_user]
  );
  return result.rows[0];
};

// Modifier une annonce
const updateAnnonce = async (
  id_annonce,
  titre,
  description,
  type_travail,
  prix,
  wilaya,
  id_user
) => {
  const result = await pool.query(
    `UPDATE annonces
     SET titre=$1, description=$2, type_travail=$3, prix=$4, wilaya=$5
     WHERE id_annonce=$6 AND id_user=$7
     RETURNING *`,
    [titre, description, type_travail, prix, wilaya, id_annonce, id_user]
  );
  return result.rows[0];
};

// Lister toutes les annonces (avec filtres optionnels)
const getAllAnnonces = async (filters = {}) => {
  const conditions = [];
  const params = [];
  let i = 1;

  if (filters.wilaya) {
    conditions.push(`wilaya = $${i++}`);
    params.push(filters.wilaya);
  }
  if (filters.type_travail) {
    conditions.push(`type_travail = $${i++}`);
    params.push(filters.type_travail);
  }
  if (filters.prix_max) {
    conditions.push(`prix <= $${i++}`);
    params.push(Number(filters.prix_max));
  }
  if (filters.search) {
    conditions.push(`(titre ILIKE $${i} OR description ILIKE $${i})`);
    params.push(`%${filters.search}%`);
    i++;
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await pool.query(
    `SELECT * FROM annonces ${where} ORDER BY date_publication DESC`,
    params
  );
  return result.rows;
};

// Voir une seule annonce (avec infos prestataire)
const getAnnonceById = async (id_annonce) => {
  const result = await pool.query(
    `SELECT a.*, u.nom, u.type_user, u.date_inscription
     FROM annonces a
     LEFT JOIN users u ON a.id_user = u.id_user
     WHERE a.id_annonce = $1`,
    [id_annonce]
  );
  return result.rows[0];
};

const getAnnoncesByUser = async (id_user) => {
  const result = await pool.query(
    'SELECT * FROM annonces WHERE id_user=$1 ORDER BY date_publication DESC',
    [id_user]
  );
  return result.rows;
};

module.exports = {
  createAnnonce,
  deleteAnnonce,
  updateAnnonce,
  getAllAnnonces,
  getAnnonceById,
  getAnnoncesByUser,
}; 