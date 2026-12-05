const PDFDocument = require('pdfkit');

class PdfService {

    // Generar documento PDF
    generar(usuarios, correo) {

        return new Promise((resolve, reject) => {

            const doc = new PDFDocument({
                size: 'A4',
                margin: 45,
                bufferPages: true
            });

            const partes = [];

            doc.on('data', parte => partes.push(parte));

            doc.on('end', () => {
                resolve(Buffer.concat(partes));
            });

            doc.on('error', reject);

            // Fecha y hora de Colombia
            const fecha = new Date().toLocaleString('es-CO', {
                timeZone: 'America/Bogota'
            });

            // Titulo del reporte
            doc.font('Helvetica-Bold')
                .fontSize(22)
                .fillColor('#1F4E79')
                .text('Reporte de personas', {
                    align: 'center'
                });

            doc.moveDown();

            // Informacion general
            doc.font('Helvetica')
                .fontSize(11)
                .fillColor('#333333');

            doc.text(`Fecha y hora: ${fecha}`);
            doc.text(`Solicitado por: ${correo}`);
            doc.text(`Total de personas: ${usuarios.length}`);

            doc.moveDown();

            // Comprobar si existen personas
            if (usuarios.length === 0) {
                doc.text('No hay personas registradas activas.');
            }

            // Recorrer las personas
            usuarios.forEach((usuario, indice) => {

                // Evitar iniciar una persona al final de la pagina
                if (doc.y > doc.page.height - 220) {
                    doc.addPage();
                }

                // Nombre completo
                doc.font('Helvetica-Bold')
                    .fontSize(14)
                    .fillColor('#1F4E79')
                    .text(
                        `${indice + 1}. ${usuario.nombre} ${usuario.apellido}`
                    );

                doc.moveDown(0.5);

                // Informacion personal
                doc.font('Helvetica')
                    .fontSize(11)
                    .fillColor('#333333');

                doc.text(`Fecha de nacimiento: ${usuario.fecha_nacimiento}`);
                doc.text(`Edad: ${usuario.edad} años`);
                doc.text(`Ciudad: ${usuario.ciudad}`);

                doc.moveDown(0.5);

                // Telefonos
                doc.font('Helvetica-Bold')
                    .text('Teléfonos:');

                doc.font('Helvetica');

                if (usuario.telefonos.length === 0) {

                    doc.text('Sin registros');

                } else {

                    usuario.telefonos.forEach(telefono => {

                        const estado = Number(telefono.estado) === 1
                            ? 'Activo'
                            : 'Inactivo';

                        doc.text(
                            `${telefono.numero} | ${telefono.tipo} | ${estado}`,
                            { indent: 12 }
                        );

                    });
                }

                doc.moveDown(0.5);

                // Perfiles sociales
                doc.font('Helvetica-Bold')
                    .text('Perfiles sociales:');

                doc.font('Helvetica');

                if (usuario.perfiles_sociales.length === 0) {

                    doc.text('Sin registros');

                } else {

                    usuario.perfiles_sociales.forEach(perfil => {

                        doc.text(
                            `${perfil.red_social}: ${perfil.url_perfil}`,
                            { indent: 12 }
                        );

                    });
                }

                doc.moveDown();

                // Linea divisoria
                doc.moveTo(45, doc.y)
                    .lineTo(doc.page.width - 45, doc.y)
                    .strokeColor('#D5DCE3')
                    .stroke();

                doc.moveDown();
            });

            // Obtener cantidad de paginas
            const paginas = doc.bufferedPageRange();

            // Agregar numeracion
            for (
                let i = paginas.start;
                i < paginas.start + paginas.count;
                i++
            ) {

                doc.switchToPage(i);

                const margenInferior = doc.page.margins.bottom;

                doc.page.margins.bottom = 0;

                doc.font('Helvetica')
                    .fontSize(9)
                    .fillColor('#666666')
                    .text(
                        `Página ${i - paginas.start + 1} de ${paginas.count}`,
                        45,
                        doc.page.height - 30,
                        {
                            align: 'center',
                            width: doc.page.width - 90,
                            lineBreak: false
                        }
                    );

                doc.page.margins.bottom = margenInferior;
            }

            // Finalizar documento
            doc.end();
        });
    }
}

module.exports = new PdfService();