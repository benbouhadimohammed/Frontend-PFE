const pool = require('../config/db');

const getFavoris = async (id_user) => {
  const result = await pool.query(
    `SELECT f.id_favori, f.date_ajout, a.*
     FROM favoris f
     JOIN annonces a ON a.id_annonce = f.id_annonce
     WHERE f.id_user = $1
     ORDER BY f.date_ajout DESC`,
    [id_user]
  );
  return result.rows;
};

const addFavori = async (id_user, id_annonce) => {
  const result = await pool.query(
    `INSERT INTO favoris (id_user, id_annonce) VALUES ($1, $2) RETURNING *`,
    [id_user, id_annonce]
  );
  return result.rows[0];
};

const removeFavori = async (id_favori, id_user) => {
  const result = await pool.query(
    `DELETE FROM favoris WHERE id_favori=$1 AND id_user=$2 RETURNING *`,
    [id_favori, id_user]
  );
  return result.rows[0] ?? null;
};

module.exports = { getFavoris, addFavori, removeFavori };
