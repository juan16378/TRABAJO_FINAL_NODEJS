const PerfilSocialService = require('../services/perfilsocialservice');

class PerfilSocialController {

    // Listar perfiles sociales
    async listar(req, res, next) {
        try {
            const perfiles = await PerfilSocialService.listar();

            return res.status(200).json(perfiles);

        } catch (error) {
            next(error);
        }
    }

    // Consultar perfiles por usuario
    async buscarPorUsuario(req, res, next) {
        try {
            const perfiles = await PerfilSocialService.buscarPorUsuario(
                req.params.usuarioId
            );

            return res.status(200).json(perfiles);

        } catch (error) {
            next(error);
        }
    }

    // Registrar perfil social
    async crear(req, res, next) {
        try {
            const perfil = await PerfilSocialService.crear(req.body);

            return res.status(201).json(perfil);

        } catch (error) {
            next(error);
        }
    }

    // Actualizar perfil social
    async actualizar(req, res, next) {
        try {
            const perfil = await PerfilSocialService.actualizar(
                req.params.redSocialId,
                req.params.usuarioId,
                req.body
            );

            return res.status(200).json(perfil);

        } catch (error) {
            next(error);
        }
    }

    // Eliminar perfil social
    async eliminar(req, res, next) {
        try {
            const resultado = await PerfilSocialService.eliminar(
                req.params.redSocialId,
                req.params.usuarioId
            );

            return res.status(200).json(resultado);

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new PerfilSocialController();