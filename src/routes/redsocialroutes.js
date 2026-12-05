const express = require('express');
const RedSocialController = require('../controllers/redsocialcontroller');
const authMiddleware = require('../middlewares/authmiddleware');

const router = express.Router();

// Proteger todas las rutas
router.use(authMiddleware);

// Rutas de redes sociales
router.get('/', RedSocialController.listar);
router.post('/', RedSocialController.crear);
router.put('/:id', RedSocialController.actualizar);
router.delete('/:id', RedSocialController.eliminar);

module.exports = router;