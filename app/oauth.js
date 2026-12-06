import React, { useEffect, useRef, useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
    ScrollView
} from 'react-native';

import {
    useRouter,
    useLocalSearchParams,
    Redirect
} from 'expo-router';

import { MaterialIcons } from '@expo/vector-icons';

import {
    intercambiarCodigoOAuth,
    verificarCorreoOAuth
} from '../src/services/authservice';

import {
    obtenerVerificador,
    eliminarVerificador
} from '../src/services/oauthservice';

import { useAuth } from '../src/context/AuthContext';

import colors from '../src/styles/colors';

export default function OAuthScreen() {

    const router = useRouter();

    const { code, solicitud } = useLocalSearchParams();

    const {
        iniciarSesion,
        autenticado,
        cargando: cargandoSesion
    } = useAuth();

    const procesado = useRef(false);

    const [codigo, setCodigo] = useState('');
    const [cargando, setCargando] = useState(true);
    const [requiereVerificacion, setRequiereVerificacion] = useState(false);
    const [error, setError] = useState('');

    // Intercambiar el codigo temporal por un JWT.
    async function completarAutenticacion(codigoTemporal, verificador) {

        const datos = await intercambiarCodigoOAuth(
            codigoTemporal,
            verificador
        );

        if (!datos.token) {
            throw new Error('No se recibio el token de autenticacion');
        }

        await eliminarVerificador();

        // Guardar la sesion mediante el contexto.
        await iniciarSesion(datos.token);
    }

    // Procesar la respuesta del proveedor.
    async function procesarRetorno() {

        try {

            setCargando(true);
            setError('');

            const verificador = await obtenerVerificador();

            if (!verificador) {
                throw new Error(
                    'La solicitud de autenticacion no esta disponible'
                );
            }

            if (
                typeof code === 'string' &&
                /^[a-f0-9]{64}$/.test(code) &&
                solicitud === undefined
            ) {

                await completarAutenticacion(
                    code,
                    verificador
                );

            } else if (
                typeof solicitud === 'string' &&
                /^[a-f0-9]{64}$/.test(solicitud) &&
                code === undefined
            ) {

                setRequiereVerificacion(true);

            } else {

                throw new Error(
                    'Respuesta de autenticacion invalida'
                );
            }

        } catch (error) {

            setError(error.message);

        } finally {

            setCargando(false);
        }
    }

    // Esperar la recuperacion de la sesion antes de procesar OAuth.
    useEffect(() => {

        if (cargandoSesion || autenticado || procesado.current) {
            return;
        }

        procesado.current = true;

        procesarRetorno();

    }, [cargandoSesion, autenticado]);

    // Verificar el codigo enviado al correo.
    async function confirmarCodigo() {

        if (!/^\d{6}$/.test(codigo)) {

            setError('Ingresa un codigo de 6 digitos');

            return;
        }

        try {

            setCargando(true);
            setError('');

            const verificador = await obtenerVerificador();

            if (!verificador) {
                throw new Error(
                    'La solicitud de autenticacion no esta disponible'
                );
            }

            const datos = await verificarCorreoOAuth(
                solicitud,
                codigo,
                verificador
            );

            if (!datos.codigo) {
                throw new Error(
                    'No se recibio el codigo de autenticacion'
                );
            }

            await completarAutenticacion(
                datos.codigo,
                verificador
            );

        } catch (error) {

            setError(error.message);

        } finally {

            setCargando(false);
        }
    }

    // Cancelar la autenticacion.
    async function volverInicio() {

        try {

            await eliminarVerificador();

            router.replace('/');

        } catch {

            setError('No se pudo limpiar la solicitud');
        }
    }

    // Redirigir cuando el contexto confirme la sesion.
    if (!cargandoSesion && autenticado) {

        return <Redirect href="/inicio" />;
    }

    return (

        <ScrollView contentContainerStyle={styles.container}>

            <View style={styles.card}>

                <View style={styles.iconContainer}>

                    <MaterialIcons
                        name={
                            requiereVerificacion
                                ? 'mark-email-unread'
                                : 'verified-user'
                        }
                        size={38}
                        color={colors.primary}
                    />

                </View>

                <Text style={styles.title}>

                    {requiereVerificacion
                        ? 'Verifica tu correo'
                        : 'Autenticación segura'}

                </Text>

                <Text style={styles.subtitle}>

                    {requiereVerificacion
                        ? 'Ingresa el código de 6 dígitos enviado a tu correo electrónico.'
                        : 'Estamos procesando tu inicio de sesión.'}

                </Text>

                {error !== '' && (

                    <View style={styles.errorBox}>

                        <MaterialIcons
                            name="error-outline"
                            size={20}
                            color={colors.error}
                        />

                        <Text style={styles.errorText}>
                            {error}
                        </Text>

                    </View>

                )}

                {requiereVerificacion && (

                    <>

                        <Text style={styles.label}>
                            Código de verificación
                        </Text>

                        <TextInput
                            style={styles.input}
                            placeholder="000000"
                            placeholderTextColor={colors.secondary}
                            keyboardType="number-pad"
                            maxLength={6}
                            value={codigo}
                            editable={!cargando}
                            onChangeText={texto =>
                                setCodigo(
                                    texto.replace(/\D/g, '')
                                )
                            }
                        />

                        <TouchableOpacity
                            style={[
                                styles.button,
                                cargando && styles.disabled
                            ]}
                            onPress={confirmarCodigo}
                            disabled={cargando}
                        >

                            {cargando ? (

                                <ActivityIndicator color="#FFFFFF" />

                            ) : (

                                <Text style={styles.buttonText}>
                                    Verificar código
                                </Text>

                            )}

                        </TouchableOpacity>

                    </>

                )}

                {(cargando || cargandoSesion) &&
                    !requiereVerificacion && (

                    <View style={styles.loading}>

                        <ActivityIndicator
                            size="large"
                            color={colors.primary}
                        />

                        <Text style={styles.loadingText}>
                            Validando autenticación...
                        </Text>

                    </View>

                )}

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={volverInicio}
                    disabled={cargando || cargandoSesion}
                >

                    <MaterialIcons
                        name="arrow-back"
                        size={18}
                        color={colors.primary}
                    />

                    <Text style={styles.backText}>
                        Volver al inicio de sesión
                    </Text>

                </TouchableOpacity>

            </View>

        </ScrollView>

    );
}

