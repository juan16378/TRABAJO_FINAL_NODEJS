function errorMiddleware(error, req, res, next) {

    const status = error.status || 500;

    if (status === 500) {
        console.error(error);
    }

    return res.status(status).json({
        error: status === 500
            ? 'Error interno del servidor'
            : error.message,
        detalles: []
    });
}

module.exports = errorMiddleware;