const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

// INSCRIPTION (PDF page 9)
router.post('/register', async (req, res) => {
  try {
    const { fullName, username, password } = req.body;

    if (!fullName || !username || !password) {
      return res.status(400).json({ 
        message: "Nom complet, utilisateur et mot de passe requis." 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        message: "Le mot de passe doit contenir au moins 6 caractères." 
      });
    }

    const existingUser = await User.findOne({ username: username.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "Nom d'utilisateur déjà pris." });
    }

    // Hachage avec bcryptjs (PDF page 5-6)
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ 
      fullName, 
      username: username.toLowerCase(), 
      password: hashedPassword 
    });
    await newUser.save();

    res.status(201).json({ message: "Utilisateur enregistré avec succès !" });
  } catch (error) {
    console.error('Erreur register:', error);
    res.status(500).json({ message: "Erreur serveur lors de l'inscription." });
  }
});

// CONNEXION (PDF page 10)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Identifiants requis." });
    }

    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Identifiants incorrects." });
    }

    // Vérification avec bcrypt.compare (PDF page 7)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Identifiants incorrects." });
    }

    // Génération du Bearer Token (PDF page 16)
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Erreur login:', error);
    res.status(500).json({ message: "Erreur serveur lors de la connexion." });
  }
});

// PROFIL (Route protégée - PDF page 17)
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }
    res.json(user);
  } catch (error) {
    console.error('Erreur profile:', error);
    res.status(500).json({ message: "Erreur lors de la récupération du profil." });
  }
});

module.exports = router;