const styles = StyleSheet.create({

    container: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: 24
    },

    card: {
        width: '100%',
        maxWidth: 420,
        backgroundColor: colors.white,
        padding: 28,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        elevation: 4,
        shadowColor: '#000000',
        shadowOpacity: 0.08,
        shadowRadius: 15,
        shadowOffset: {
            width: 0,
            height: 5
        }
    },

    iconContainer: {
        width: 76,
        height: 76,
        borderRadius: 24,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 20
    },

    title: {
        fontSize: 25,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center'
    },

    subtitle: {
        fontSize: 14,
        color: colors.secondary,
        textAlign: 'center',
        lineHeight: 22,
        marginTop: 10,
        marginBottom: 24
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 10
    },

    input: {
        height: 60,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        fontSize: 28,
        fontWeight: 'bold',
        letterSpacing: 10,
        textAlign: 'center',
        color: colors.text,
        backgroundColor: colors.background,
        marginBottom: 20
    },

    button: {
        height: 52,
        backgroundColor: colors.primary,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },

    buttonText: {
        color: colors.white,
        fontSize: 15,
        fontWeight: 'bold'
    },

    disabled: {
        opacity: 0.6
    },

    loading: {
        alignItems: 'center',
        paddingVertical: 20
    },

    loadingText: {
        color: colors.secondary,
        fontSize: 14,
        marginTop: 15
    },

    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF2F2',
        borderRadius: 10,
        padding: 12,
        gap: 8,
        marginBottom: 20
    },

    errorText: {
        flex: 1,
        fontSize: 13,
        color: colors.error
    },

    backButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginTop: 24
    },

    backText: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '600'
    }
});