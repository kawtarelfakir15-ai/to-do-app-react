const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const verifyToken = require('../middleware/verifyToken');
const Todo = require('../models/Todo');
const User = require('../models/User');

const router = express.Router();

// S'assurer que le dossier uploads existe
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuration Multer (PDF page 21-22)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const fileTypes = /jpeg|jpg|png|webp|gif/;
    const extname = fileTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = fileTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Seules les images (jpeg, jpg, png, webp, gif) sont autorisées.'));
  }
});

// ==================== ROUTES TODOS ====================

// GET tous les todos de l'utilisateur
router.get('/', verifyToken, async (req, res) => {
  try {
    const todos = await Todo.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(todos);
  } catch (error) {
    console.error('Erreur get todos:', error);
    res.status(500).json({ message: "Erreur lors de la récupération des tâches." });
  }
});

// POST créer un todo
router.post('/', verifyToken, async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Le titre est requis." });
    }
    const newTodo = new Todo({ title: title.trim(), userId: req.user.id });
    await newTodo.save();
    res.status(201).json(newTodo);
  } catch (error) {
    console.error('Erreur create todo:', error);
    res.status(500).json({ message: "Erreur lors de la création de la tâche." });
  }
});

// PUT modifier un todo (toggle completed)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { completed } = req.body;
    const updatedTodo = await Todo.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { completed },
      { new: true }
    );
    if (!updatedTodo) {
      return res.status(404).json({ message: "Tâche non trouvée." });
    }
    res.json(updatedTodo);
  } catch (error) {
    console.error('Erreur update todo:', error);
    res.status(500).json({ message: "Erreur lors de la mise à jour." });
  }
});

// DELETE supprimer un todo
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const deleted = await Todo.findOneAndDelete({ 
      _id: req.params.id, 
      userId: req.user.id 
    });
    if (!deleted) {
      return res.status(404).json({ message: "Tâche non trouvée." });
    }
    res.json({ message: "Tâche supprimée avec succès." });
  } catch (error) {
    console.error('Erreur delete todo:', error);
    res.status(500).json({ message: "Erreur lors de la suppression." });
  }
});

// ==================== ROUTE UPLOAD AVATAR ====================

// Upload d'avatar (PDF page 23)
router.post('/upload-avatar', verifyToken, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Aucun fichier envoyé." });
    }
    const avatarUrl = `/uploads/${req.file.filename}`;
    await User.findByIdAndUpdate(req.user.id, { avatar: avatarUrl });
    res.json({ 
      message: "Avatar mis à jour avec succès.", 
      avatar: avatarUrl 
    });
  } catch (error) {
    console.error('Erreur upload avatar:', error);
    res.status(500).json({ message: "Erreur lors de l'upload de l'avatar." });
  }
});

module.exports = router;