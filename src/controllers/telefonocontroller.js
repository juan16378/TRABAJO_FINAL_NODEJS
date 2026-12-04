const TelefonoService = require('../services/telefonoservice');

class TelefonoController {

    // Listar telefonos
    async listar(req, res, next) {
        try {
            const telefonos = await TelefonoService.listar();

            return res.status(200).json(telefonos);

        } catch (error) {
            next(error);
        }
    }

    // Consultar telefonos por usuario
    async buscarPorUsuario(req, res, next) {
        try {
            const telefonos = await TelefonoService.buscarPorUsuario(
                req.params.usuarioId
            );

            return res.status(200).json(telefonos);

        } catch (error) {
            next(error);
        }
    }

    // Registrar telefono
    async crear(req, res, next) {
        try {
            const telefono = await TelefonoService.crear(req.body);

            return res.status(201).json(telefono);

        } catch (error) {
            next(error);
        }
    }

    // Actualizar telefono
    async actualizar(req, res, next) {
        try {
            const telefono = await TelefonoService.actualizar(
                req.params.id,
                req.body
            );

            return res.status(200).json(telefono);

        } catch (error) {
            next(error);
        }
    }

    // Eliminar telefono
    async eliminar(req, res, next) {
        try {
            const resultado = await TelefonoService.eliminar(
                req.params.id
            );

            return res.status(200).json(resultado);

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new TelefonoController();