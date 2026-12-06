import { solicitarGestion } from './gestionservice';

// Listar todos los telefonos.
export function listarTelefonos(token) {

    return solicitarGestion(
        '/api/telefonos',
        token
    );
}

// Consultar los telefonos de un usuario.
export function listarTelefonosUsuario(token, usuarioId) {

    return solicitarGestion(
        `/api/telefonos/usuario/${usuarioId}`,
        token
    );
}

// Registrar un telefono.
export function crearTelefono(token, telefono) {

    return solicitarGestion(
        '/api/telefonos',
        token,
        'POST',
        telefono
    );
}

// Actualizar un telefono.
export function actualizarTelefono(token, id, telefono) {

    return solicitarGestion(
        `/api/telefonos/${id}`,
        token,
        'PUT',
        telefono
    );
}

// Eliminar un telefono.
export function eliminarTelefono(token, id) {

    return solicitarGestion(
        `/api/telefonos/${id}`,
        token,
        'DELETE'
    );
}