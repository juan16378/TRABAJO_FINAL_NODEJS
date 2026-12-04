const Usuario = require('../entities/usuario');
const UsuarioModel = require('../models/usuariomodel');

class UsuarioService {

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
                new Error('ID de usuario invalido'),
                { status: 400 }
            );
        }

        return numero;
    }

    // Agregar la edad calculada al usuario
    formatearUsuario(datos) {

        const usuario = new Usuario(
            datos.nombre,
            datos.apellido,
            datos.fecha_nacimiento,
            datos.ciudad
        );

        return {
            id: datos.id,
            ...usuario.toJSON(),
            estado: datos.estado
        };
    }

    // Listar usuarios activos
    async listar() {

        const usuarios = await UsuarioModel.listar();

        return usuarios.map(usuario =>
            this.formatearUsuario(usuario)
        );
    }

    // Consultar usuario por ID
    async buscarPorId(id) {

        id = this.validarId(id);

        const usuario = await UsuarioModel.buscarPorId(id);

        if (!usuario) {
            throw Object.assign(
                new Error('Usuario no encontrado'),
                { status: 404 }
            );
        }

        const telefonos = await UsuarioModel.buscarTelefonos(id);

        const perfiles = await UsuarioModel.buscarPerfiles(id);

        return {
            ...this.formatearUsuario(usuario),
            telefonos,
            perfiles_sociales: perfiles
        };
    }

    // Registrar usuario
    async crear(datos) {

        const usuario = new Usuario(
            datos.nombre,
            datos.apellido,
            datos.fecha_nacimiento,
            datos.ciudad
        );

        const nuevoUsuario = await UsuarioModel.crear(usuario);

        return this.formatearUsuario(nuevoUsuario);
    }

    // Actualizar usuario
    async actualizar(id, datos) {

        id = this.validarId(id);

        const usuario = new Usuario(
            datos.nombre,
            datos.apellido,
            datos.fecha_nacimiento,
            datos.ciudad
        );

        const actualizado = await UsuarioModel.actualizar(
            id,
            usuario
        );

        if (!actualizado) {
            throw Object.assign(
                new Error('Usuario no encontrado'),
                { status: 404 }
            );
        }

        return this.formatearUsuario(actualizado);
    }

    // Eliminar usuario
    async eliminar(id) {

        id = this.validarId(id);

        const eliminado = await UsuarioModel.eliminar(id);

        if (!eliminado) {
            throw Object.assign(
                new Error('Usuario no encontrado'),
                { status: 404 }
            );
        }

        return {
            mensaje: 'Usuario eliminado correctamente'
        };
    }
}

module.exports = new UsuarioService();