const pool = require('../config/db')

const getStats = async (req, res) => {
  try {
    const [users, annonces, posts] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM users'),
      pool.query('SELECT COUNT(*) FROM annonces'),
      pool.query('SELECT COUNT(*) FROM forum_post'),
    ])

    let favCount = 0
    try {
      const fav = await pool.query('SELECT COUNT(*) FROM favoris')
      favCount = parseInt(fav.rows[0].count)
    } catch (_) {}

    let byType = []
    try {
      const bt = await pool.query(
        `SELECT type_travail, COUNT(*)::int AS count FROM annonces WHERE type_travail IS NOT NULL GROUP BY type_travail ORDER BY count DESC LIMIT 8`
      )
      byType = bt.rows
    } catch (_) {}

    res.json({
      users:    parseInt(users.rows[0].count),
      annonces: parseInt(annonces.rows[0].count),
      posts:    parseInt(posts.rows[0].count),
      favoris:  favCount,
      byType,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}


const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM users'
    )
    res.json(result.rows)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params
    await pool.query('DELETE FROM users WHERE id_user = $1', [id])
    res.json({ message: 'User deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}


const getAllAnnonces = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.*, u.nom AS auteur_nom, u.email AS auteur_email
      FROM annonces a
      LEFT JOIN users u ON a.id_user = u.id_user
      ORDER BY a.date_publication DESC
    `)
    res.json(result.rows)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const deleteAnnonce = async (req, res) => {
  try {
    const { id } = req.params
    await pool.query('DELETE FROM annonces WHERE id_annonce = $1', [id])
    res.json({ message: 'Annonce deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}


const getAllPosts = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, u.nom AS auteur_nom
      FROM forum_post p
      LEFT JOIN users u ON p.id_user = u.id_user
      ORDER BY p.date_creation DESC
    `)
    res.json(result.rows)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const deletePost = async (req, res) => {
  try {
    const { id } = req.params
    await pool.query('DELETE FROM forum_post WHERE id_forum = $1', [id])
    res.json({ message: 'Post deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = {
  getStats,
  getAllUsers,
  deleteUser,
  getAllAnnonces,
  deleteAnnonce,
  getAllPosts,
  deletePost,
}