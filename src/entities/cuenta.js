class Cuenta {

    // Atributos privados
    #nombre;
    #correo;
    #password;

    constructor(nombre, correo, password) {
        this.nombre = nombre;
        this.correo = correo;
        this.password = password;
    }

    // Getter del nombre
    get nombre() {
        return this.#nombre;
    }

    // Setter del nombre
    set nombre(valor) {

        if (
            typeof valor !== 'string' ||
            !valor.trim() ||
            valor.trim().length > 100
        ) {
            throw Object.assign(
                new Error('Nombre invalido'),
                { status: 400 }
            );
        }

        this.#nombre = valor.trim();
    }

    // Getter del correo
    get correo() {
        return this.#correo;
    }

    // Setter del correo
    set correo(valor) {

        if (typeof valor !== 'string') {
            throw Object.assign(
                new Error('Correo invalido'),
                { status: 400 }
            );
        }

        const correo = valor.trim().toLowerCase();
        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            !regexCorreo.test(correo) ||
            correo.length > 255
        ) {
            throw Object.assign(
                new Error('Correo invalido'),
                { status: 400 }
            );
        }

        this.#correo = correo;
    }

    // Setter de la contraseña
    set password(valor) {

        const regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

        if (
            typeof valor !== 'string' ||
            !regexPassword.test(valor) ||
            Buffer.byteLength(valor, 'utf8') > 72
        ) {
            throw Object.assign(
                new Error('Contraseña invalida'),
                { status: 400 }
            );
        }

        this.#password = valor;
    }

    // Generar el hash de la contraseña
    async generarPasswordHash() {

        const bcrypt = require('bcryptjs');

        return bcrypt.hash(this.#password, 10);
    }

    // Retornar únicamente información pública
    toJSON() {
        return {
            nombre: this.#nombre,
            correo: this.#correo
        };
    }
}

module.exports = Cuenta;