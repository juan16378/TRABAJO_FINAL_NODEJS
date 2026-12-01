const emailjs = require('@emailjs/nodejs').default;

class EmailService {

    async enviarVerificacion(nombre, correo, codigo) {

        try {

            await emailjs.send(
                process.env.EMAILJS_SERVICE_ID,
                process.env.EMAILJS_TEMPLATE_ID,
                {
                    to_name: nombre,
                    to_email: correo,
                    codigo: codigo
                },
                {
                    publicKey: process.env.EMAILJS_PUBLIC_KEY,
                    privateKey: process.env.EMAILJS_PRIVATE_KEY
                }
            );

            console.log('Correo de verificacion enviado correctamente');

        } catch (error) {

            console.error('Error al enviar el correo:', error.status);
            console.error('Detalle del error:', error.text || error.message);

            throw Object.assign(
                new Error('No se pudo enviar el correo de verificacion'),
                { status: 502 }
            );
        }
    }
}

module.exports = new EmailService();