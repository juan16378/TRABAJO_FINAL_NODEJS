const express = require('express');
const TelefonoController = require('../controllers/telefonocontroller');
const authMiddleware = require('../middlewares/authmiddleware');

const router = express.Router();

// Proteger todas las rutas
router.use(authMiddleware);

// Rutas de telefonos
router.get('/', TelefonoController.listar);

router.get(
    '/usuario/:usuarioId',
    TelefonoController.buscarPorUsuario
);

router.post('/', TelefonoController.crear);

router.put('/:id', TelefonoController.actualizar);

router.delete('/:id', TelefonoController.eliminar);

module.exports = router;