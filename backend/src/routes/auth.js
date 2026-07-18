const express = require('express');
const router = express.Router();
const { login, logout, getMe } = require('../controllers/authController');
const { auth } = require('../middleware/auth');
const { loginValidation } = require('../middleware/validation');

router.post('/login', loginValidation, login);
router.post('/logout', auth, logout);
router.get('/me', auth, getMe);

module.exports = router;
