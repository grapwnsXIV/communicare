const express = require('express');
const router = express.Router();

const authenticationController = require('../controllers/authenticationController');

// Attempt to login with username and password,
// success allows readout display
router.post('/login', authenticationController.login);

// Create a new clinician w/username and password in the database
router.post('/create_clinician', authenticationController.createClinician);

module.exports = router;