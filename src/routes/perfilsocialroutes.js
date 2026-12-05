const express = require('express');
const PerfilSocialController = require('../controllers/perfilsocialcontroller');
const authMiddleware = require('../middlewares/authmiddleware');

const router = express.Router();

// Proteger todas las rutas
router.use(authMiddleware);

// Rutas de perfiles sociales
router.get('/', PerfilSocialController.listar);

router.get(
    '/usuario/:usuarioId',
    PerfilSocialController.buscarPorUsuario
);

router.post('/', PerfilSocialController.crear);

router.put(
    '/:redSocialId/:usuarioId',
    PerfilSocialController.actualizar
);

router.delete(
    '/:redSocialId/:usuarioId',
    PerfilSocialController.eliminar
);

module.exports = router;