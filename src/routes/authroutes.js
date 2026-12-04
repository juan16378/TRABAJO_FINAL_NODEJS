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

// Perfil protegido
router.get('/perfil', authMiddleware, AuthController.obtenerPerfil);

// Autenticacion con Google
router.get('/google', OAuthController.iniciarGoogle);
router.get('/google/callback', OAuthController.callbackGoogle);

// Autenticacion con Facebook
router.get('/facebook', OAuthController.iniciarFacebook);
router.get('/facebook/callback', OAuthController.callbackFacebook);

// Verificacion del correo OAuth
router.post('/oauth/verificar-correo', OAuthController.verificarCorreo);

// Intercambio de codigo por JWT
router.post('/oauth/token', OAuthController.intercambiarCodigo);

// Resultado de autenticacion OAuth
router.get('/oauth/resultado', OAuthController.resultado);

module.exports = router;