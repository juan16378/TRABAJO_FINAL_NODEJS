import { solicitarGestion } from './gestionservice';

// Listar todos los perfiles sociales.
export function listarPerfiles(token) {

    return solicitarGestion(
        '/api/perfiles-sociales',
        token
    );
}

// Consultar los perfiles de un usuario.
export function listarPerfilesUsuario(token, usuarioId) {

    return solicitarGestion(
        `/api/perfiles-sociales/usuario/${usuarioId}`,
        token
    );
}

// Registrar un perfil social.
export function crearPerfil(token, perfil) {

    return solicitarGestion(
        '/api/perfiles-sociales',
        token,
        'POST',
        perfil
    );
}

// Actualizar el enlace de un perfil social.
export function actualizarPerfil(token, redSocialId, usuarioId, perfil) {

    return solicitarGestion(
        `/api/perfiles-sociales/${redSocialId}/${usuarioId}`,
        token,
        'PUT',
        perfil
    );
}

// Eliminar un perfil social.
export function eliminarPerfil(token, redSocialId, usuarioId) {

    return solicitarGestion(
        `/api/perfiles-sociales/${redSocialId}/${usuarioId}`,
        token,
        'DELETE'
    );
}