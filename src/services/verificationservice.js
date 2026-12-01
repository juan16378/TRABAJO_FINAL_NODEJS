const crypto = require('crypto');
const bcrypt = require('bcryptjs');

class VerificationService {

    async generarCodigo() {

        // Generar código de 6 dígitos
        const codigo = crypto.randomInt(100000, 1000000).toString();

        // Proteger el código
        const codigoHash = await bcrypt.hash(codigo, 10);

        // Establecer fecha de expiración
        const fechaExpiracion = new Date(
            Date.now() + 15 * 60 * 1000
        );

        return {
            codigo,
            codigoHash,
            fechaExpiracion
        };
    }
}

module.exports = new VerificationService();