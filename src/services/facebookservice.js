const crypto = require('crypto');

class FacebookService {

    generarUrl(estado) {
        const parametros = new URLSearchParams({
            client_id: process.env.FACEBOOK_APP_ID,
            redirect_uri: process.env.FACEBOOK_REDIRECT_URI,
            response_type: 'code',
            scope: 'email,public_profile',
            state: estado
        });

        return `https://www.facebook.com/v25.0/dialog/oauth?${parametros}`;
    }

    async obtenerToken(codigo) {
        try {
            const parametros = new URLSearchParams({
                client_id: process.env.FACEBOOK_APP_ID,
                client_secret: process.env.FACEBOOK_APP_SECRET,
                redirect_uri: process.env.FACEBOOK_REDIRECT_URI,
                code: codigo
            });

            const respuesta = await fetch(
                `https://graph.facebook.com/v25.0/oauth/access_token?${parametros}`,
                {
                    signal: AbortSignal.timeout(15000)
                }
            );

            if (!respuesta.ok) {
                throw new Error('Error al obtener el token');
            }

            const datos = await respuesta.json();

            if (!datos.access_token) {
                throw new Error('Token no disponible');
            }

            return datos.access_token;

        } catch (error) {
            throw Object.assign(
                new Error('No se pudo obtener el token de Facebook'),
                { status: 502 }
            );
        }
    }

    async obtenerUsuario(token) {
        try {
            const prueba = crypto
                .createHmac('sha256', process.env.FACEBOOK_APP_SECRET)
                .update(token)
                .digest('hex');

            const parametros = new URLSearchParams({
                fields: 'id,name,email',
                appsecret_proof: prueba
            });

            const respuesta = await fetch(
                `https://graph.facebook.com/v25.0/me?${parametros}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    signal: AbortSignal.timeout(15000)
                }
            );

            if (!respuesta.ok) {
                throw new Error('Error al consultar el usuario');
            }

            const datos = await respuesta.json();

            if (!datos.id || !datos.email) {
                throw Object.assign(
                    new Error('Facebook no proporciono un correo electronico'),
                    { status: 400 }
                );
            }

            return {
                proveedor: 'facebook',
                proveedorId: datos.id,
                nombre: datos.name || datos.email,
                correo: datos.email.trim().toLowerCase()
            };

        } catch (error) {
            if (error.status === 400) {
                throw error;
            }

            throw Object.assign(
                new Error('No se pudo consultar el usuario de Facebook'),
                { status: 502 }
            );
        }
    }
}

module.exports = new FacebookService();