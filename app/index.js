import React, { useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
    ScrollView
} from 'react-native';

import { useRouter, Redirect } from 'expo-router';
import { MaterialIcons, AntDesign } from '@expo/vector-icons';

import { login } from '../src/services/authservice';
import { iniciarOAuth } from '../src/services/oauthservice';
import { useAuth } from '../src/context/AuthContext';

import colors from '../src/styles/colors';

export default function LoginScreen() {

    const router = useRouter();

    const {
        iniciarSesion,
        autenticado,
        cargando: cargandoSesion
    } = useAuth();

    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [cargando, setCargando] = useState('');
    const [mensaje, setMensaje] = useState('');

    // INICIAR SESION TRADICIONAL
    async function acceder() {

        if (!correo.trim() || !password) {
            setMensaje('Completa todos los campos');
            return;
        }

        try {

            setCargando('login');
            setMensaje('');

            const datos = await login(
                correo.trim().toLowerCase(),
                password
            );

            if (!datos.token) {
                throw new Error('No se recibio el token');
            }

            // Guardar la sesion mediante el contexto.
            await iniciarSesion(datos.token);

        } catch (error) {

            setMensaje(error.message);

        } finally {

            setCargando('');
        }
    }

    // INICIAR SESION CON GOOGLE O FACEBOOK
    async function iniciarSesionSocial(proveedor) {

        try {

            setCargando(proveedor);
            setMensaje('');

            const resultado = await iniciarOAuth(proveedor);

            if (resultado) {

                const params = resultado.code
                    ? { code: resultado.code }
                    : { solicitud: resultado.solicitud };

                router.replace({
                    pathname: '/oauth',
                    params
                });
            }

        } catch (error) {

            setMensaje(error.message);

        } finally {

            setCargando('');
        }
    }

    // Esperar mientras se recupera la sesion.
    if (cargandoSesion) {

        return (

            <View style={styles.loadingContainer}>

                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />

                <Text style={styles.loadingText}>
                    Comprobando sesión...
                </Text>

            </View>

        );
    }

    // Si existe una sesion, ingresar directamente.
    if (autenticado) {

        return <Redirect href="/inicio" />;
    }

    return (

        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >

            <View style={styles.card}>

                <View style={styles.logo}>

                    <MaterialIcons
                        name="groups"
                        size={42}
                        color={colors.white}
                    />

                </View>

                <Text style={styles.title}>
                    Gestión de Personal
                </Text>

                <Text style={styles.subtitle}>
                    Inicia sesión para continuar
                </Text>

                {mensaje !== '' && (

                    <View style={styles.errorBox}>

                        <MaterialIcons
                            name="error-outline"
                            size={20}
                            color={colors.error}
                        />

                        <Text style={styles.errorText}>
                            {mensaje}
                        </Text>

                    </View>

                )}

                <Text style={styles.label}>
                    Correo electrónico
                </Text>

                <View style={styles.inputContainer}>

                    <MaterialIcons
                        name="email"
                        size={21}
                        color={colors.secondary}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="correo@ejemplo.com"
                        placeholderTextColor={colors.secondary}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        value={correo}
                        onChangeText={setCorreo}
                        editable={!cargando}
                    />

                </View>

                <Text style={styles.label}>
                    Contraseña
                </Text>

                <View style={styles.inputContainer}>

                    <MaterialIcons
                        name="lock-outline"
                        size={21}
                        color={colors.secondary}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Ingresa tu contraseña"
                        placeholderTextColor={colors.secondary}
                        secureTextEntry={!mostrarPassword}
                        value={password}
                        onChangeText={setPassword}
                        editable={!cargando}
                    />

                    <TouchableOpacity
                        onPress={() =>
                            setMostrarPassword(!mostrarPassword)
                        }
                    >

                        <MaterialIcons
                            name={
                                mostrarPassword
                                    ? 'visibility-off'
                                    : 'visibility'
                            }
                            size={21}
                            color={colors.secondary}
                        />

                    </TouchableOpacity>

                </View>

                <TouchableOpacity
                    style={[
                        styles.loginButton,
                        cargando && styles.disabled
                    ]}
                    onPress={acceder}
                    disabled={!!cargando}
                >

                    {cargando === 'login' ? (

                        <ActivityIndicator color={colors.white} />

                    ) : (

                        <Text style={styles.loginText}>
                            Iniciar sesión
                        </Text>

                    )}

                </TouchableOpacity>

                <View style={styles.separator}>

                    <View style={styles.line} />

                    <Text style={styles.separatorText}>
                        O continúa con
                    </Text>

                    <View style={styles.line} />

                </View>

                <TouchableOpacity
                    style={[
                        styles.socialButton,
                        cargando && styles.disabled
                    ]}
                    onPress={() => iniciarSesionSocial('google')}
                    disabled={!!cargando}
                >

                    {cargando === 'google' ? (

                        <ActivityIndicator color={colors.primary} />

                    ) : (

                        <>

                            <AntDesign
                                name="google"
                                size={21}
                                color="#DB4437"
                            />

                            <Text style={styles.socialText}>
                                Continuar con Google
                            </Text>

                        </>

                    )}

                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.socialButton,
                        cargando && styles.disabled
                    ]}
                    onPress={() => iniciarSesionSocial('facebook')}
                    disabled={!!cargando}
                >

                    {cargando === 'facebook' ? (

                        <ActivityIndicator color={colors.primary} />

                    ) : (

                        <>

                            <MaterialIcons
                                name="facebook"
                                size={23}
                                color="#1877F2"
                            />

                            <Text style={styles.socialText}>
                                Continuar con Facebook
                            </Text>

                        </>

                    )}

                </TouchableOpacity>

                <View style={styles.registerContainer}>

                    <Text style={styles.registerText}>
                        ¿No tienes una cuenta?
                    </Text>

                    <TouchableOpacity
                        onPress={() => router.push('/registro')}
                        disabled={!!cargando}
                    >

                        <Text style={styles.registerLink}>
                            Regístrate
                        </Text>

                    </TouchableOpacity>

                </View>

            </View>

            <Text style={styles.footer}>
                Sistema de Gestión de Personal
            </Text>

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

    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background
    },

    loadingText: {
        color: colors.secondary,
        marginTop: 15,
        fontSize: 14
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

    logo: {
        width: 76,
        height: 76,
        borderRadius: 24,
        backgroundColor: colors.primary,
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
        marginTop: 8,
        marginBottom: 28
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8
    },

    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        paddingHorizontal: 14,
        height: 52,
        gap: 10,
        marginBottom: 18
    },

    input: {
        flex: 1,
        fontSize: 14,
        color: colors.text,
        height: '100%'
    },

    loginButton: {
        backgroundColor: colors.primary,
        height: 52,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 5
    },

    loginText: {
        color: colors.white,
        fontSize: 15,
        fontWeight: 'bold'
    },

    separator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 24,
        gap: 12
    },

    line: {
        flex: 1,
        height: 1,
        backgroundColor: colors.border
    },

    separatorText: {
        color: colors.secondary,
        fontSize: 12
    },

    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        height: 50,
        gap: 12,
        marginBottom: 12
    },

    socialText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text
    },

    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 5,
        marginTop: 15
    },

    registerText: {
        color: colors.secondary,
        fontSize: 13
    },

    registerLink: {
        color: colors.primary,
        fontWeight: 'bold',
        fontSize: 13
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
        color: colors.error,
        fontSize: 13
    },

    disabled: {
        opacity: 0.6
    },

    footer: {
        fontSize: 12,
        color: colors.secondary,
        marginTop: 24
    }
});