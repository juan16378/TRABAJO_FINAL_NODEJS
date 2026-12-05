import React, { useState, useEffect } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

import {
    verificar,
    reenviarCodigo,
} from '../src/services/authservice';

import colors from '../src/styles/colors';

export default function Verificacion() {

    const router = useRouter();

    const params = useLocalSearchParams();

    const correo = typeof params.correo === 'string'
        ? params.correo
        : '';

    const [codigo, setCodigo] = useState('');
    const [cargando, setCargando] = useState(false);
    const [reenviando, setReenviando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [exito, setExito] = useState(false);
    const [espera, setEspera] = useState(0);
    const [verificado, setVerificado] = useState(false);

    // Controlar el tiempo de espera para reenviar.
    useEffect(() => {

        if (espera <= 0) return;

        const temporizador = setTimeout(() => {
            setEspera(anterior => anterior - 1);
        }, 1000);

        return () => clearTimeout(temporizador);

    }, [espera]);

    // Verificar el código ingresado.
    const verificarCuenta = async () => {

        setMensaje('');
        setExito(false);

        if (!correo) {
            setMensaje('No se encontró el correo electrónico.');
            return;
        }

        if (!/^\d{6}$/.test(codigo)) {
            setMensaje('Ingresa un código de 6 dígitos.');
            return;
        }

        try {

            setCargando(true);

            await verificar(correo, codigo);

            setExito(true);
            setVerificado(true);

            setMensaje(
                'Cuenta verificada correctamente. Ya puedes iniciar sesión.'
            );

        } catch (error) {

            setMensaje(error.message);

        } finally {

            setCargando(false);
        }
    };

    // Solicitar un nuevo código.
    const solicitarCodigo = async () => {

        setMensaje('');
        setExito(false);

        if (!correo) {
            setMensaje('No se encontró el correo electrónico.');
            return;
        }

        if (espera > 0 || reenviando || cargando) {
            return;
        }

        try {

            setReenviando(true);

            await reenviarCodigo(correo);

            setCodigo('');
            setExito(true);
            setEspera(60);

            setMensaje(
                'Si la cuenta está pendiente de verificación, recibirás un nuevo código.'
            );

        } catch (error) {

            setMensaje(error.message);

        } finally {

            setReenviando(false);
        }
    };

    return (
        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >
            <View style={styles.card}>

                {/* Botón para regresar */}

                <TouchableOpacity
                    style={styles.back}
                    onPress={() => router.replace('/')}
                    disabled={cargando || reenviando}
                >
                    <MaterialIcons
                        name="arrow-back"
                        size={22}
                        color={colors.primary}
                    />

                    <Text style={styles.link}>
                        Volver al inicio
                    </Text>

                </TouchableOpacity>

                {/* Encabezado */}

                <View style={styles.header}>

                    <View style={styles.logo}>

                        <MaterialIcons
                            name={
                                verificado
                                    ? 'check-circle'
                                    : 'mark-email-read'
                            }
                            size={38}
                            color={
                                verificado
                                    ? colors.success
                                    : colors.primary
                            }
                        />

                    </View>

                    <Text style={styles.title}>
                        {verificado
                            ? '¡Cuenta verificada!'
                            : 'Verifica tu correo'}
                    </Text>

                    <Text style={styles.subtitle}>
                        {verificado
                            ? 'Tu cuenta está lista para utilizarse.'
                            : 'Enviamos un código de 6 dígitos a tu correo electrónico.'}
                    </Text>

                    <Text style={styles.email}>
                        {correo}
                    </Text>

                </View>

                {/* Formulario de verificación */}

                {!verificado && (
                    <>

                        <Text style={styles.label}>
                            Código de verificación
                        </Text>

                        <TextInput
                            style={styles.input}
                            placeholder="000000"
                            placeholderTextColor="#94A3B8"
                            value={codigo}
                            onChangeText={texto =>
                                setCodigo(
                                    texto.replace(/\D/g, '').slice(0, 6)
                                )
                            }
                            keyboardType="number-pad"
                            maxLength={6}
                            editable={!cargando && !reenviando}
                        />

                        <View style={styles.expiration}>

                            <MaterialIcons
                                name="schedule"
                                size={17}
                                color={colors.secondary}
                            />

                            <Text style={styles.expirationText}>
                                El código vence en 15 minutos
                            </Text>

                        </View>

                    </>
                )}

                {/* Mensajes de éxito o error */}

                {mensaje !== '' && (
                    <View
                        style={[
                            styles.message,
                            {
                                backgroundColor: exito
                                    ? '#F0FDF4'
                                    : '#FEF2F2',
                            },
                        ]}
                    >
                        <MaterialIcons
                            name={exito ? 'check-circle' : 'error-outline'}
                            size={20}
                            color={exito ? colors.success : colors.error}
                        />

                        <Text
                            style={[
                                styles.messageText,
                                {
                                    color: exito
                                        ? colors.success
                                        : colors.error,
                                },
                            ]}
                        >
                            {mensaje}
                        </Text>

                    </View>
                )}

                {/* Botón principal */}

                <TouchableOpacity
                    style={[
                        styles.button,
                        (cargando || reenviando) && {
                            opacity: 0.6,
                        },
                    ]}
                    onPress={
                        verificado
                            ? () => router.replace('/')
                            : verificarCuenta
                    }
                    disabled={cargando || reenviando}
                >
                    {cargando ? (

                        <ActivityIndicator color={colors.white} />

                    ) : (

                        <Text style={styles.buttonText}>
                            {verificado
                                ? 'Iniciar sesión'
                                : 'Verificar cuenta'}
                        </Text>

                    )}

                </TouchableOpacity>

                {/* Reenvío del código */}

                {!verificado && (
                    <>

                        <View style={styles.divider} />

                        <View style={styles.footer}>

                            <Text style={styles.footerText}>
                                ¿No recibiste el código?
                            </Text>

                            <TouchableOpacity
                                onPress={solicitarCodigo}
                                disabled={
                                    espera > 0 ||
                                    reenviando ||
                                    cargando
                                }
                            >
                                {reenviando ? (

                                    <ActivityIndicator
                                        color={colors.primary}
                                    />

                                ) : (

                                    <Text
                                        style={[
                                            styles.link,
                                            espera > 0 && {
                                                color: colors.secondary,
                                            },
                                        ]}
                                    >
                                        {espera > 0
                                            ? `Reenviar en ${espera}s`
                                            : 'Reenviar código'}
                                    </Text>

                                )}

                            </TouchableOpacity>

                        </View>

                    </>
                )}

            </View>
        </ScrollView>
    );
}

// Estilos de la pantalla.

const styles = StyleSheet.create({

    container: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: 20,
    },

    card: {
        width: '100%',
        maxWidth: 420,
        backgroundColor: colors.white,
        borderRadius: 24,
        padding: 28,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        elevation: 4,
        shadowColor: '#0F172A',
        shadowOffset: {
            width: 0,
            height: 5,
        },
        shadowOpacity: 0.08,
        shadowRadius: 15,
    },

    back: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        marginBottom: 25,
    },

    header: {
        alignItems: 'center',
        marginBottom: 28,
    },

    logo: {
        width: 76,
        height: 76,
        borderRadius: 22,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },

    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center',
    },

    subtitle: {
        fontSize: 14,
        lineHeight: 21,
        color: colors.secondary,
        textAlign: 'center',
        marginTop: 10,
    },

    email: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primary,
        textAlign: 'center',
        marginTop: 10,
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 10,
    },

    input: {
        height: 68,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        textAlign: 'center',
        fontSize: 30,
        fontWeight: 'bold',
        letterSpacing: 10,
        color: colors.text,
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 10,
    },

    expiration: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        marginTop: 14,
        marginBottom: 24,
    },

    expirationText: {
        fontSize: 12,
        color: colors.secondary,
    },

    message: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
        borderRadius: 10,
        marginBottom: 16,
    },

    messageText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 19,
    },

    button: {
        height: 52,
        backgroundColor: colors.primary,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },

    buttonText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.white,
    },

    divider: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 24,
    },

    footer: {
        alignItems: 'center',
        gap: 10,
    },

    footerText: {
        fontSize: 13,
        color: colors.secondary,
    },

    link: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primary,
    },
});