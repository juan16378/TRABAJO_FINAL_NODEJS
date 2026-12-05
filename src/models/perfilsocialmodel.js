const sql = require('../config/database');

class PerfilSocialModel {

    // Listar perfiles sociales
    async listar() {
        return await sql`
            SELECT
                ps.usuario_id,
                ps.red_social_id,
                rs.nombre AS red_social,
                ps.url_perfil
            FROM personal_management.perfil_social ps
            INNER JOIN personal_management.usuario u
                ON ps.usuario_id = u.id
            INNER JOIN personal_management.red_social rs
                ON ps.red_social_id = rs.id
            WHERE u.estado = 1
            ORDER BY ps.usuario_id, ps.red_social_id
        `;
    }

    // Consultar perfiles por usuario
    async buscarPorUsuario(usuarioId) {
        return await sql`
            SELECT
                ps.usuario_id,
                ps.red_social_id,
                rs.nombre AS red_social,
                ps.url_perfil
            FROM personal_management.perfil_social ps
            INNER JOIN personal_management.usuario u
                ON ps.usuario_id = u.id
            INNER JOIN personal_management.red_social rs
                ON ps.red_social_id = rs.id
            WHERE ps.usuario_id = ${usuarioId}
            AND u.estado = 1
            ORDER BY ps.red_social_id
        `;
    }

    // Buscar un perfil especifico
    async buscarPorId(redSocialId, usuarioId) {
        const [perfil] = await sql`
            SELECT ps.*
            FROM personal_management.perfil_social ps
            INNER JOIN personal_management.usuario u
                ON ps.usuario_id = u.id
            WHERE ps.red_social_id = ${redSocialId}
            AND ps.usuario_id = ${usuarioId}
            AND u.estado = 1
        `;

        return perfil;
    }

    // Registrar perfil social
    async crear(perfil) {
        const [nuevoPerfil] = await sql`
            INSERT INTO personal_management.perfil_social (
                usuario_id,
                red_social_id,
                url_perfil
            )
            SELECT
                u.id,
                rs.id,
                ${perfil.urlPerfil}
            FROM personal_management.usuario u
            CROSS JOIN personal_management.red_social rs
            WHERE u.id = ${perfil.usuarioId}
            AND rs.id = ${perfil.redSocialId}
            AND u.estado = 1
            RETURNING *
        `;

        return nuevoPerfil;
    }

    // Actualizar URL del perfil
    async actualizar(redSocialId, usuarioId, perfil) {
        const [actualizado] = await sql`
            UPDATE personal_management.perfil_social ps
            SET url_perfil = ${perfil.urlPerfil}
            WHERE ps.red_social_id = ${redSocialId}
            AND ps.usuario_id = ${usuarioId}
            AND EXISTS (
                SELECT 1
                FROM personal_management.usuario u
                WHERE u.id = ps.usuario_id
                AND u.estado = 1
            )
            RETURNING *
        `;

        return actualizado;
    }

    // Eliminar perfil social
    async eliminar(redSocialId, usuarioId) {
        const [eliminado] = await sql`
            DELETE FROM personal_management.perfil_social ps
            WHERE ps.red_social_id = ${redSocialId}
            AND ps.usuario_id = ${usuarioId}
            AND EXISTS (
                SELECT 1
                FROM personal_management.usuario u
                WHERE u.id = ps.usuario_id
                AND u.estado = 1
            )
            RETURNING *
        `;

        return eliminado;
    }
}

module.exports = new PerfilSocialModel();