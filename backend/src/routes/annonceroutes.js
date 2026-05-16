const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const {
  addAnnonce,
  listerAnnonces,
  voirAnnonce,
  editAnnonce,
  removeAnnonce,
} = require("../controllers/annoncecontroller");
const { authMiddleware } = require("../middleware/authmiddleware");

const uploadsDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const annonceUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `annonce-${Date.now()}${ext}`);
    },
  }),
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Seules les images sont acceptées"), false);
  },
  limits: { fileSize: 10 * 1024 * 1024 },
});

const uploadPhoto = (req, res, next) => {
  annonceUpload.single("photo")(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
};

// Routes publiques (sans token)
router.get("/listerAnnonces", listerAnnonces);
router.get("/voirAnnonce/:id", voirAnnonce);

// Routes protégées (token requis)
router.post("/addAnnonce", authMiddleware, uploadPhoto, addAnnonce);
router.put("/editAnnonce/:id", authMiddleware, editAnnonce);
router.delete("/removeAnnonce/:id", authMiddleware, removeAnnonce);

module.exports = router;