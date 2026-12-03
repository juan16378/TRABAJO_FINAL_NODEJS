const bcrypt = require('bcryptjs');
const sql = require('../config/database');
const CuentaModel = require('../models/cuenta.model');
const VerificationModel = require('../models/verificationmodel');
const VerificationService = require('./verificationservice');
const EmailService = require('./emailservice');
const JwtService = require('./jwtservice');

class AuthService {

    // REGISTRAR CUENTA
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

        // Comprobar si el correo existe
        const cuenta = await CuentaModel.buscarPorCorreo(correo);

        if (cuenta) {
            throw Object.assign(
                new Error('El correo ya esta registrado'),
                { status: 409 }
            );
        }

        // Proteger contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Generar código de verificación
        const verificacion = await VerificationService.generarCodigo();

        let nuevaCuenta;

        try {

            nuevaCuenta = await sql.begin(async (db) => {

                const cuentaCreada = await CuentaModel.crear(
                    nombre,
                    correo,
                    passwordHash,
                    db
                );

                await VerificationModel.crear(
                    cuentaCreada.id,
                    verificacion.codigoHash,
                    verificacion.fechaExpiracion,
                    db
                );

                return cuentaCreada;
            });

        } catch (error) {

            if (error.code === '23505') {
                throw Object.assign(
                    new Error('El correo ya esta registrado'),
                    { status: 409 }
                );
            }

            throw error;
        }

        // Enviar correo de verificación
        await EmailService.enviarVerificacion(
            nombre,
            correo,
            verificacion.codigo
        );

        return nuevaCuenta;
    }

    // VERIFICAR CUENTA
    async verificar(correo, codigo) {

        // Validar datos
        if (
            typeof correo !== 'string' ||
            typeof codigo !== 'string' ||
            !correo.trim() ||
            !/^\d{6}$/.test(codigo)
        ) {
            throw Object.assign(
                new Error('Correo o codigo invalido'),
                { status: 400 }
            );
        }

        correo = correo.trim().toLowerCase();

        const resultado = await sql.begin(async (db) => {

            // Buscar y bloquear cuenta
            const cuenta = await CuentaModel.buscarPorCorreoBloqueado(
                correo,
                db
            );

            if (!cuenta || cuenta.verificado) {
                return { error: 'Cuenta inexistente o ya verificada' };
            }

            // Buscar último código
            const verificacion = await VerificationModel.buscarUltimo(
                cuenta.id,
                db
            );

            if (!verificacion || verificacion.usado) {
                return { error: 'Codigo no disponible' };
            }

            // Comprobar expiración
            if (new Date(verificacion.fecha_expiracion) <= new Date()) {
                return { error: 'El codigo ha expirado' };
            }

            // Comprobar intentos
            if (verificacion.intentos >= 5) {
                return { error: 'Limite de intentos alcanzado' };
            }

            // Comparar código
            const codigoValido = await bcrypt.compare(
                codigo,
                verificacion.codigo_hash
            );

            if (!codigoValido) {

                await VerificationModel.aumentarIntentos(
                    verificacion.id,
                    db
                );

                return { error: 'Codigo incorrecto' };
            }

            // Marcar código como utilizado
            await VerificationModel.marcarUsado(
                verificacion.id,
                db
            );

            // Verificar cuenta
            const cuentaVerificada = await CuentaModel.verificar(
                cuenta.id,
                db
            );

            return { cuenta: cuentaVerificada };
        });

        if (resultado.error) {
            throw Object.assign(
                new Error(resultado.error),
                { status: 400 }
            );
        }

        return resultado.cuenta;
    }

    // REENVIAR CODIGO DE VERIFICACION
    async reenviarVerificacion(correo) {

        // Validar correo
        if (typeof correo !== 'string' || !correo.trim()) {
            throw Object.assign(
                new Error('Correo obligatorio'),
                { status: 400 }
            );
        }

        correo = correo.trim().toLowerCase();

        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!regexCorreo.test(correo) || correo.length > 255) {
            throw Object.assign(
                new Error('Correo invalido'),
                { status: 400 }
            );
        }

        const resultado = await sql.begin(async (db) => {

            // Buscar y bloquear cuenta
            const cuenta = await CuentaModel.buscarPorCorreoBloqueado(
                correo,
                db
            );

            if (!cuenta || cuenta.verificado) {
                return null;
            }

            // Invalidar códigos anteriores
            await VerificationModel.invalidarAnteriores(
                cuenta.id,
                db
            );

            // Generar nuevo código
            const verificacion = await VerificationService.generarCodigo();

            // Guardar nuevo código
            await VerificationModel.crear(
                cuenta.id,
                verificacion.codigoHash,
                verificacion.fechaExpiracion,
                db
            );

            return {
                nombre: cuenta.nombre,
                correo: cuenta.correo,
                codigo: verificacion.codigo
            };
        });

        // Enviar nuevo código
        if (resultado) {
            await EmailService.enviarVerificacion(
                resultado.nombre,
                resultado.correo,
                resultado.codigo
            );
        }

        return {
            mensaje: 'Si la cuenta existe y no esta verificada, se enviara un nuevo codigo'
        };
    }

    // INICIAR SESION
    async login(correo, password) {

        // Validar campos obligatorios
        if (
            typeof correo !== 'string' ||
            typeof password !== 'string' ||
            !correo.trim() ||
            !password
        ) {
            throw Object.assign(
                new Error('Correo y contraseña son obligatorios'),
                { status: 400 }
            );
        }

        correo = correo.trim().toLowerCase();

        // Validar correo
        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!regexCorreo.test(correo) || correo.length > 255) {
            throw Object.assign(
                new Error('Correo invalido'),
                { status: 400 }
            );
        }

        // Buscar cuenta
        const cuenta = await CuentaModel.buscarPorCorreo(correo);

        if (
            !cuenta ||
            !cuenta.password_hash ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            throw Object.assign(
                new Error('Correo o contraseña incorrectos'),
                { status: 401 }
            );
        }

        // Comparar contraseña
        const passwordValido = await bcrypt.compare(
            password,
            cuenta.password_hash
        );

        if (!passwordValido) {
            throw Object.assign(
                new Error('Correo o contraseña incorrectos'),
                { status: 401 }
            );
        }

        // Comprobar verificación
        if (!cuenta.verificado) {
            throw Object.assign(
                new Error('La cuenta no esta verificada'),
                { status: 403 }
            );
        }

        // Generar token JWT
        const token = JwtService.generarToken(cuenta);

        // Retornar datos de la cuenta
        return {
            mensaje: 'Inicio de sesion exitoso',
            token,
            cuenta: {
                id: cuenta.id,
                nombre: cuenta.nombre,
                correo: cuenta.correo,
                verificado: cuenta.verificado
            }
        };
    }

    // OBTENER PERFIL
    async obtenerPerfil(id) {

        // Validar identificador
        if (!Number.isInteger(id) || id <= 0) {
            throw Object.assign(
                new Error('Sesion invalida'),
                { status: 401 }
            );
        }

        // Buscar cuenta por ID
        const cuenta = await CuentaModel.buscarPorId(id);

        // Comprobar que la cuenta exista
        if (!cuenta) {
            throw Object.assign(
                new Error('Cuenta no encontrada'),
                { status: 401 }
            );
        }

        // Comprobar que esté verificada
        if (!cuenta.verificado) {
            throw Object.assign(
                new Error('La cuenta no esta verificada'),
                { status: 403 }
            );
        }

        // Retornar información del perfil
        return cuenta;
    }
}

module.exports = new AuthService();