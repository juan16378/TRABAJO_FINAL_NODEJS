require('dotenv').config();

const express = require('express');
const cors = require('cors');
const sql = require('./config/database');

const usuarioRoutes = require('./routes/usuarioroutes');
const telefonoRoutes = require('./routes/telefonoroutes');
const redSocialRoutes = require('./routes/redsocialroutes');
const perfilSocialRoutes = require('./routes/perfilsocialroutes');
const errorMiddleware = require('./middlewares/errormiddleware');

const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Rutas de los modulos
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/telefonos', telefonoRoutes);
app.use('/api/redes-sociales', redSocialRoutes);
app.use('/api/perfiles-sociales', perfilSocialRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de gestion funcionando'
    });
});

// Middleware de errores
app.use(errorMiddleware);

// Comprobar conexion con PostgreSQL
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