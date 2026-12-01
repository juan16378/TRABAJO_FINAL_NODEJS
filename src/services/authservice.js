const bcrypt = require('bcryptjs');
const CuentaModel = require('../models/cuenta.model');

class AuthService {

    async registrar(nombre, correo, password) {

        // Validar campos obligatorios
        if (
            typeof nombre !== 'string' ||
            typeof correo !== 'string' ||
            typeof password !== 'string' ||
            !nombre || !correo || !password
        ) {
            throw Object.assign(
                new Error('Todos los campos son obligatorios y deben ser textos'),
                { status: 400 }
            );
        }

        // Normalizar correo y nombre
        correo = correo.trim().toLowerCase();
        nombre = nombre.trim();

        // Validar nombre
        if (!nombre || nombre.length > 100) {
            throw Object.assign(
                new Error('Nombre invalido'),
                { status: 400 }
            );
        }

        // Validar correo
        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!regexCorreo.test(correo) || correo.length > 255) {
            throw Object.assign(
                new Error('Correo invalido'),
                { status: 400 }
            );
        }

        // Validar contraseña
        const regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

        if (
            !regexPassword.test(password) ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            throw Object.assign(
                new Error('Contraseña invalida'),
                { status: 400 }
            );
        }

        // Verificar si el correo existe
        const cuenta = await CuentaModel.buscarPorCorreo(correo);

        if (cuenta) {
            throw Object.assign(
                new Error('El correo ya esta registrado'),
                { status: 409 }
            );
        }

        // Proteger contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Crear cuenta
        return await CuentaModel.crear(
            nombre,
            correo,
            passwordHash
        );
    }
}

module.exports = new AuthService();