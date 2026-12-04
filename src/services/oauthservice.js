const crypto = require('crypto');
const sql = require('../config/database');
const OAuthModel = require('../models/oauthmodel');
const CuentaModel = require('../models/cuenta.model');
const VerificationModel = require('../models/verificationmodel');
const GoogleService = require('./googleservice');
const JwtService = require('./jwtservice');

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

    async iniciarGoogle() {
        const estado = this.generarCodigo();
        const estadoHash = this.generarHash(estado);

        const fechaExpiracion = new Date(
            Date.now() + 10 * 60 * 1000
        );

        await OAuthModel.crearEstado(
            estadoHash,
            'google',
            fechaExpiracion
        );

        return GoogleService.generarUrl(estado);
    }

    async callbackGoogle(codigo, estado) {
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

        const estadoHash = this.generarHash(estado);

        const estadoValido = await OAuthModel.consumirEstado(
            estadoHash,
            'google'
        );

        if (!estadoValido) {
            throw Object.assign(
                new Error('Estado invalido o expirado'),
                { status: 400 }
            );
        }

        const token = await GoogleService.obtenerToken(codigo);

        const usuario = await GoogleService.obtenerUsuario(token);

        return this.procesarUsuario(usuario);
    }

    async procesarUsuario(usuario) {
        const codigo = this.generarCodigo();
        const codigoHash = this.generarHash(codigo);

        const fechaExpiracion = new Date(
            Date.now() + 5 * 60 * 1000
        );

        await sql.begin(async (db) => {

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

            await OAuthModel.crearCodigo(
                cuenta.id,
                codigoHash,
                fechaExpiracion,
                db
            );
        });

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