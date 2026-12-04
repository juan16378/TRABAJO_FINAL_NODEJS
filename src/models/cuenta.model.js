const sql = require('../config/database');

class CuentaModel {

    async buscarPorCorreo(correo, db = sql) {
        const resultado = await db`
            SELECT *
            FROM authentication.cuentas
            WHERE correo = ${correo}
        `;

        return resultado[0];
    }

    async buscarPorCorreoBloqueado(correo, db) {
        const resultado = await db`
            SELECT *
            FROM authentication.cuentas
            WHERE correo = ${correo}
            FOR UPDATE
        `;

        return resultado[0];
    }

    async buscarPorId(id, db = sql) {
        const resultado = await db`
            SELECT id, nombre, correo, verificado, fecha_creacion
            FROM authentication.cuentas
            WHERE id = ${id}
        `;

        return resultado[0];
    }

    async crear(nombre, correo, passwordHash, db = sql) {
        const resultado = await db`
            INSERT INTO authentication.cuentas
            (nombre, correo, password_hash)
            VALUES (${nombre}, ${correo}, ${passwordHash})
            RETURNING id, nombre, correo, verificado
        `;

        return resultado[0];
    }

    async verificar(id, db = sql) {
        const resultado = await db`
            UPDATE authentication.cuentas
            SET verificado = true
            WHERE id = ${id}
            RETURNING id, nombre, correo, verificado
        `;

        return resultado[0];
    }

    async crearOAuth(nombre, correo, db = sql) {
        const resultado = await db`
            INSERT INTO authentication.cuentas
            (nombre, correo, password_hash, verificado)
            VALUES (${nombre}, ${correo}, NULL, true)
            RETURNING id, nombre, correo, verificado
        `;

        return resultado[0];
    }

    async verificarOAuth(id, db = sql) {
        const resultado = await db`
            UPDATE authentication.cuentas
            SET verificado = true,
                password_hash = NULL
            WHERE id = ${id}
            AND verificado = false
            RETURNING id, nombre, correo, verificado
        `;

        return resultado[0];
    }
}

module.exports = new CuentaModel();