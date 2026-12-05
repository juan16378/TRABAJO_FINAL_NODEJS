const PerfilSocial = require('../entities/perfilsocial');
const PerfilSocialModel = require('../models/perfilsocialmodel');
const UsuarioModel = require('../models/usuariomodel');
const RedSocialModel = require('../models/redsocialmodel');

class PerfilSocialService {

    // Validar identificadores
    validarId(valor) {
        const id = Number(valor);

        if (
            !/^\d+$/.test(String(valor)) ||
            !Number.isInteger(id) ||
            id <= 0 ||
            id > 2147483647
        ) {
            throw Object.assign(
                new Error('ID invalido'),
                { status: 400 }
            );
        }

        return id;
    }

    // Validar usuario
    async validarUsuario(id) {
        const usuario = await UsuarioModel.buscarPorId(id);

        if (!usuario) {
            throw Object.assign(
                new Error('Usuario no existe o esta inactivo'),
                { status: 400 }
            );
        }
    }

    // Validar red social
    async validarRedSocial(id) {
        const redSocial = await RedSocialModel.buscarPorId(id);

        if (!redSocial) {
            throw Object.assign(
                new Error('Red social no existe'),
                { status: 400 }
            );
        }
    }

    // Listar perfiles sociales
    async listar() {
        return await PerfilSocialModel.listar();
    }

    // Consultar perfiles por usuario
    async buscarPorUsuario(usuarioId) {

        usuarioId = this.validarId(usuarioId);

        await this.validarUsuario(usuarioId);

        return await PerfilSocialModel.buscarPorUsuario(usuarioId);
    }

    // Registrar perfil social
    async crear(datos) {

        const perfil = new PerfilSocial(
            datos.usuario_id,
            datos.red_social_id,
            datos.url_perfil
        );

        await this.validarUsuario(perfil.usuarioId);
        await this.validarRedSocial(perfil.redSocialId);

        const existente = await PerfilSocialModel.buscarPorId(
            perfil.redSocialId,
            perfil.usuarioId
        );

        if (existente) {
            throw Object.assign(
                new Error('El usuario ya tiene un perfil en esta red social'),
                { status: 409 }
            );
        }

        try {
            const nuevoPerfil = await PerfilSocialModel.crear(perfil);

            if (!nuevoPerfil) {
                throw Object.assign(
                    new Error('Usuario o red social no disponible'),
                    { status: 400 }
                );
            }

            return nuevoPerfil;

        } catch (error) {

            if (error.code === '23505') {
                throw Object.assign(
                    new Error('El usuario ya tiene un perfil en esta red social'),
                    { status: 409 }
                );
            }

            if (error.code === '23503') {
                throw Object.assign(
                    new Error('Usuario o red social no existe'),
                    { status: 400 }
                );
            }

            throw error;
        }
    }

    // Actualizar perfil social
    async actualizar(redSocialId, usuarioId, datos) {

        redSocialId = this.validarId(redSocialId);
        usuarioId = this.validarId(usuarioId);

        const perfil = new PerfilSocial(
            usuarioId,
            redSocialId,
            datos.url_perfil
        );

        const actualizado = await PerfilSocialModel.actualizar(
            redSocialId,
            usuarioId,
            perfil
        );

        if (!actualizado) {
            throw Object.assign(
                new Error('Perfil social no encontrado'),
                { status: 404 }
            );
        }

        return actualizado;
    }

    // Eliminar perfil social
    async eliminar(redSocialId, usuarioId) {

        redSocialId = this.validarId(redSocialId);
        usuarioId = this.validarId(usuarioId);

        const eliminado = await PerfilSocialModel.eliminar(
            redSocialId,
            usuarioId
        );

        if (!eliminado) {
            throw Object.assign(
                new Error('Perfil social no encontrado'),
                { status: 404 }
            );
        }

        return {
            mensaje: 'Perfil social eliminado correctamente'
        };
    }
}

module.exports = new PerfilSocialService();