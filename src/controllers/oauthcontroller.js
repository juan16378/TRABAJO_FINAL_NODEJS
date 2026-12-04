const OAuthService = require('../services/oauthservice');

const opcionesCookie = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth/google/callback'
};

class OAuthController {

    async iniciarGoogle(req, res, next) {
        try {
            const url = await OAuthService.iniciarGoogle();

            const estado = new URL(url).searchParams.get('state');

            res.cookie('google_oauth_state', estado, {
                ...opcionesCookie,
                maxAge: 10 * 60 * 1000
            });

            res.set('Cache-Control', 'no-store');

            return res.redirect(url);

        } catch (error) {
            next(error);
        }
    }

    async callbackGoogle(req, res, next) {
        try {
            const { code, state, error } = req.query;

            const estadoGuardado = req.cookies.google_oauth_state;

            res.clearCookie('google_oauth_state', opcionesCookie);

            if (error) {
                throw Object.assign(
                    new Error('Autenticacion con Google cancelada'),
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

            const url = await OAuthService.callbackGoogle(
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

    async intercambiarCodigo(req, res, next) {
        try {
            const { codigo } = req.body || {};

            const resultado = await OAuthService.intercambiarCodigo(
                codigo
            );

            res.set('Cache-Control', 'no-store');

            return res.status(200).json(resultado);

        } catch (error) {
            next(error);
        }
    }

    async resultado(req, res, next) {
        try {
            const { code } = req.query;

            if (
                typeof code !== 'string' ||
                !/^[a-f0-9]{64}$/.test(code)
            ) {
                throw Object.assign(
                    new Error('Codigo no disponible o invalido'),
                    { status: 400 }
                );
            }

            res.set('Cache-Control', 'no-store');
            res.set('Referrer-Policy', 'no-referrer');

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