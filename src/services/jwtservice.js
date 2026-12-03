const jwt = require('jsonwebtoken');

class JwtService {

    // Generar token
    generarToken(cuenta) {
        return jwt.sign(
            {
                id: cuenta.id,
                correo: cuenta.correo
            },
            process.env.JWT_SECRET,
            {
                algorithm: 'HS256',
                expiresIn: process.env.JWT_EXPIRES_IN || '24h'
            }
        );
    }

    // Verificar token
    verificarToken(token) {
        return jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );
    }
}

module.exports = new JwtService();