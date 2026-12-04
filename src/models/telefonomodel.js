const sql = require('../config/database');

class TelefonoModel {

    // Listar telefonos activos
    async listar() {
        return await sql`
            SELECT t.*
            FROM personal_management.telefono t
            INNER JOIN personal_management.usuario u
                ON t.usuario_id = u.id
            WHERE t.estado = 1
            AND u.estado = 1
            ORDER BY t.id
        `;
    }

    // Listar telefonos por usuario
    async buscarPorUsuario(usuarioId) {
        return await sql`
            SELECT t.*
            FROM personal_management.telefono t
            INNER JOIN personal_management.usuario u
                ON t.usuario_id = u.id
            WHERE t.usuario_id = ${usuarioId}
            AND t.estado = 1
            AND u.estado = 1
            ORDER BY t.id
        `;
    }

    // Registrar telefono
    async crear(telefono) {
        const [nuevoTelefono] = await sql`
            INSERT INTO personal_management.telefono (
                usuario_id,
                numero,
                tipo
            )
            SELECT
                u.id,
                ${telefono.numero},
                ${telefono.tipo}
            FROM personal_management.usuario u
            WHERE u.id = ${telefono.usuarioId}
            AND u.estado = 1
            RETURNING *
        `;

        return nuevoTelefono;
    }

    // Actualizar telefono
    async actualizar(id, telefono) {
        const [actualizado] = await sql`
            UPDATE personal_management.telefono t
            SET
                usuario_id = ${telefono.usuarioId},
                numero = ${telefono.numero},
                tipo = ${telefono.tipo}
            WHERE t.id = ${id}
            AND t.estado = 1
            AND EXISTS (
                SELECT 1
                FROM personal_management.usuario u
                WHERE u.id = t.usuario_id
                AND u.estado = 1
            )
            AND EXISTS (
                SELECT 1
                FROM personal_management.usuario u
                WHERE u.id = ${telefono.usuarioId}
                AND u.estado = 1
            )
            RETURNING *
        `;

        return actualizado;
    }

    // Eliminar telefono de forma logica
    async eliminar(id) {
        const [eliminado] = await sql`
            UPDATE personal_management.telefono t
            SET estado = 0
            WHERE t.id = ${id}
            AND t.estado = 1
            AND EXISTS (
                SELECT 1
                FROM personal_management.usuario u
                WHERE u.id = t.usuario_id
                AND u.estado = 1
            )
            RETURNING id
        `;

        return eliminado;
    }
}

module.exports = new TelefonoModel();