import React, { useState } from 'react';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
    Platform
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';

import { useAuth } from '../../src/context/AuthContext';
import { descargarReportePersonas } from '../../src/services/reportesservice';

import colors from '../../src/styles/colors';

export default function ReportesScreen() {

    const { token, cerrarSesion } = useAuth();

    // Estados del reporte.
    const [descargando, setDescargando] = useState(false);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [ultimoReporte, setUltimoReporte] = useState(null);

    // Informacion del reporte.
    const informacion = [
        {
            icono: 'person-outline',
            texto: 'Datos personales'
        },
        {
            icono: 'phone',
            texto: 'Información de contacto'
        },
        {
            icono: 'public',
            texto: 'Redes y perfiles sociales'
        }
    ];

    // Generar y descargar el documento PDF.
    async function descargarReporte() {

        if (descargando) return;

        try {

            setDescargando(true);
            setError('');
            setMensaje('');

            const resultado = await descargarReportePersonas(token);

            setMensaje(resultado.mensaje);

            setUltimoReporte({
                nombre: resultado.nombre,
                fecha: new Date().toLocaleString('es-CO')
            });

        } catch (error) {

            if (error.status === 401) {

                try {
                    await cerrarSesion();
                } catch (errorSesion) {
                    setError(errorSesion.message);
                }

                return;
            }

            setError(error.message || 'No se pudo generar el reporte');

        } finally {

            setDescargando(false);
        }
    }

    return (

        <View style={styles.container}>

            {/* ENCABEZADO */}

            <View style={styles.header}>

                <Text style={styles.title}>
                    Reportes
                </Text>

                <Text style={styles.subtitle}>
                    Genera y descarga informes del sistema
                </Text>

            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                {/* TARJETA PRINCIPAL */}

                <View style={styles.banner}>

                    <View style={styles.bannerInfo}>

                        <Text style={styles.bannerLabel}>
                            GESTIÓN DE INFORMACIÓN
                        </Text>

                        <Text style={styles.bannerTitle}>
                            Centro de reportes
                        </Text>

                        <Text style={styles.bannerDescription}>
                            Consulta y exporta la información registrada
                            en el sistema.
                        </Text>

                    </View>

                    <MaterialIcons
                        name="analytics"
                        size={65}
                        color="#FFFFFF"
                    />

                </View>

                {/* MENSAJE DE ERROR */}

                {!!error && (

                    <View style={styles.errorBox}>

                        <MaterialIcons
                            name="error-outline"
                            size={23}
                            color={colors.error}
                        />

                        <Text style={styles.errorText}>
                            {error}
                        </Text>

                        <TouchableOpacity
                            onPress={() => setError('')}
                        >
                            <MaterialIcons
                                name="close"
                                size={20}
                                color={colors.error}
                            />
                        </TouchableOpacity>

                    </View>

                )}

                {/* MENSAJE DE EXITO */}

                {!!mensaje && (

                    <View style={styles.successBox}>

                        <MaterialIcons
                            name="check-circle"
                            size={23}
                            color={colors.success}
                        />

                        <Text style={styles.successText}>
                            {mensaje}
                        </Text>

                        <TouchableOpacity
                            onPress={() => setMensaje('')}
                        >
                            <MaterialIcons
                                name="close"
                                size={20}
                                color={colors.success}
                            />
                        </TouchableOpacity>

                    </View>

                )}

                <Text style={styles.sectionTitle}>
                    Reportes disponibles
                </Text>

                {/* REPORTE DE PERSONAS */}

                <View style={styles.card}>

                    <View style={styles.cardHeader}>

                        <View style={styles.pdfIcon}>

                            <MaterialIcons
                                name="picture-as-pdf"
                                size={34}
                                color="#DC2626"
                            />

                        </View>

                        <View style={styles.cardInfo}>

                            <Text style={styles.cardTitle}>
                                Reporte de personas
                            </Text>

                            <Text style={styles.cardDescription}>
                                Informe general de personas registradas
                            </Text>

                            <View style={styles.badge}>

                                <Text style={styles.badgeText}>
                                    Documento PDF
                                </Text>

                            </View>

                        </View>

                    </View>

                    <View style={styles.divider} />

                    <Text style={styles.infoTitle}>
                        Información del reporte
                    </Text>

                    {informacion.map(item => (

                        <View
                            key={item.texto}
                            style={styles.infoRow}
                        >

                            <View style={styles.infoIcon}>

                                <MaterialIcons
                                    name={item.icono}
                                    size={20}
                                    color={colors.primary}
                                />

                            </View>

                            <Text style={styles.infoText}>
                                {item.texto}
                            </Text>

                            <MaterialIcons
                                name="check-circle"
                                size={19}
                                color={colors.success}
                            />

                        </View>

                    ))}

                    {/* BOTON DE DESCARGA */}

                    <TouchableOpacity
                        style={[
                            styles.downloadButton,
                            descargando && styles.disabled
                        ]}
                        onPress={descargarReporte}
                        disabled={descargando}
                    >

                        {descargando ? (

                            <ActivityIndicator
                                size="small"
                                color="#FFFFFF"
                            />

                        ) : (

                            <MaterialIcons
                                name="file-download"
                                size={24}
                                color="#FFFFFF"
                            />

                        )}

                        <Text style={styles.downloadText}>

                            {descargando
                                ? 'Generando reporte...'
                                : Platform.OS === 'web'
                                    ? 'Descargar reporte PDF'
                                    : 'Generar y compartir PDF'}

                        </Text>

                    </TouchableOpacity>

                    {descargando && (

                        <Text style={styles.loadingText}>
                            El proceso puede tardar unos segundos.
                        </Text>

                    )}

                </View>

                {/* ULTIMO REPORTE GENERADO */}

                {ultimoReporte && (

                    <>

                        <Text style={styles.sectionTitle}>
                            Último reporte generado
                        </Text>

                        <View style={styles.historyCard}>

                            <View style={styles.historyIcon}>

                                <MaterialIcons
                                    name="description"
                                    size={27}
                                    color={colors.primary}
                                />

                            </View>

                            <View style={styles.historyInfo}>

                                <Text
                                    style={styles.historyName}
                                    numberOfLines={2}
                                >
                                    {ultimoReporte.nombre}
                                </Text>

                                <Text style={styles.historyDate}>
                                    {ultimoReporte.fecha}
                                </Text>

                            </View>

                            <MaterialIcons
                                name="check-circle"
                                size={23}
                                color={colors.success}
                            />

                        </View>

                    </>

                )}

                {/* INFORMACION DE SEGURIDAD */}

                <View style={styles.security}>

                    <MaterialIcons
                        name="verified-user"
                        size={20}
                        color={colors.secondary}
                    />

                    <Text style={styles.securityText}>
                        Los reportes se generan mediante una conexión
                        autenticada con el servidor.
                    </Text>

                </View>

            </ScrollView>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: colors.background
    },

    header: {
        backgroundColor: colors.white,
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: colors.border
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text
    },

    subtitle: {
        fontSize: 12,
        color: colors.secondary,
        marginTop: 5
    },

    content: {
        width: '100%',
        maxWidth: 1000,
        alignSelf: 'center',
        padding: 20,
        paddingBottom: 35
    },

    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.primary,
        padding: 24,
        borderRadius: 18,
        gap: 15,
        marginBottom: 25
    },

    bannerInfo: {
        flex: 1
    },

    bannerLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: '#BFDBFE',
        letterSpacing: 1,
        marginBottom: 10
    },

    bannerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF'
    },

    bannerDescription: {
        fontSize: 13,
        color: '#DBEAFE',
        lineHeight: 20,
        marginTop: 8
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 15
    },

    card: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 18,
        padding: 22,
        marginBottom: 25
    },

    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15
    },

    pdfIcon: {
        width: 65,
        height: 65,
        borderRadius: 15,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center'
    },

    cardInfo: {
        flex: 1
    },

    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text
    },

    cardDescription: {
        fontSize: 12,
        color: colors.secondary,
        marginTop: 5,
        lineHeight: 18
    },

    badge: {
        alignSelf: 'flex-start',
        backgroundColor: '#FEF2F2',
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 6,
        marginTop: 8
    },

    badgeText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#DC2626'
    },

    divider: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 22
    },

    infoTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 15
    },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 14
    },

    infoIcon: {
        width: 36,
        height: 36,
        backgroundColor: '#EFF6FF',
        borderRadius: 9,
        justifyContent: 'center',
        alignItems: 'center'
    },

    infoText: {
        flex: 1,
        fontSize: 13,
        color: colors.secondary
    },

    downloadButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.primary,
        borderRadius: 12,
        minHeight: 52,
        padding: 12,
        gap: 10,
        marginTop: 15
    },

    downloadText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold'
    },

    disabled: {
        opacity: 0.6
    },

    loadingText: {
        fontSize: 12,
        color: colors.secondary,
        textAlign: 'center',
        marginTop: 12
    },

    historyCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 15,
        padding: 16,
        gap: 12,
        marginBottom: 20
    },

    historyIcon: {
        width: 48,
        height: 48,
        backgroundColor: '#DBEAFE',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },

    historyInfo: {
        flex: 1,
        minWidth: 0
    },

    historyName: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.text
    },

    historyDate: {
        fontSize: 12,
        color: colors.secondary,
        marginTop: 5
    },

    security: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingHorizontal: 10
    },

    securityText: {
        flexShrink: 1,
        fontSize: 12,
        color: colors.secondary,
        lineHeight: 18
    },

    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF2F2',
        borderRadius: 12,
        padding: 14,
        gap: 10,
        marginBottom: 20
    },

    errorText: {
        flex: 1,
        color: colors.error,
        fontSize: 13
    },

    successBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DCFCE7',
        borderRadius: 12,
        padding: 14,
        gap: 10,
        marginBottom: 20
    },

    successText: {
        flex: 1,
        color: colors.success,
        fontSize: 13
    }
});