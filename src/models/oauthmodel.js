const sql = require('../config/database');

class OAuthModel {

    // Crear un estado de autenticacion.
    async crearEstado(
        estadoHash,
        proveedor,
        fechaExpiracion,
        codeChallenge,
        plataforma
    ) {
        const resultado = await sql`
            INSERT INTO authentication.oauth_mobile_estados (
                estado_hash,
                proveedor,
                fecha_expiracion,
                code_challenge,
                plataforma
            )
            VALUES (
                ${estadoHash},
                ${proveedor},
                ${fechaExpiracion},
                ${codeChallenge},
                ${plataforma}
            )
            RETURNING id
        `;

        return resultado[0];
    }

    // Validar y consumir el estado de autenticacion.
    async consumirEstado(estadoHash, proveedor) {
        const resultado = await sql`
            UPDATE authentication.oauth_mobile_estados
            SET usado = true
            WHERE estado_hash = ${estadoHash}
            AND proveedor = ${proveedor}
            AND usado = false
            AND fecha_expiracion > NOW()
            RETURNING id, code_challenge, plataforma
        `;

        return resultado[0];
    }

    // Buscar una identidad vinculada.
    async buscarIdentidad(proveedor, proveedorId, db = sql) {
        const resultado = await db`
            SELECT *
            FROM authentication.identidades
            WHERE proveedor = ${proveedor}
            AND proveedor_id = ${proveedorId}
        `;

        return resultado[0];
    }

    // Vincular una identidad con una cuenta.
    async crearIdentidad(
        cuentaId,
        proveedor,
        proveedorId,
        db = sql
    ) {
        const resultado = await db`
            INSERT INTO authentication.identidades (
                cuenta_id,
                proveedor,
                proveedor_id
            )
            VALUES (
                ${cuentaId},
                ${proveedor},
                ${proveedorId}
            )
            RETURNING id
        `;

        return resultado[0];
    }

    // Crear un codigo temporal de autenticacion.
    async crearCodigo(
        cuentaId,
        codigoHash,
        fechaExpiracion,
        codeChallenge,
        db = sql
    ) {
        const resultado = await db`
            INSERT INTO authentication.oauth_mobile_codigos (
                cuenta_id,
                codigo_hash,
                fecha_expiracion,
                code_challenge
            )
            VALUES (
                ${cuentaId},
                ${codigoHash},
                ${fechaExpiracion},
                ${codeChallenge}
            )
            RETURNING id
        `;

        return resultado[0];
    }

    // Consumir el codigo si la validacion PKCE es correcta.
    async consumirCodigo(
        codigoHash,
        codeChallenge,
        db = sql
    ) {
        const resultado = await db`
            UPDATE authentication.oauth_mobile_codigos
            SET usado = true
            WHERE codigo_hash = ${codigoHash}
            AND code_challenge = ${codeChallenge}
            AND usado = false
            AND fecha_expiracion > NOW()
            RETURNING cuenta_id
        `;

        return resultado[0];
    }

    // Crear una solicitud de verificacion del correo.
    async crearVerificacion(
        usuario,
        solicitudHash,
        codigoHash,
        fechaExpiracion,
        codeChallenge,
        plataforma,
        db = sql
    ) {
        const resultado = await db`
            INSERT INTO authentication.oauth_mobile_verificaciones (
                proveedor,
                proveedor_id,
                nombre,
                correo,
                solicitud_hash,
                codigo_hash,
                fecha_expiracion,
                code_challenge,
                plataforma
            )
            VALUES (
                ${usuario.proveedor},
                ${usuario.proveedorId},
                ${usuario.nombre.substring(0, 100)},
                ${usuario.correo},
                ${solicitudHash},
                ${codigoHash},
                ${fechaExpiracion},
                ${codeChallenge},
                ${plataforma}
            )
            RETURNING id
        `;

        return resultado[0];
    }

    // Buscar y bloquear una solicitud de verificacion.
    async buscarVerificacion(
        solicitudHash,
        codeChallenge,
        db = sql
    ) {
        const resultado = await db`
            SELECT *
            FROM authentication.oauth_mobile_verificaciones
            WHERE solicitud_hash = ${solicitudHash}
            AND code_challenge = ${codeChallenge}
            FOR UPDATE
        `;

        return resultado[0];
    }

    // Aumentar los intentos de verificacion.
    async aumentarIntentos(id, db = sql) {
        await db`
            UPDATE authentication.oauth_mobile_verificaciones
            SET intentos = intentos + 1
            WHERE id = ${id}
        `;
    }

    // Marcar una verificacion como utilizada.
    async marcarVerificacionUsada(id, db = sql) {
        await db`
            UPDATE authentication.oauth_mobile_verificaciones
            SET usado = true
            WHERE id = ${id}
        `;
    }

    // Invalidar solicitudes anteriores.
    async invalidarVerificaciones(
        proveedor,
        proveedorId,
        db = sql
    ) {
        await db`
            UPDATE authentication.oauth_mobile_verificaciones
            SET usado = true
            WHERE proveedor = ${proveedor}
            AND proveedor_id = ${proveedorId}
            AND usado = false
        `;
    }
}

module.exports = new OAuthModel();