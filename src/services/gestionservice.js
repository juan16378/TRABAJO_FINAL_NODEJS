class GestionService {

    // Consultar el microservicio de gestion
    async consultar(ruta, token) {

        let respuesta;

        try {
            respuesta = await fetch(
                `${process.env.GESTION_URL}${ruta}`,
                {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json'
                    },
                    signal: AbortSignal.timeout(90000)
                }
            );

        } catch (error) {
            throw Object.assign(
                new Error('Microservicio de gestion no disponible'),
                { status: 503 }
            );
        }

        // Validar respuesta
        if (!respuesta.ok) {

            if (respuesta.status === 401) {
                throw Object.assign(
                    new Error('Token invalido o expirado'),
                    { status: 401 }
                );
            }

            throw Object.assign(
                new Error('Error al consultar el microservicio de gestion'),
                { status: 502 }
            );
        }

        try {
            const datos = await respuesta.json();

            if (!Array.isArray(datos)) {
                throw new Error('Respuesta invalida');
            }

            return datos;

        } catch (error) {
            throw Object.assign(
                new Error('Respuesta invalida del microservicio de gestion'),
                { status: 502 }
            );
        }
    }

    // Obtener toda la informacion
    async obtenerInformacion(token) {

        const [usuarios, telefonos, perfiles] = await Promise.all([
            this.consultar('/api/usuarios', token),
            this.consultar('/api/telefonos', token),
            this.consultar('/api/perfiles-sociales', token)
        ]);

        return usuarios
            .filter(usuario => usuario.estado === 1)
            .map(usuario => ({
                ...usuario,

                telefonos: telefonos.filter(
                    telefono => telefono.usuario_id === usuario.id
                ),

                perfiles_sociales: perfiles.filter(
                    perfil => perfil.usuario_id === usuario.id
                )
            }));
    }
}

module.exports = new GestionService();