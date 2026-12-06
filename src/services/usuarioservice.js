import { solicitarGestion } from './gestionservice';

// Listar todos los usuarios.
export function listarUsuarios(token) {

    return solicitarGestion(
        '/api/usuarios',
        token
    );
}

// Consultar un usuario por su ID.
export function consultarUsuario(token, id) {

    return solicitarGestion(
        `/api/usuarios/${id}`,
        token
    );
}

// Registrar un nuevo usuario.
export function crearUsuario(token, usuario) {

    return solicitarGestion(
        '/api/usuarios',
        token,
        'POST',
        usuario
    );
}

// Actualizar la informacion de un usuario.
export function actualizarUsuario(token, id, usuario) {

    return solicitarGestion(
        `/api/usuarios/${id}`,
        token,
        'PUT',
        usuario
    );
}

// Eliminar un usuario.
export function eliminarUsuario(token, id) {

    return solicitarGestion(
        `/api/usuarios/${id}`,
        token,
        'DELETE'
    );
}