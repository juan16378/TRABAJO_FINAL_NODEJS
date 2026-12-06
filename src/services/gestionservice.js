import { GESTION_URL } from '../config/api';

// Realizar solicitudes al microservicio de gestion.
export async function solicitarGestion(
    ruta,
    token,
    metodo = 'GET',
    cuerpo = null
) {

    if (!GESTION_URL) {
        throw new Error('Falta configurar la URL de gestion');
    }

    if (!token) {
        throw new Error('No existe una sesion activa');
    }

    const opciones = {
        method: metodo,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        }
    };

    // Agregar el cuerpo cuando sea necesario.
    if (cuerpo !== null) {

        opciones.body = JSON.stringify(cuerpo);
    }

    const respuesta = await fetch(
        `${GESTION_URL}${ruta}`,
        opciones
    );

    const texto = await respuesta.text();

    let datos = null;

    if (texto) {

        try {

            datos = JSON.parse(texto);

        } catch {

            throw new Error('Respuesta no valida del servidor');
        }
    }

    // Validar si la sesion sigue activa.
    if (respuesta.status === 401) {

        const error = new Error(
            'Tu sesion ha expirado. Inicia sesion nuevamente.'
        );

        error.status = 401;

        throw error;
    }

    // Controlar los errores del microservicio.
    if (!respuesta.ok) {

        const error = new Error(
            datos?.error || 'Error en la solicitud'
        );

        error.status = respuesta.status;

        throw error;
    }

    return datos;
}