import { AUTH_URL } from '../config/api';

// Función para realizar solicitudes al backend.
async function solicitar(ruta, cuerpo) {

    const respuesta = await fetch(`${AUTH_URL}${ruta}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(cuerpo),
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.error || 'Error en la solicitud');
    }

    return datos;
}

// Iniciar sesión.
export function login(correo, password) {
    return solicitar('/api/auth/login', {
        correo,
        password,
    });
}

// Registrar una cuenta.
export function registrar(nombre, correo, password) {
    return solicitar('/api/auth/registro', {
        nombre,
        correo,
        password,
    });
}

// Verificar el correo electrónico.
export function verificar(correo, codigo) {
    return solicitar('/api/auth/verificar', {
        correo,
        codigo,
    });
}

// Reenviar el código de verificación.
export function reenviarCodigo(correo) {
    return solicitar('/api/auth/reenviar-verificacion', {
        correo,
    });
}