const express = require('express');
const AuthController = require('../controllers/authcontroller');
const authMiddleware = require('../middlewares/authmiddleware');

const router = express.Router();

// Registrar cuenta
router.post('/registro', AuthController.registrar);

// Verificar cuenta
router.post('/verificar', AuthController.verificar);

// Reenviar código de verificación
router.post('/reenviar-verificacion', AuthController.reenviarVerificacion);

// Iniciar sesión
router.post('/login', AuthController.login);

// Consultar perfil del usuario autenticado
router.get('/perfil', authMiddleware, AuthController.obtenerPerfil);

module.exports = router;