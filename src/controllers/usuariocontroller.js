const UsuarioService = require('../services/usuarioservice');

class UsuarioController {

    // Listar usuarios
    async listar(req, res, next) {
        try {
            const usuarios = await UsuarioService.listar();

            return res.status(200).json(usuarios);

        } catch (error) {
            next(error);
        }
    }

    // Consultar usuario por ID
    async buscarPorId(req, res, next) {
        try {
            const usuario = await UsuarioService.buscarPorId(
                req.params.id
            );

            return res.status(200).json(usuario);

        } catch (error) {
            next(error);
        }
    }

    // Registrar usuario
    async crear(req, res, next) {
        try {
            const usuario = await UsuarioService.crear(req.body);

            return res.status(201).json(usuario);

        } catch (error) {
            next(error);
        }
    }

    // Actualizar usuario
    async actualizar(req, res, next) {
        try {
            const usuario = await UsuarioService.actualizar(
                req.params.id,
                req.body
            );

            return res.status(200).json(usuario);

        } catch (error) {
            next(error);
        }
    }

    // Eliminar usuario
    async eliminar(req, res, next) {
        try {
            const resultado = await UsuarioService.eliminar(
                req.params.id
            );

            return res.status(200).json(resultado);

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new UsuarioController();