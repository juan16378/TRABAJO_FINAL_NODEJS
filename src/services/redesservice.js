import { solicitarGestion } from './gestionservice';

// Listar todas las redes sociales.
export function listarRedes(token) {

    return solicitarGestion(
        '/api/redes-sociales',
        token
    );
}

// Registrar una red social.
export function crearRed(token, red) {

    return solicitarGestion(
        '/api/redes-sociales',
        token,
        'POST',
        red
    );
}

// Actualizar una red social.
export function actualizarRed(token, id, red) {

    return solicitarGestion(
        `/api/redes-sociales/${id}`,
        token,
        'PUT',
        red
    );
}

// Eliminar una red social.
export function eliminarRed(token, id) {

    return solicitarGestion(
        `/api/redes-sociales/${id}`,
        token,
        'DELETE'
    );
}