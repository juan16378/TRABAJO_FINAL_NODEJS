class PerfilSocial {

    #usuarioId;
    #redSocialId;
    #urlPerfil;

    constructor(usuarioId, redSocialId, urlPerfil) {
        this.usuarioId = usuarioId;
        this.redSocialId = redSocialId;
        this.urlPerfil = urlPerfil;
    }

    get usuarioId() {
        return this.#usuarioId;
    }

    set usuarioId(valor) {
        this.#usuarioId = this.validarId(valor);
    }

    get redSocialId() {
        return this.#redSocialId;
    }

    set redSocialId(valor) {
        this.#redSocialId = this.validarId(valor);
    }

    get urlPerfil() {
        return this.#urlPerfil;
    }

    set urlPerfil(valor) {

        if (
            typeof valor !== 'string' ||
            valor.trim().length > 500 ||
            !/^https?:\/\//i.test(valor.trim())
        ) {
            throw Object.assign(
                new Error('URL del perfil invalida'),
                { status: 400 }
            );
        }

        try {
            const url = new URL(valor.trim());

            if (!url.hostname) {
                throw new Error();
            }

        } catch (error) {
            throw Object.assign(
                new Error('URL del perfil invalida'),
                { status: 400 }
            );
        }

        this.#urlPerfil = valor.trim();
    }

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
}

module.exports = PerfilSocial;