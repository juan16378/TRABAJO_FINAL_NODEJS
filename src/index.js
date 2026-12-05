require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const sql = require('./config/database');
const authRoutes = require('./routes/authroutes');
const errorMiddleware = require('./middlewares/errormiddleware');

const app = express();
const PORT = process.env.PORT || 3001;

// Configuración de producción
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

// Configuración de CORS
const origenes = (process.env.CORS_ORIGIN || '*')
    .split(',')
    .map(origen => origen.trim());

app.use(cors({
    origin: origenes.includes('*') ? '*' : origenes
}));

// Middlewares
app.use(express.json());
app.use(cookieParser());

// Rutas
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de autenticacion funcionando'
    });
});

// Manejo de errores
app.use(errorMiddleware);

// Conexión con la base de datos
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