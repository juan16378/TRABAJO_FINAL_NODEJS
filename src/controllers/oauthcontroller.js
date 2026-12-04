const OAuthService = require('../services/oauthservice');

function opcionesCookie(proveedor) {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: `/api/auth/${proveedor}/callback`
    };
}

class OAuthController {

    async iniciarOAuth(proveedor, req, res, next) {
        try {
            const url = await OAuthService.iniciarOAuth(proveedor);

            const estado = new URL(url).searchParams.get('state');

            res.cookie(`${proveedor}_oauth_state`, estado, {
                ...opcionesCookie(proveedor),
                maxAge: 10 * 60 * 1000
            });

            res.set('Cache-Control', 'no-store');

            return res.redirect(url);

        } catch (error) {
            next(error);
        }
    }

    async callbackOAuth(proveedor, req, res, next) {
        try {
            const { code, state, error } = req.query;

            const estadoGuardado =
                req.cookies[`${proveedor}_oauth_state`];

            res.clearCookie(
                `${proveedor}_oauth_state`,
                opcionesCookie(proveedor)
            );

            if (error) {
                throw Object.assign(
                    new Error(`Autenticacion con ${proveedor} cancelada`),
                    { status: 400 }
                );
            }

            if (
                typeof state !== 'string' ||
                !estadoGuardado ||
                state !== estadoGuardado
            ) {
                throw Object.assign(
                    new Error('Estado de autenticacion invalido'),
                    { status: 400 }
                );
            }

            const url = await OAuthService.callbackOAuth(
                proveedor,
                code,
                state
            );

            res.set('Cache-Control', 'no-store');
            res.set('Referrer-Policy', 'no-referrer');

            return res.redirect(url);

        } catch (error) {
            next(error);
        }
    }

    async iniciarGoogle(req, res, next) {
        return OAuthController.prototype.iniciarOAuth(
            'google', req, res, next
        );
    }

    async callbackGoogle(req, res, next) {
        return OAuthController.prototype.callbackOAuth(
            'google', req, res, next
        );
    }

    async iniciarFacebook(req, res, next) {
        return OAuthController.prototype.iniciarOAuth(
            'facebook', req, res, next
        );
    }

    async callbackFacebook(req, res, next) {
        return OAuthController.prototype.callbackOAuth(
            'facebook', req, res, next
        );
    }

    // Verificar el correo antes de vincular la cuenta

    async verificarCorreo(req, res, next) {
        try {
            const { solicitud, codigo } = req.body || {};

            const resultado = await OAuthService.verificarCorreo(
                solicitud,
                codigo
            );

            res.set('Cache-Control', 'no-store');

            return res.status(200).json(resultado);

        } catch (error) {
            next(error);
        }
    }

    async intercambiarCodigo(req, res, next) {
        try {
            const { codigo } = req.body || {};

            const resultado =
                await OAuthService.intercambiarCodigo(codigo);

            res.set('Cache-Control', 'no-store');

            return res.status(200).json(resultado);

        } catch (error) {
            next(error);
        }
    }

    async resultado(req, res, next) {
        try {
            const { code, solicitud } = req.query;

            res.set('Cache-Control', 'no-store');
            res.set('Referrer-Policy', 'no-referrer');

            if (
                typeof solicitud === 'string' &&
                /^[a-f0-9]{64}$/.test(solicitud) &&
                code === undefined
            ) {
                return res.status(200).json({
                    mensaje: 'Se requiere verificar el correo',
                    solicitud: solicitud,
                    instrucciones: 'Ingresa el codigo enviado a tu correo'
                });
            }

            if (
                typeof code !== 'string' ||
                !/^[a-f0-9]{64}$/.test(code) ||
                solicitud !== undefined
            ) {
                throw Object.assign(
                    new Error('Codigo no disponible o invalido'),
                    { status: 400 }
                );
            }

            return res.status(200).json({
                mensaje: 'Autenticacion exitosa',
                codigo: code
            });

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new OAuthController();