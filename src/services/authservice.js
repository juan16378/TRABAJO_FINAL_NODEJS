import { AUTH_URL } from '../config/api';

// Realizar solicitudes al microservicio de autenticacion.
async function solicitar(ruta, cuerpo) {

    const respuesta = await fetch(`${AUTH_URL}${ruta}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(cuerpo)
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            datos.error || 'Error en la solicitud'
        );
    }

    return datos;
}

// Iniciar sesion tradicional.
export function login(correo, password) {

    return solicitar('/api/auth/login', {
        correo,
        password
    });
}

// Registrar una cuenta.
export function registrar(nombre, correo, password) {

    return solicitar('/api/auth/registro', {
        nombre,
        correo,
        password
    });
}

// Verificar una cuenta.
export function verificar(correo, codigo) {

    return solicitar('/api/auth/verificar', {
        correo,
        codigo
    });
}

// Reenviar el codigo de verificacion.
export function reenviarCodigo(correo) {

    return solicitar('/api/auth/reenviar-verificacion', {
        correo
    });
}

// Verificar el correo de una cuenta social.
export function verificarCorreoOAuth(
    solicitud,
    codigo,
    codeVerifier
) {

    return solicitar('/api/auth/oauth/verificar-correo', {
        solicitud,
        codigo,
        code_verifier: codeVerifier
    });
}

// Intercambiar el codigo temporal por un JWT.
export function intercambiarCodigoOAuth(
    codigo,
    codeVerifier
) {

    return solicitar('/api/auth/oauth/token', {
        codigo,
        code_verifier: codeVerifier
    });
}

// Consultar el perfil del usuario autenticado.
export async function obtenerPerfil(token) {

    const respuesta = await fetch(
        `${AUTH_URL}/api/auth/perfil`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            datos.error || 'Error al consultar el perfil'
        );
    }

    return datos;
}