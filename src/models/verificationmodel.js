const sql = require('../config/database');

class VerificationModel {

    // Crear código de verificación
    async crear(cuentaId, codigoHash, fechaExpiracion, db = sql) {
        const resultado = await db`
            INSERT INTO authentication.verificaciones
            (cuenta_id, codigo_hash, fecha_expiracion)
            VALUES (${cuentaId}, ${codigoHash}, ${fechaExpiracion})
            RETURNING id
        `;

        return resultado[0];
    }

    // Buscar último código
    async buscarUltimo(cuentaId, db = sql) {
        const resultado = await db`
            SELECT *
            FROM authentication.verificaciones
            WHERE cuenta_id = ${cuentaId}
            ORDER BY id DESC
            LIMIT 1
            FOR UPDATE
        `;

        return resultado[0];
    }

    // Aumentar intentos
    async aumentarIntentos(id, db = sql) {
        await db`
            UPDATE authentication.verificaciones
            SET intentos = intentos + 1
            WHERE id = ${id}
        `;
    }

    // Marcar código como utilizado
    async marcarUsado(id, db = sql) {
        await db`
            UPDATE authentication.verificaciones
            SET usado = true
            WHERE id = ${id}
        `;
    }

    // Invalidar códigos anteriores
    async invalidarAnteriores(cuentaId, db = sql) {
        await db`
            UPDATE authentication.verificaciones
            SET usado = true
            WHERE cuenta_id = ${cuentaId}
            AND usado = false
        `;
    }
}

module.exports = new VerificationModel();