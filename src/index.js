require('dotenv').config();

const express = require('express');
const cors = require('cors');

const reporteRoutes = require('./routes/reporteroutes');
const errorMiddleware = require('./middlewares/errormiddleware');

const app = express();

const PORT = process.env.PORT || 3002;

// Configurar middlewares
app.use(cors({
    exposedHeaders: ['Content-Disposition']
}));

app.use(express.json());

// Rutas de reportes
app.use('/api/reportes', reporteRoutes);

// Ruta principal
app.get('/', (req, res) => {

    res.status(200).json({
        mensaje: 'Microservicio de reportes funcionando'
    });

});

// Manejo de errores
app.use(errorMiddleware);

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {

    console.log(`Servidor escuchando en el puerto ${PORT}`);

});