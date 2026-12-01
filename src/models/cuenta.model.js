const sql = require('../config/database');

class CuentaModel {

    async buscarPorCorreo(correo) {
        const resultado = await sql`
            SELECT *
            FROM authentication.cuentas
            WHERE correo = ${correo}
        `;

        return resultado[0];
    }

    async crear(nombre, correo, passwordHash) {
        const resultado = await sql`
            INSERT INTO authentication.cuentas
            (nombre, correo, password_hash)
            VALUES (${nombre}, ${correo}, ${passwordHash})
            RETURNING id, nombre, correo, verificado
        `;

        return resultado[0];
    }
}

module.exports = new CuentaModel();