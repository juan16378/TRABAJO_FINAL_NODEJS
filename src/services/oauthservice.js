const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const sql = require('../config/database');

const OAuthModel = require('../models/oauthmodel');
const CuentaModel = require('../models/cuenta.model');
const VerificationModel = require('../models/verificationmodel');

const GoogleService = require('./googleservice');
const FacebookService = require('./facebookservice');
const JwtService = require('./jwtservice');
const EmailService = require('./emailservice');
const VerificationService = require('./verificationservice');

class OAuthService {

    generarCodigo() {
        return crypto.randomBytes(32).toString('hex');
    }

    generarHash(codigo) {
        return crypto
            .createHash('sha256')
            .update(codigo)
            .digest('hex');
    }

    obtenerProveedor(proveedor) {
        switch (proveedor) {
            case 'google':
                return GoogleService;

            case 'facebook':
                return FacebookService;

            default:
                throw Object.assign(
                    new Error('Proveedor no valido'),
                    { status: 400 }
                );
        }
    }

    async iniciarOAuth(proveedor) {
        const servicio = this.obtenerProveedor(proveedor);

        const estado = this.generarCodigo();
        const estadoHash = this.generarHash(estado);

        const fechaExpiracion = new Date(
            Date.now() + 10 * 60 * 1000
        );

        await OAuthModel.crearEstado(
            estadoHash,
            proveedor,
            fechaExpiracion
        );

        return servicio.generarUrl(estado);
    }

    async callbackOAuth(proveedor, codigo, estado) {
        const servicio = this.obtenerProveedor(proveedor);

        if (
            typeof codigo !== 'string' ||
            typeof estado !== 'string' ||
            !codigo ||
            !estado
        ) {
            throw Object.assign(
                new Error('Codigo o estado invalido'),
                { status: 400 }
            );
        }

        const estadoValido = await OAuthModel.consumirEstado(
            this.generarHash(estado),
            proveedor
        );

        if (!estadoValido) {
            throw Object.assign(
                new Error('Estado invalido o expirado'),
                { status: 400 }
            );
        }

        const token = await servicio.obtenerToken(codigo);

        const usuario = await servicio.obtenerUsuario(token);

        return this.procesarUsuario(usuario);
    }

    async iniciarGoogle() {
        return this.iniciarOAuth('google');
    }

    async callbackGoogle(codigo, estado) {
        return this.callbackOAuth('google', codigo, estado);
    }

    async iniciarFacebook() {
        return this.iniciarOAuth('facebook');
    }

    async callbackFacebook(codigo, estado) {
        return this.callbackOAuth('facebook', codigo, estado);
    }

    async procesarUsuario(usuario) {

        const identidad = await OAuthModel.buscarIdentidad(
            usuario.proveedor,
            usuario.proveedorId
        );

        const correoConfiable =
            usuario.proveedor === 'google' &&
            (
                usuario.correo.endsWith('@gmail.com') ||
                usuario.correo.endsWith('@googlemail.com')
            );

        if (!identidad && !correoConfiable) {
            return this.solicitarVerificacion(usuario);
        }

        return sql.begin(async (db) => {
            return this.vincularCuenta(usuario, db);
        });
    }

    async solicitarVerificacion(usuario) {

        const solicitud = this.generarCodigo();

        const solicitudHash = this.generarHash(solicitud);

        const verificacion =
            await VerificationService.generarCodigo();

        await sql.begin(async (db) => {

            await db`
                SELECT pg_advisory_xact_lock(
                    hashtext(${usuario.proveedor + ':' + usuario.proveedorId})::bigint
                )
            `;

            await OAuthModel.invalidarVerificaciones(
                usuario.proveedor,
                usuario.proveedorId,
                db
            );

            await OAuthModel.crearVerificacion(
                usuario,
                solicitudHash,
                verificacion.codigoHash,
                verificacion.fechaExpiracion,
                db
            );
        });

        await EmailService.enviarVerificacion(
            usuario.nombre,
            usuario.correo,
            verificacion.codigo
        );

        const url = new URL(process.env.APP_REDIRECT_URL);

        url.searchParams.set('solicitud', solicitud);

        return url.toString();
    }

