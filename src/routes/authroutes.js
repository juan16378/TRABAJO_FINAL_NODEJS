const express = require('express');
const AuthController = require('../controllers/authcontroller');
const OAuthController = require('../controllers/oauthcontroller');
const authMiddleware = require('../middlewares/authmiddleware');

const router = express.Router();

// Autenticacion tradicional

router.post('/registro', AuthController.registrar);

router.post('/verificar', AuthController.verificar);

router.post('/reenviar-verificacion', AuthController.reenviarVerificacion);

router.post('/login', AuthController.login);

router.get('/perfil', authMiddleware, AuthController.obtenerPerfil);

// Autenticacion con Google

router.get('/google', OAuthController.iniciarGoogle);

router.get('/google/callback', OAuthController.callbackGoogle);

// Autenticacion OAuth

router.post('/oauth/token', OAuthController.intercambiarCodigo);

router.get('/oauth/resultado', OAuthController.resultado);

module.exports = router;