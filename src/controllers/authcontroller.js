const AuthService = require('../services/authservice');

class AuthController {

    // REGISTRAR CUENTA
    async registrar(req, res, next) {
        try {
            const { nombre, correo, password } = req.body || {};

            const cuenta = await AuthService.registrar(
                nombre,
                correo,
                password
            );

            return res.status(201).json({
                mensaje: 'Cuenta registrada correctamente',
                cuenta
            });

        } catch (error) {
            next(error);
        }
    }

    // VERIFICAR CUENTA
    async verificar(req, res, next) {
        try {
            const { correo, codigo } = req.body || {};

            const cuenta = await AuthService.verificar(
                correo,
                codigo
            );

            return res.status(200).json({
                mensaje: 'Cuenta verificada correctamente',
                cuenta
            });

        } catch (error) {
            next(error);
        }
    }

    // REENVIAR CODIGO DE VERIFICACION
    async reenviarVerificacion(req, res, next) {
        try {
            const { correo } = req.body || {};

            const resultado = await AuthService.reenviarVerificacion(
                correo
            );

            return res.status(200).json(resultado);

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();