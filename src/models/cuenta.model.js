const sql = require('../config/database');

class CuentaModel {

    // Buscar cuenta por correo
    async buscarPorCorreo(correo, db = sql) {
        const resultado = await db`
            SELECT *
            FROM authentication.cuentas
            WHERE correo = ${correo}
        `;

        return resultado[0];
    }

    // Buscar y bloquear temporalmente la cuenta
    async buscarPorCorreoBloqueado(correo, db) {
        const resultado = await db`
            SELECT *
            FROM authentication.cuentas
            WHERE correo = ${correo}
            FOR UPDATE
        `;

        return resultado[0];
    }

    // Buscar cuenta por ID
    async buscarPorId(id, db = sql) {
        const resultado = await db`
            SELECT id, nombre, correo, verificado, fecha_creacion
            FROM authentication.cuentas
            WHERE id = ${id}
        `;

        return resultado[0];
    }

    // Crear cuenta
    async crear(nombre, correo, passwordHash, db = sql) {
        const resultado = await db`
            INSERT INTO authentication.cuentas
            (nombre, correo, password_hash)
            VALUES (${nombre}, ${correo}, ${passwordHash})
            RETURNING id, nombre, correo, verificado
        `;

        return resultado[0];
    }

    // Verificar cuenta
    async verificar(id, db = sql) {
        const resultado = await db`
            UPDATE authentication.cuentas
            SET verificado = true
            WHERE id = ${id}
            RETURNING id, nombre, correo, verificado
        `;

        return resultado[0];
    }
}

module.exports = new CuentaModel();