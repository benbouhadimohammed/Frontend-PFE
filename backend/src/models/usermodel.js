const pool = require('../config/db');
const bcrypt = require("bcrypt");

const findUserByEmail = async (email) => {
  const result = await pool.query(
    "SELECT * FROM users WHERE email=$1",
    [email]
  );
  return result.rows[0];
};
const createUser = async (nom, email, hashedPassword) => {
  try {
    

    const result = await pool.query(
      "INSERT INTO users (nom, email, mot_de_passe) VALUES ($1, $2, $3) returning *",
      [nom, email, hashedPassword]
    );
    return result.rows[0];
  
    
  } catch (error) {
    console.error("❌ Error:", error);
  }
};
const getUserById = async (id) => {
  const result = await pool.query(
    `SELECT id_user, nom, email, mot_de_passe, role, type_user,
            telephone, bio, photo_profil, date_inscription
     FROM users WHERE id_user = $1`,
    [id]
  );
  return result.rows[0];
};

const updateUser = async (id, nom, email, telephone, bio) => {
  const result = await pool.query(
    `UPDATE users SET nom=$1, email=$2, telephone=$3, bio=$4
     WHERE id_user=$5
     RETURNING id_user, nom, email, role, type_user, telephone, bio, photo_profil`,
    [nom, email, telephone || null, bio || null, id]
  );
  return result.rows[0];
};

const updatePhoto = async (id, photo_profil) => {
  const result = await pool.query(
    `UPDATE users SET photo_profil=$1 WHERE id_user=$2
     RETURNING id_user, nom, email, photo_profil`,
    [photo_profil, id]
  );
  return result.rows[0];
};

const updatePassword = async (id, hashedPassword) => {
  await pool.query('UPDATE users SET mot_de_passe = $1 WHERE id_user = $2', [hashedPassword, id]);
};

const deleteUser = async (id) => {
  await pool.query('DELETE FROM users WHERE id_user = $1', [id]);
};

module.exports = { findUserByEmail, createUser, getUserById, updateUser, updatePhoto, updatePassword, deleteUser };

