require('dotenv').config();

const express = require('express');
const cors = require('cors');
const errorMiddleware = require('./middlewares/errormiddleware');

const app = express();

const PORT = process.env.PORT || 3002;

// Configurar middlewares
app.use(cors());
app.use(express.json());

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