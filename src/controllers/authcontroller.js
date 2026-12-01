const AuthService = require('../services/authservice');

class AuthController {

    async registrar(req, res, next) {
        try {
            const { nombre, correo, password } = req.body;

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
}

module.exports = new AuthController();