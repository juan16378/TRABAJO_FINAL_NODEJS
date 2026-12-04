const { rateLimit } = require('express-rate-limit');

const limitarSolicitudes = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        error: 'Demasiadas solicitudes. Intenta nuevamente mas tarde',
        detalles: []
    }
});

module.exports = limitarSolicitudes;