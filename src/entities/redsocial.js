class RedSocial {

    #nombre;

    constructor(nombre) {
        this.nombre = nombre;
    }

    get nombre() {
        return this.#nombre;
    }

    set nombre(valor) {

        if (
            typeof valor !== 'string' ||
            !valor.trim() ||
            valor.trim().length > 100
        ) {
            throw Object.assign(
                new Error('Nombre de red social invalido'),
                { status: 400 }
            );
        }

        this.#nombre = valor.trim();
    }
}

module.exports = RedSocial;