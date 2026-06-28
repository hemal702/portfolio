const express = require('express');
const router = express.Router();
const { loginUser, registerAdmin } = require('../controllers/authController');

router.post('/login', loginUser);
router.post('/register', registerAdmin); // Temporary for first admin creation

module.exports = router;
