import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { REPORTES_URL } from '../config/api';

// Solicitar y descargar el reporte de personas.
export async function descargarReportePersonas(token) {

    // Validar la configuracion del microservicio.
    if (!REPORTES_URL) {
        throw new Error('Falta configurar la URL de reportes');
    }

    // Validar que exista una sesion activa.
    if (!token) {
        throw new Error('No existe una sesion activa');
    }

    // Solicitar el documento al backend.
    const respuesta = await fetch(
        `${REPORTES_URL}/api/reportes/personas`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/pdf'
            }
        }
    );

    // Validar si la sesion ha expirado.
    if (respuesta.status === 401) {

        const error = new Error(
            'Tu sesion ha expirado. Inicia sesion nuevamente.'
        );

        error.status = 401;

        throw error;
    }

    // Controlar errores del microservicio.
    if (!respuesta.ok) {

        const datos = await respuesta.json().catch(() => null);

        const error = new Error(
            datos?.error || 'No se pudo generar el reporte'
        );

        error.status = respuesta.status;

        throw error;
    }

    // Comprobar que la respuesta sea un PDF.
    const tipoContenido = respuesta.headers.get('content-type');

    if (!tipoContenido?.includes('application/pdf')) {
        throw new Error('El servidor no devolvio un archivo PDF');
    }

    // Obtener la fecha actual.
    const fecha = new Date().toISOString().split('T')[0];

    // Establecer el nombre del documento.
    const nombreArchivo = `reporte_personas_${fecha}.pdf`;

    // Descargar el PDF desde la version web.
    if (Platform.OS === 'web') {

        const archivo = await respuesta.blob();

        const url = URL.createObjectURL(archivo);

        const enlace = document.createElement('a');

        enlace.href = url;
        enlace.download = nombreArchivo;

        document.body.appendChild(enlace);

        enlace.click();

        enlace.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        return {
            nombre: nombreArchivo,
            mensaje: 'Descarga del reporte iniciada correctamente'
        };
    }

    // Obtener el contenido del PDF en dispositivos moviles.
    const contenido = await respuesta.arrayBuffer();

    // Crear el archivo en el almacenamiento temporal.
    const archivo = new File(Paths.cache, nombreArchivo);

    // Guardar el contenido del PDF.
    archivo.write(new Uint8Array(contenido));

    // Verificar si el dispositivo permite compartir archivos.
    const disponible = await Sharing.isAvailableAsync();

    if (disponible) {

        await Sharing.shareAsync(archivo.uri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Reporte de personas',
            UTI: 'com.adobe.pdf'
        });
    }

    return {
        nombre: nombreArchivo,
        uri: archivo.uri,
        mensaje: 'Reporte generado correctamente'
    };
}