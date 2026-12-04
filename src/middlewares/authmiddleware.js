const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {

    const authorization = req.headers.authorization;

    if (!authorization || !/^Bearer \S+$/i.test(authorization)) {
        return res.status(401).json({
            error: 'Token de autenticacion requerido',
            detalles: []
        });
    }

    const token = authorization.split(' ')[1];

    try {

        req.usuario = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        next();

    } catch (error) {

        return res.status(401).json({
            error: 'Token invalido o expirado',
            detalles: []
        });
    }
}

module.exports = authMiddleware;