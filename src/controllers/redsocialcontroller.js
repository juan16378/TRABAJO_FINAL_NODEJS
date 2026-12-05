const RedSocialService = require('../services/redsocialservice');

class RedSocialController {

    // Listar redes sociales
    async listar(req, res, next) {
        try {
            const redes = await RedSocialService.listar();

            return res.status(200).json(redes);

        } catch (error) {
            next(error);
        }
    }

    // Registrar red social
    async crear(req, res, next) {
        try {
            const redSocial = await RedSocialService.crear(req.body);

            return res.status(201).json(redSocial);

        } catch (error) {
            next(error);
        }
    }

    // Actualizar red social
    async actualizar(req, res, next) {
        try {
            const redSocial = await RedSocialService.actualizar(
                req.params.id,
                req.body
            );

            return res.status(200).json(redSocial);

        } catch (error) {
            next(error);
        }
    }

    // Eliminar red social
    async eliminar(req, res, next) {
        try {
            const resultado = await RedSocialService.eliminar(
                req.params.id
            );

            return res.status(200).json(resultado);

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new RedSocialController();