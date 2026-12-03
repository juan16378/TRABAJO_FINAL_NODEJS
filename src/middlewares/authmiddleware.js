const JwtService = require('../services/jwtservice');

function authMiddleware(req, res, next) {

    // Obtener encabezado de autorización
    const authorization = req.headers.authorization;

    // Comprobar que exista el token
    if (!authorization || !/^Bearer \S+$/i.test(authorization)) {
        return res.status(401).json({
            error: 'Token de autenticacion requerido',
            detalles: []
        });
    }

    // Extraer token
    const token = authorization.split(' ')[1];

    try {

        // Verificar token
        const datos = JwtService.verificarToken(token);

        // Guardar datos del usuario autenticado
        req.usuario = datos;

    } catch (error) {

        return res.status(401).json({
            error: 'Token invalido o expirado',
            detalles: []
        });
    }

    // Continuar con la petición
    next();
}

module.exports = authMiddleware;