const sql = require('../config/database');

class UsuarioModel {

    // Listar usuarios activos
    async listar() {
        return await sql`
            SELECT
                id,
                nombre,
                apellido,
                TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
                ciudad,
                estado
            FROM personal_management.usuario
            WHERE estado = 1
            ORDER BY id
        `;
    }

    // Buscar usuario por ID
    async buscarPorId(id) {
        const [usuario] = await sql`
            SELECT
                id,
                nombre,
                apellido,
                TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
                ciudad,
                estado
            FROM personal_management.usuario
            WHERE id = ${id}
            AND estado = 1
        `;

        return usuario;
    }

    // Registrar usuario
    async crear(usuario) {
        const [nuevoUsuario] = await sql`
            INSERT INTO personal_management.usuario (
                nombre,
                apellido,
                fecha_nacimiento,
                ciudad
            )
            VALUES (
                ${usuario.nombre},
                ${usuario.apellido},
                ${usuario.fechaNacimiento},
                ${usuario.ciudad}
            )
            RETURNING
                id,
                nombre,
                apellido,
                TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
                ciudad,
                estado
        `;

        return nuevoUsuario;
    }

    // Actualizar usuario
    async actualizar(id, usuario) {
        const [usuarioActualizado] = await sql`
            UPDATE personal_management.usuario
            SET
                nombre = ${usuario.nombre},
                apellido = ${usuario.apellido},
                fecha_nacimiento = ${usuario.fechaNacimiento},
                ciudad = ${usuario.ciudad}
            WHERE id = ${id}
            AND estado = 1
            RETURNING
                id,
                nombre,
                apellido,
                TO_CHAR(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
                ciudad,
                estado
        `;

        return usuarioActualizado;
    }

    // Eliminar usuario de forma logica
    async eliminar(id) {
        const [usuarioEliminado] = await sql`
            UPDATE personal_management.usuario
            SET estado = 0
            WHERE id = ${id}
            AND estado = 1
            RETURNING id
        `;

        return usuarioEliminado;
    }

    // Consultar telefonos del usuario
    async buscarTelefonos(id) {
        return await sql`
            SELECT *
            FROM personal_management.telefono
            WHERE usuario_id = ${id}
            AND estado = 1
            ORDER BY id
        `;
    }

    // Consultar perfiles sociales del usuario
    async buscarPerfiles(id) {
        return await sql`
            SELECT
                ps.usuario_id,
                ps.red_social_id,
                rs.nombre AS red_social,
                ps.url_perfil
            FROM personal_management.perfil_social ps
            INNER JOIN personal_management.red_social rs
                ON ps.red_social_id = rs.id
            WHERE ps.usuario_id = ${id}
            ORDER BY ps.red_social_id
        `;
    }
}

module.exports = new UsuarioModel();