const sql = require('../config/database');

class OAuthModel {

    async crearEstado(estadoHash, proveedor, fechaExpiracion) {
        const resultado = await sql`
            INSERT INTO authentication.oauth_estados
            (estado_hash, proveedor, fecha_expiracion)
            VALUES (${estadoHash}, ${proveedor}, ${fechaExpiracion})
            RETURNING id
        `;

        return resultado[0];
    }

    async consumirEstado(estadoHash, proveedor) {
        const resultado = await sql`
            UPDATE authentication.oauth_estados
            SET usado = true
            WHERE estado_hash = ${estadoHash}
            AND proveedor = ${proveedor}
            AND usado = false
            AND fecha_expiracion > NOW()
            RETURNING id
        `;

        return resultado[0];
    }

    async buscarIdentidad(proveedor, proveedorId, db = sql) {
        const resultado = await db`
            SELECT *
            FROM authentication.identidades
            WHERE proveedor = ${proveedor}
            AND proveedor_id = ${proveedorId}
        `;

        return resultado[0];
    }

    async crearIdentidad(cuentaId, proveedor, proveedorId, db = sql) {
        const resultado = await db`
            INSERT INTO authentication.identidades
            (cuenta_id, proveedor, proveedor_id)
            VALUES (${cuentaId}, ${proveedor}, ${proveedorId})
            RETURNING id
        `;

        return resultado[0];
    }

    async crearCodigo(cuentaId, codigoHash, fechaExpiracion, db = sql) {
        const resultado = await db`
            INSERT INTO authentication.oauth_codigos
            (cuenta_id, codigo_hash, fecha_expiracion)
            VALUES (${cuentaId}, ${codigoHash}, ${fechaExpiracion})
            RETURNING id
        `;

        return resultado[0];
    }

    async consumirCodigo(codigoHash, db = sql) {
        const resultado = await db`
            UPDATE authentication.oauth_codigos
            SET usado = true
            WHERE codigo_hash = ${codigoHash}
            AND usado = false
            AND fecha_expiracion > NOW()
            RETURNING cuenta_id
        `;

        return resultado[0];
    }

    // Verificacion del correo OAuth

    async crearVerificacion(
        usuario,
        solicitudHash,
        codigoHash,
        fechaExpiracion,
        db = sql
    ) {
        const resultado = await db`
            INSERT INTO authentication.oauth_verificaciones
            (
                proveedor,
                proveedor_id,
                nombre,
                correo,
                solicitud_hash,
                codigo_hash,
                fecha_expiracion
            )
            VALUES (
                ${usuario.proveedor},
                ${usuario.proveedorId},
                ${usuario.nombre.substring(0, 100)},
                ${usuario.correo},
                ${solicitudHash},
                ${codigoHash},
                ${fechaExpiracion}
            )
            RETURNING id
        `;

        return resultado[0];
    }

    async buscarVerificacion(solicitudHash, db = sql) {
        const resultado = await db`
            SELECT *
            FROM authentication.oauth_verificaciones
            WHERE solicitud_hash = ${solicitudHash}
            FOR UPDATE
        `;

        return resultado[0];
    }

    async aumentarIntentos(id, db = sql) {
        await db`
            UPDATE authentication.oauth_verificaciones
            SET intentos = intentos + 1
            WHERE id = ${id}
        `;
    }

    async marcarVerificacionUsada(id, db = sql) {
        await db`
            UPDATE authentication.oauth_verificaciones
            SET usado = true
            WHERE id = ${id}
        `;
    }

    async invalidarVerificaciones(proveedor, proveedorId, db = sql) {
        await db`
            UPDATE authentication.oauth_verificaciones
            SET usado = true
            WHERE proveedor = ${proveedor}
            AND proveedor_id = ${proveedorId}
            AND usado = false
        `;
    }
}

module.exports = new OAuthModel();