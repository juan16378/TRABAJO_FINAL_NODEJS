const express = require('express');
const UsuarioController = require('../controllers/usuariocontroller');
const authMiddleware = require('../middlewares/authmiddleware');

const router = express.Router();

// Proteger todas las rutas
router.use(authMiddleware);

// Rutas del CRUD
router.get('/', UsuarioController.listar);
router.get('/:id', UsuarioController.buscarPorId);
router.post('/', UsuarioController.crear);
router.put('/:id', UsuarioController.actualizar);
router.delete('/:id', UsuarioController.eliminar);

module.exports = router;