const express = require('express');
const AuthController = require('../controllers/authcontroller');
const OAuthController = require('../controllers/oauthcontroller');
const authMiddleware = require('../middlewares/authmiddleware');
const limitarSolicitudes = require('../middlewares/ratelimitmiddleware');

const router = express.Router();

// Autenticacion tradicional
router.post('/registro', limitarSolicitudes, AuthController.registrar);
router.post('/verificar', limitarSolicitudes, AuthController.verificar);
router.post('/reenviar-verificacion', limitarSolicitudes, AuthController.reenviarVerificacion);
router.post('/login', limitarSolicitudes, AuthController.login);

// Perfil protegido
router.get('/perfil', authMiddleware, AuthController.obtenerPerfil);

// Autenticacion con Google
router.get('/google', limitarSolicitudes, OAuthController.iniciarGoogle);
router.get('/google/callback', limitarSolicitudes, OAuthController.callbackGoogle);

// Autenticacion con Facebook
router.get('/facebook', limitarSolicitudes, OAuthController.iniciarFacebook);
router.get('/facebook/callback', limitarSolicitudes, OAuthController.callbackFacebook);

// Verificacion del correo OAuth
router.post('/oauth/verificar-correo', limitarSolicitudes, OAuthController.verificarCorreo);

// Intercambio de codigo por JWT
router.post('/oauth/token', limitarSolicitudes, OAuthController.intercambiarCodigo);

// Resultado de autenticacion OAuth
router.get('/oauth/resultado', OAuthController.resultado);

module.exports = router;