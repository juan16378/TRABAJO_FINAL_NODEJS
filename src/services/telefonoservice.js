const Telefono = require('../entities/telefono');
const TelefonoModel = require('../models/telefonomodel');
const UsuarioModel = require('../models/usuariomodel');

class TelefonoService {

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
                new Error('ID invalido'),
                { status: 400 }
            );
        }

        return numero;
    }

    // Comprobar que el usuario existe
    async validarUsuario(id) {
        const usuario = await UsuarioModel.buscarPorId(id);

        if (!usuario) {
            throw Object.assign(
                new Error('Usuario no existe o esta inactivo'),
                { status: 400 }
            );
        }
    }

    // Listar telefonos
    async listar() {
        return await TelefonoModel.listar();
    }

    // Consultar telefonos por usuario
    async buscarPorUsuario(usuarioId) {

        usuarioId = this.validarId(usuarioId);

        await this.validarUsuario(usuarioId);

        return await TelefonoModel.buscarPorUsuario(usuarioId);
    }

    // Registrar telefono
    async crear(datos) {

        const telefono = new Telefono(
            datos.usuario_id,
            datos.numero,
            datos.tipo
        );

        await this.validarUsuario(telefono.usuarioId);

        const nuevoTelefono = await TelefonoModel.crear(telefono);

        if (!nuevoTelefono) {
            throw Object.assign(
                new Error('Usuario no disponible'),
                { status: 400 }
            );
        }

        return nuevoTelefono;
    }

    // Actualizar telefono
    async actualizar(id, datos) {

        id = this.validarId(id);

        const telefono = new Telefono(
            datos.usuario_id,
            datos.numero,
            datos.tipo
        );

        await this.validarUsuario(telefono.usuarioId);

        const actualizado = await TelefonoModel.actualizar(
            id,
            telefono
        );

        if (!actualizado) {
            throw Object.assign(
                new Error('Telefono no encontrado'),
                { status: 404 }
            );
        }

        return actualizado;
    }

    // Eliminar telefono
    async eliminar(id) {

        id = this.validarId(id);

        const eliminado = await TelefonoModel.eliminar(id);

        if (!eliminado) {
            throw Object.assign(
                new Error('Telefono no encontrado'),
                { status: 404 }
            );
        }

        return {
            mensaje: 'Telefono eliminado correctamente'
        };
    }
}

module.exports = new TelefonoService();