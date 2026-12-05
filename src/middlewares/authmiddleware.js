const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {

    const authorization = req.headers.authorization;

    // Comprobar que se envio un token
    if (!authorization || !/^Bearer \S+$/i.test(authorization)) {
        return res.status(401).json({
            error: 'Token de autenticacion requerido',
            detalles: []
        });
    }

    // Obtener el token
    const token = authorization.split(' ')[1];

    try {

        // Validar el token
        req.usuario = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        // Guardar el token para consultar gestion
        req.token = token;

        next();

    } catch (error) {

        return res.status(401).json({
            error: 'Token invalido o expirado',
            detalles: []
        });
    }
}

module.exports = authMiddleware;