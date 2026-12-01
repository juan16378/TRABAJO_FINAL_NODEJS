const express = require('express');
const AuthController = require('../controllers/authcontroller');

const router = express.Router();

router.post('/registro', AuthController.registrar);

module.exports = router;