class Telefono {

    #usuarioId;
    #numero;
    #tipo;

    constructor(usuarioId, numero, tipo) {
        this.usuarioId = usuarioId;
        this.numero = numero;
        this.tipo = tipo;
    }

    get usuarioId() {
        return this.#usuarioId;
    }

    set usuarioId(valor) {

        const id = Number(valor);

        if (
            !/^\d+$/.test(String(valor)) ||
            !Number.isInteger(id) ||
            id <= 0 ||
            id > 2147483647
        ) {
            throw Object.assign(
                new Error('ID de usuario invalido'),
                { status: 400 }
            );
        }

        this.#usuarioId = id;
    }

    get numero() {
        return this.#numero;
    }

    set numero(valor) {

        if (
            typeof valor !== 'string' ||
            !/^\+?\d{7,15}$/.test(valor.trim())
        ) {
            throw Object.assign(
                new Error('Numero de telefono invalido'),
                { status: 400 }
            );
        }

        this.#numero = valor.trim();
    }

    get tipo() {
        return this.#tipo;
    }

    set tipo(valor) {

        const tipos = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

        if (!tipos.includes(valor)) {
            throw Object.assign(
                new Error('Tipo de telefono invalido'),
                { status: 400 }
            );
        }

        this.#tipo = valor;
    }
}

module.exports = Telefono;