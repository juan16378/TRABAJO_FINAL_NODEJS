const OAuthService = require('../services/oauthservice');

// Configuracion de seguridad de las cookies.
function opcionesCookie(proveedor) {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: `/api/auth/${proveedor}/callback`
    };
}

class OAuthController {

    // Iniciar autenticacion social.
    async iniciarOAuth(proveedor, req, res, next) {
        try {

            const { code_challenge, plataforma } = req.query;

            const url = await OAuthService.iniciarOAuth(
                proveedor,
                code_challenge,
                plataforma
            );

            const estado = new URL(url).searchParams.get('state');

            res.cookie(`${proveedor}_oauth_state`, estado, {
                ...opcionesCookie(proveedor),
                maxAge: 10 * 60 * 1000
            });

            res.set('Cache-Control', 'no-store');
            res.set('Referrer-Policy', 'no-referrer');

            return res.redirect(url);

        } catch (error) {
            next(error);
        }
    }

    // Procesar la respuesta de Google o Facebook.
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
                    new Error(
                        `Autenticacion con ${proveedor} cancelada`
                    ),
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

    // Iniciar sesion con Google.
    async iniciarGoogle(req, res, next) {

        return OAuthController.prototype.iniciarOAuth(
            'google',
            req,
            res,
            next
        );
    }

    // Recibir respuesta de Google.
    async callbackGoogle(req, res, next) {

        return OAuthController.prototype.callbackOAuth(
            'google',
            req,
            res,
            next
        );
    }

    // Iniciar sesion con Facebook.
    async iniciarFacebook(req, res, next) {

        return OAuthController.prototype.iniciarOAuth(
            'facebook',
            req,
            res,
            next
        );
    }

    // Recibir respuesta de Facebook.
    async callbackFacebook(req, res, next) {

        return OAuthController.prototype.callbackOAuth(
            'facebook',
            req,
            res,
            next
        );
    }

    // Verificar el correo de una cuenta social.
    async verificarCorreo(req, res, next) {
        try {

            const {
                solicitud,
                codigo,
                code_verifier
            } = req.body || {};

            const resultado = await OAuthService.verificarCorreo(
                solicitud,
                codigo,
                code_verifier
            );

            res.set('Cache-Control', 'no-store');

            return res.status(200).json(resultado);

        } catch (error) {
            next(error);
        }
    }

    // Intercambiar el codigo temporal por un JWT.
    async intercambiarCodigo(req, res, next) {
        try {

            const {
                codigo,
                code_verifier
            } = req.body || {};

            const resultado =
                await OAuthService.intercambiarCodigo(
                    codigo,
                    code_verifier
                );

            res.set('Cache-Control', 'no-store');

            return res.status(200).json(resultado);

        } catch (error) {
            next(error);
        }
    }

    // Informar que el retorno se realiza desde la aplicacion.
    async resultado(req, res) {

        res.set('Cache-Control', 'no-store');
        res.set('Referrer-Policy', 'no-referrer');

        return res.status(400).json({
            error: 'Inicia la autenticacion desde la aplicacion'
        });
    }
}

module.exports = new OAuthController();