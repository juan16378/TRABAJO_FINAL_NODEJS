import React, { useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
} from 'react-native';

import { MaterialIcons, AntDesign } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

import { login } from '../src/services/authservice';
import colors from '../src/styles/colors';

export default function Login() {

    const router = useRouter();

    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [cargando, setCargando] = useState(false);
    const [mensaje, setMensaje] = useState('');

    // Función para iniciar sesión.
    const iniciarSesion = async () => {

        setMensaje('');

        if (!correo.trim() || !password) {
            setMensaje('Completa todos los campos.');
            return;
        }

        try {

            setCargando(true);

            const datos = await login(
                correo.trim(),
                password
            );

            if (!datos.token) {
                throw new Error('No se recibió el token.');
            }

            await AsyncStorage.setItem('token', datos.token);

            router.replace('/inicio');

        } catch (error) {

            setMensaje(error.message);

        } finally {

            setCargando(false);
        }
    };

    return (
        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >
            <View style={styles.card}>

                {/* Encabezado */}

                <View style={styles.header}>

                    <View style={styles.logo}>
                        <MaterialIcons
                            name="groups"
                            size={35}
                            color={colors.white}
                        />
                    </View>

                    <Text style={styles.brand}>
                        Gestión de Personal
                    </Text>

                    <Text style={styles.description}>
                        Administra tu equipo en un solo lugar
                    </Text>

                </View>

                <View style={styles.divider} />

                <Text style={styles.title}>
                    Bienvenido
                </Text>

                <Text style={styles.subtitle}>
                    Inicia sesión para continuar.
                </Text>

                {/* Correo electrónico */}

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
                        placeholderTextColor="#94A3B8"
                        value={correo}
                        onChangeText={setCorreo}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                </View>

                {/* Contraseña */}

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
                        placeholderTextColor="#94A3B8"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!mostrarPassword}
                        autoCapitalize="none"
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
                            size={22}
                            color={colors.secondary}
                        />
                    </TouchableOpacity>

                </View>

                {/* Mensajes de error */}

                {mensaje !== '' && (
                    <Text style={styles.error}>
                        {mensaje}
                    </Text>
                )}

                {/* Botón de inicio de sesión */}

                <TouchableOpacity
                    style={[
                        styles.button,
                        cargando && { opacity: 0.6 },
                    ]}
                    onPress={iniciarSesion}
                    disabled={cargando}
                >
                    {cargando ? (
                        <ActivityIndicator color={colors.white} />
                    ) : (
                        <Text style={styles.buttonText}>
                            Iniciar sesión
                        </Text>
                    )}
                </TouchableOpacity>

                {/* Separador */}

                <View style={styles.separator}>

                    <View style={styles.line} />

                    <Text style={styles.separatorText}>
                        O continúa con
                    </Text>

                    <View style={styles.line} />

                </View>

                {/* Autenticación con redes sociales */}

                <View style={styles.socialContainer}>

                    <TouchableOpacity
                        style={styles.socialButton}
                        onPress={() =>
                            setMensaje('Google estará disponible próximamente.')
                        }
                    >
                        <AntDesign
                            name="google"
                            size={20}
                            color="#DB4437"
                        />

                        <Text style={styles.socialText}>
                            Google
                        </Text>

                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.socialButton}
                        onPress={() =>
                            setMensaje('Facebook estará disponible próximamente.')
                        }
                    >
                        <MaterialIcons
                            name="facebook"
                            size={22}
                            color="#1877F2"
                        />

                        <Text style={styles.socialText}>
                            Facebook
                        </Text>

                    </TouchableOpacity>

                </View>

                {/* Navegación hacia el registro */}

                <View style={styles.registerContainer}>

                    <Text style={styles.registerText}>
                        ¿No tienes cuenta?
                    </Text>

                    <TouchableOpacity
                        onPress={() => router.push('/registro')}
                    >
                        <Text style={styles.registerLink}>
                            Regístrate
                        </Text>
                    </TouchableOpacity>

                </View>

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

    header: {
        alignItems: 'center',
    },

    logo: {
        width: 65,
        height: 65,
        borderRadius: 20,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
    },

    brand: {
        fontSize: 23,
        fontWeight: 'bold',
        color: colors.primaryDark,
        textAlign: 'center',
    },

    description: {
        fontSize: 13,
        color: colors.secondary,
        marginTop: 7,
        textAlign: 'center',
    },

    divider: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 24,
    },

    title: {
        fontSize: 25,
        fontWeight: 'bold',
        color: colors.text,
    },

    subtitle: {
        fontSize: 14,
        color: colors.secondary,
        marginTop: 6,
        marginBottom: 24,
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8,
    },

    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        paddingHorizontal: 13,
        height: 52,
        marginBottom: 18,
        gap: 10,
    },

    input: {
        flex: 1,
        fontSize: 14,
        color: colors.text,
        height: '100%',
        minWidth: 0,
    },

    button: {
        backgroundColor: colors.primary,
        borderRadius: 10,
        height: 52,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 5,
    },

    buttonText: {
        color: colors.white,
        fontSize: 15,
        fontWeight: 'bold',
    },

    error: {
        color: colors.error,
        backgroundColor: '#FEF2F2',
        padding: 12,
        borderRadius: 8,
        fontSize: 13,
        marginBottom: 12,
    },

    separator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginVertical: 24,
    },

    line: {
        flex: 1,
        height: 1,
        backgroundColor: '#E2E8F0',
    },

    separatorText: {
        color: colors.secondary,
        fontSize: 12,
    },

    socialContainer: {
        flexDirection: 'row',
        gap: 12,
    },

    socialButton: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        height: 48,
        gap: 8,
    },

    socialText: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.text,
    },

    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 5,
        marginTop: 25,
    },

    registerText: {
        color: colors.secondary,
        fontSize: 13,
    },

    registerLink: {
        color: colors.primary,
        fontWeight: 'bold',
        fontSize: 13,
    },
});