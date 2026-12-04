require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const sql = require('./config/database');
const authRoutes = require('./routes/authroutes');
const errorMiddleware = require('./middlewares/errormiddleware');

const app = express();

const PORT = process.env.PORT || 3001;

// Configuracion del proxy en produccion
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

// Middlewares
app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Rutas de autenticacion
app.use('/api/auth', authRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de autenticacion funcionando'
    });
});

// Middleware de errores
app.use(errorMiddleware);

// Comprobar conexion con la base de datos
async function conectarDB() {
    try {
        await sql`SELECT 1`;

        console.log('Base de datos conectada correctamente');

    } catch (error) {
        console.error('Error de conexion:', error.message);
    }
}

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);

    conectarDB();
});