const GestionService = require('../services/gestionservice');
const PdfService = require('../services/pdfservice');

class ReporteController {

    // Generar reporte de personas
    async generarPersonas(req, res, next) {

        try {

            // Obtener informacion desde gestion
            const usuarios = await GestionService.obtenerInformacion(
                req.token
            );

            // Obtener correo de la cuenta autenticada
            const correo = req.usuario.correo;

            // Generar documento PDF
            const pdf = await PdfService.generar(
                usuarios,
                correo
            );

            // Obtener fecha actual de Colombia
            const fecha = new Intl.DateTimeFormat('en-CA', {
                timeZone: 'America/Bogota',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }).format(new Date());

            // Configurar encabezados de descarga
            res.setHeader(
                'Content-Type',
                'application/pdf'
            );

            res.setHeader(
                'Content-Disposition',
                `attachment; filename="reporte_personas_${fecha}.pdf"`
            );

            res.setHeader('Content-Length', pdf.length);
            res.setHeader('Cache-Control', 'no-store');

            // Enviar documento
            return res.status(200).send(pdf);

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new ReporteController();