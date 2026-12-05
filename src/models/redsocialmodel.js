const sql = require('../config/database');

class RedSocialModel {

    // Listar redes sociales
    async listar() {
        return await sql`
            SELECT *
            FROM personal_management.red_social
            ORDER BY id
        `;
    }

    // Buscar red social por ID
    async buscarPorId(id) {
        const [redSocial] = await sql`
            SELECT *
            FROM personal_management.red_social
            WHERE id = ${id}
        `;

        return redSocial;
    }

    // Buscar red social por nombre
    async buscarPorNombre(nombre) {
        const [redSocial] = await sql`
            SELECT *
            FROM personal_management.red_social
            WHERE LOWER(nombre) = LOWER(${nombre})
        `;

        return redSocial;
    }

    // Registrar red social
    async crear(redSocial) {
        const [nuevaRed] = await sql`
            INSERT INTO personal_management.red_social (
                nombre
            )
            VALUES (
                ${redSocial.nombre}
            )
            RETURNING *
        `;

        return nuevaRed;
    }

    // Actualizar red social
    async actualizar(id, redSocial) {
        const [actualizada] = await sql`
            UPDATE personal_management.red_social
            SET nombre = ${redSocial.nombre}
            WHERE id = ${id}
            RETURNING *
        `;

        return actualizada;
    }

    // Comprobar perfiles asociados
    async tienePerfiles(id) {
        const [resultado] = await sql`
            SELECT EXISTS (
                SELECT 1
                FROM personal_management.perfil_social
                WHERE red_social_id = ${id}
            ) AS existe
        `;

        return resultado.existe;
    }

    // Eliminar red social
    async eliminar(id) {
        const [eliminada] = await sql`
            DELETE FROM personal_management.red_social
            WHERE id = ${id}
            RETURNING id
        `;

        return eliminada;
    }
}

module.exports = new RedSocialModel();