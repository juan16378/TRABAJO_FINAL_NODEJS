const RedSocial = require('../entities/redsocial');
const RedSocialModel = require('../models/redsocialmodel');

class RedSocialService {

    // Validar identificador
    validarId(id) {
        const numero = Number(id);

        if (
            !/^\d+$/.test(String(id)) ||
            !Number.isInteger(numero) ||
            numero <= 0 ||
            numero > 2147483647
        ) {
            throw Object.assign(
                new Error('ID de red social invalido'),
                { status: 400 }
            );
        }

        return numero;
    }

    // Listar redes sociales
    async listar() {
        return await RedSocialModel.listar();
    }

    // Registrar red social
    async crear(datos) {

        const redSocial = new RedSocial(datos.nombre);

        const existente = await RedSocialModel.buscarPorNombre(
            redSocial.nombre
        );

        if (existente) {
            throw Object.assign(
                new Error('La red social ya existe'),
                { status: 409 }
            );
        }

        try {
            return await RedSocialModel.crear(redSocial);

        } catch (error) {
            if (error.code === '23505') {
                throw Object.assign(
                    new Error('La red social ya existe'),
                    { status: 409 }
                );
            }

            throw error;
        }
    }

    // Actualizar red social
    async actualizar(id, datos) {

        id = this.validarId(id);

        const redSocial = new RedSocial(datos.nombre);

        const existente = await RedSocialModel.buscarPorNombre(
            redSocial.nombre
        );

        if (existente && existente.id !== id) {
            throw Object.assign(
                new Error('La red social ya existe'),
                { status: 409 }
            );
        }

        try {
            const actualizada = await RedSocialModel.actualizar(
                id,
                redSocial
            );

            if (!actualizada) {
                throw Object.assign(
                    new Error('Red social no encontrada'),
                    { status: 404 }
                );
            }

            return actualizada;

        } catch (error) {
            if (error.code === '23505') {
                throw Object.assign(
                    new Error('La red social ya existe'),
                    { status: 409 }
                );
            }

            throw error;
        }
    }

    // Eliminar red social
    async eliminar(id) {

        id = this.validarId(id);

        const existente = await RedSocialModel.buscarPorId(id);

        if (!existente) {
            throw Object.assign(
                new Error('Red social no encontrada'),
                { status: 404 }
            );
        }

        const tienePerfiles = await RedSocialModel.tienePerfiles(id);

        if (tienePerfiles) {
            throw Object.assign(
                new Error('La red social tiene perfiles asociados'),
                { status: 409 }
            );
        }

        try {
            const eliminada = await RedSocialModel.eliminar(id);

            if (!eliminada) {
                throw Object.assign(
                    new Error('Red social no encontrada'),
                    { status: 404 }
                );
            }

            return {
                mensaje: 'Red social eliminada correctamente'
            };

        } catch (error) {
            if (error.code === '23503') {
                throw Object.assign(
                    new Error('La red social tiene perfiles asociados'),
                    { status: 409 }
                );
            }

            throw error;
        }
    }
}

module.exports = new RedSocialService();