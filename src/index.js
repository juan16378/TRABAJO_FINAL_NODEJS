require('dotenv').config();

const express = require('express');
const cors = require('cors');
const sql = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3001;

const authRoutes = require('./routes/authroutes');
const errorMiddleware = require('./middlewares/errormiddleware');

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de autenticacion funcionando'
    });
});

// Middleware de errores
app.use(errorMiddleware);

// Comprobar conexión
async function conectarDB() {
    try {
        await sql`SELECT 1`;
        console.log('Base de datos conectada correctamente');
    } catch (error) {
        console.error('Error de conexion:', error.message);
    }
}

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
    conectarDB();
});