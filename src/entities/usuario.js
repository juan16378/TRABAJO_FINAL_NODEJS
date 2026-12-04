class Usuario {

    #nombre;
    #apellido;
    #fechaNacimiento;
    #ciudad;

    constructor(nombre, apellido, fechaNacimiento, ciudad) {
        this.nombre = nombre;
        this.apellido = apellido;
        this.fechaNacimiento = fechaNacimiento;
        this.ciudad = ciudad;
    }

    get nombre() {
        return this.#nombre;
    }

    set nombre(valor) {
        this.#nombre = this.validarTexto(valor, 'Nombre');
    }

    get apellido() {
        return this.#apellido;
    }

    set apellido(valor) {
        this.#apellido = this.validarTexto(valor, 'Apellido');
    }

    get ciudad() {
        return this.#ciudad;
    }

    set ciudad(valor) {
        this.#ciudad = this.validarTexto(valor, 'Ciudad');
    }

    get fechaNacimiento() {
        return this.#fechaNacimiento;
    }

    set fechaNacimiento(valor) {

        if (
            typeof valor !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(valor)
        ) {
            throw Object.assign(
                new Error('Fecha de nacimiento invalida'),
                { status: 400 }
            );
        }

        const fecha = new Date(valor + 'T00:00:00Z');

        if (
            isNaN(fecha.getTime()) ||
            fecha.toISOString().slice(0, 10) !== valor ||
            valor > this.obtenerFechaActual()
        ) {
            throw Object.assign(
                new Error('Fecha de nacimiento invalida o futura'),
                { status: 400 }
            );
        }

        this.#fechaNacimiento = valor;
    }

    obtenerFechaActual() {
        return new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/Bogota',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(new Date());
    }

    get edad() {

        const [anio, mes, dia] =
            this.#fechaNacimiento.split('-').map(Number);

        const [anioActual, mesActual, diaActual] =
            this.obtenerFechaActual().split('-').map(Number);

        let edad = anioActual - anio;

        if (
            mesActual < mes ||
            (mesActual === mes && diaActual < dia)
        ) {
            edad--;
        }

        return edad;
    }

    validarTexto(valor, campo) {

        if (
            typeof valor !== 'string' ||
            !valor.trim() ||
            valor.trim().length > 100
        ) {
            throw Object.assign(
                new Error(`${campo} invalido`),
                { status: 400 }
            );
        }

        return valor.trim();
    }

    toJSON() {
        return {
            nombre: this.nombre,
            apellido: this.apellido,
            fecha_nacimiento: this.fechaNacimiento,
            ciudad: this.ciudad,
            edad: this.edad
        };
    }
}

module.exports = Usuario;