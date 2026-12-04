class GoogleService {

    generarUrl(estado) {
        const parametros = new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID,
            redirect_uri: process.env.GOOGLE_REDIRECT_URI,
            response_type: 'code',
            scope: 'openid email profile',
            state: estado,
            prompt: 'select_account'
        });

        return `https://accounts.google.com/o/oauth2/v2/auth?${parametros}`;
    }

    async obtenerToken(codigo) {
        try {
            const respuesta = await fetch(
                'https://oauth2.googleapis.com/token',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: new URLSearchParams({
                        code: codigo,
                        client_id: process.env.GOOGLE_CLIENT_ID,
                        client_secret: process.env.GOOGLE_CLIENT_SECRET,
                        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
                        grant_type: 'authorization_code'
                    }),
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
                new Error('No se pudo obtener el token de Google'),
                { status: 502 }
            );
        }
    }

    async obtenerUsuario(token) {
        try {
            const respuesta = await fetch(
                'https://openidconnect.googleapis.com/v1/userinfo',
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

            if (!datos.sub || !datos.email ||
                datos.email_verified !== true) {
                throw Object.assign(
                    new Error('Google no proporciono un correo verificado'),
                    { status: 400 }
                );
            }

            return {
                proveedor: 'google',
                proveedorId: datos.sub,
                nombre: datos.name || datos.email,
                correo: datos.email.trim().toLowerCase()
            };

        } catch (error) {
            if (error.status === 400) {
                throw error;
            }

            throw Object.assign(
                new Error('No se pudo consultar el usuario de Google'),
                { status: 502 }
            );
        }
    }
}

module.exports = new GoogleService();