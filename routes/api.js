const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');

// Route to analyze and save a new GitHub profile
router.post('/profiles/:username', profileController.analyzeProfile);

// Route to get all analyzed profiles from DB
router.get('/profiles', profileController.getAllProfiles);

// Route to get a specific analyzed profile from DB
router.get('/profiles/:username', profileController.getProfileByUsername);

module.exports = router;
