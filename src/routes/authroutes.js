const express = require('express');
const AuthController = require('../controllers/authcontroller');

const router = express.Router();

// Registrar cuenta
router.post('/registro', AuthController.registrar);

// Verificar cuenta
router.post('/verificar', AuthController.verificar);

// Reenviar código de verificación
router.post('/reenviar-verificacion', AuthController.reenviarVerificacion);

module.exports = router;