    async verificarCorreo(solicitud, codigo) {

        if (
            typeof solicitud !== 'string' ||
            !/^[a-f0-9]{64}$/.test(solicitud) ||
            typeof codigo !== 'string' ||
            !/^\d{6}$/.test(codigo)
        ) {
            throw Object.assign(
                new Error('Solicitud o codigo invalido'),
                { status: 400 }
            );
        }

        const solicitudHash = this.generarHash(solicitud);

        const resultado = await sql.begin(async (db) => {

            const verificacion =
                await OAuthModel.buscarVerificacion(
                    solicitudHash,
                    db
                );

            if (!verificacion || verificacion.usado) {
                return {
                    error: 'Solicitud invalida o utilizada'
                };
            }

            if (
                new Date(verificacion.fecha_expiracion) <= new Date()
            ) {
                return {
                    error: 'El codigo ha expirado'
                };
            }

            if (verificacion.intentos >= 5) {
                return {
                    error: 'Limite de intentos alcanzado'
                };
            }

            const codigoValido = await bcrypt.compare(
                codigo,
                verificacion.codigo_hash
            );

            if (!codigoValido) {

                await OAuthModel.aumentarIntentos(
                    verificacion.id,
                    db
                );

                return {
                    error: 'Codigo incorrecto'
                };
            }

            const usuario = {
                proveedor: verificacion.proveedor,
                proveedorId: verificacion.proveedor_id,
                nombre: verificacion.nombre,
                correo: verificacion.correo
            };

            const url = await this.vincularCuenta(
                usuario,
                db
            );

            await OAuthModel.marcarVerificacionUsada(
                verificacion.id,
                db
            );

            return { url };
        });

        if (resultado.error) {
            throw Object.assign(
                new Error(resultado.error),
                { status: 400 }
            );
        }

        const url = new URL(resultado.url);

        return {
            mensaje: 'Correo verificado correctamente',
            codigo: url.searchParams.get('code')
        };
    }

    async vincularCuenta(usuario, db) {

        await db`
            SELECT pg_advisory_xact_lock(
                hashtext(${usuario.correo})::bigint
            )
        `;

        const identidad = await OAuthModel.buscarIdentidad(
            usuario.proveedor,
            usuario.proveedorId,
            db
        );

        let cuenta;

        if (identidad) {

            cuenta = await CuentaModel.buscarPorId(
                identidad.cuenta_id,
                db
            );

        } else {

            cuenta = await CuentaModel.buscarPorCorreoBloqueado(
                usuario.correo,
                db
            );

            if (!cuenta) {

                cuenta = await CuentaModel.crearOAuth(
                    usuario.nombre.substring(0, 100),
                    usuario.correo,
                    db
                );

            } else if (!cuenta.verificado) {

                cuenta = await CuentaModel.verificarOAuth(
                    cuenta.id,
                    db
                );

                await VerificationModel.invalidarAnteriores(
                    cuenta.id,
                    db
                );
            }

            await OAuthModel.crearIdentidad(
                cuenta.id,
                usuario.proveedor,
                usuario.proveedorId,
                db
            );
        }

        if (!cuenta || !cuenta.verificado) {
            throw Object.assign(
                new Error('Cuenta no disponible'),
                { status: 403 }
            );
        }

        const codigo = this.generarCodigo();

        const codigoHash = this.generarHash(codigo);

        const fechaExpiracion = new Date(
            Date.now() + 5 * 60 * 1000
        );

        await OAuthModel.crearCodigo(
            cuenta.id,
            codigoHash,
            fechaExpiracion,
            db
        );

        const url = new URL(process.env.APP_REDIRECT_URL);

        url.searchParams.set('code', codigo);

        return url.toString();
    }

    async intercambiarCodigo(codigo) {

        if (
            typeof codigo !== 'string' ||
            !/^[a-f0-9]{64}$/.test(codigo)
        ) {
            throw Object.assign(
                new Error('Codigo invalido'),
                { status: 401 }
            );
        }

        const codigoHash = this.generarHash(codigo);

        return sql.begin(async (db) => {

            const resultado = await OAuthModel.consumirCodigo(
                codigoHash,
                db
            );

            if (!resultado) {
                throw Object.assign(
                    new Error('Codigo invalido, usado o expirado'),
                    { status: 401 }
                );
            }

            const cuenta = await CuentaModel.buscarPorId(
                resultado.cuenta_id,
                db
            );

            if (!cuenta || !cuenta.verificado) {
                throw Object.assign(
                    new Error('Cuenta no disponible'),
                    { status: 401 }
                );
            }

            const token = JwtService.generarToken(cuenta);

            return {
                mensaje: 'Inicio de sesion exitoso',
                token,
                cuenta
            };
        });
    }
}

module.exports = new OAuthService();