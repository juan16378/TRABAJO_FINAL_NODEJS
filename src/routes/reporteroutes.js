const express = require('express');
const ReporteController = require('../controllers/reportecontroller');
const authMiddleware = require('../middlewares/authmiddleware');

const router = express.Router();

// Proteger las rutas mediante JWT
router.use(authMiddleware);

// Generar reporte de personas
router.get('/personas', ReporteController.generarPersonas);

module.exports = router;