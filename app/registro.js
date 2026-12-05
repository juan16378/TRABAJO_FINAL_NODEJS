import React, { useState } from 'react';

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
import { useRouter } from 'expo-router';

import { registrar } from '../src/services/authservice';
import colors from '../src/styles/colors';

export default function Registro() {

    const router = useRouter();

    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [confirmar, setConfirmar] = useState('');
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [cargando, setCargando] = useState(false);
    const [mensaje, setMensaje] = useState('');

    const crearCuenta = async () => {

        setMensaje('');

        if (!nombre.trim() || !correo.trim() || !password || !confirmar) {
            setMensaje('Completa todos los campos.');
            return;
        }

        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!regexCorreo.test(correo.trim())) {
            setMensaje('Ingresa un correo válido.');
            return;
        }

        const regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

        if (!regexPassword.test(password)) {
            setMensaje('La contraseña no cumple los requisitos.');
            return;
        }

        if (password !== confirmar) {
            setMensaje('Las contraseñas no coinciden.');
            return;
        }

        try {

            setCargando(true);

            await registrar(
                nombre.trim(),
                correo.trim().toLowerCase(),
                password
            );

            router.replace({
                pathname: '/verificacion',
                params: {
                    correo: correo.trim().toLowerCase(),
                },
            });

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

                <TouchableOpacity
                    style={styles.back}
                    onPress={() => router.replace('/')}
                >
                    <MaterialIcons
                        name="arrow-back"
                        size={22}
                        color={colors.primary}
                    />

                    <Text style={styles.link}>Volver</Text>
                </TouchableOpacity>

                <View style={styles.header}>

                    <View style={styles.logo}>
                        <MaterialIcons
                            name="person-add"
                            size={32}
                            color={colors.white}
                        />
                    </View>

                    <Text style={styles.title}>Crear cuenta</Text>

                    <Text style={styles.subtitle}>
                        Completa tus datos para comenzar
                    </Text>

                </View>

                <Text style={styles.label}>Nombre completo</Text>

                <View style={styles.inputContainer}>

                    <MaterialIcons
                        name="person-outline"
                        size={22}
                        color={colors.secondary}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Ingresa tu nombre"
                        placeholderTextColor="#94A3B8"
                        value={nombre}
                        onChangeText={setNombre}
                        maxLength={100}
                    />

                </View>

                <Text style={styles.label}>Correo electrónico</Text>

                <View style={styles.inputContainer}>

                    <MaterialIcons
                        name="email"
                        size={22}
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
                        maxLength={255}
                    />

                </View>

                <Text style={styles.label}>Contraseña</Text>

                <View style={styles.inputContainer}>

                    <MaterialIcons
                        name="lock-outline"
                        size={22}
                        color={colors.secondary}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Crea una contraseña"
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

                <Text style={styles.label}>Confirmar contraseña</Text>

                <View style={styles.inputContainer}>

                    <MaterialIcons
                        name="lock-outline"
                        size={22}
                        color={colors.secondary}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Repite tu contraseña"
                        placeholderTextColor="#94A3B8"
                        value={confirmar}
                        onChangeText={setConfirmar}
                        secureTextEntry={!mostrarPassword}
                        autoCapitalize="none"
                    />

                </View>

                <View style={styles.requirements}>

                    <Text style={styles.requirementsTitle}>
                        Tu contraseña debe contener:
                    </Text>

                    <Requisito
                        texto="Mínimo 8 caracteres"
                        valido={password.length >= 8}
                    />

                    <Requisito
                        texto="Mayúsculas y minúsculas"
                        valido={
                            /[A-Z]/.test(password) &&
                            /[a-z]/.test(password)
                        }
                    />

                    <Requisito
                        texto="Al menos un número"
                        valido={/\d/.test(password)}
                    />

                </View>

                {mensaje !== '' && (
                    <Text style={styles.error}>{mensaje}</Text>
                )}

                <TouchableOpacity
                    style={[
                        styles.button,
                        cargando && { opacity: 0.6 },
                    ]}
                    onPress={crearCuenta}
                    disabled={cargando}
                >
                    {cargando ? (
                        <ActivityIndicator color={colors.white} />
                    ) : (
                        <Text style={styles.buttonText}>
                            Crear cuenta
                        </Text>
                    )}
                </TouchableOpacity>

                <View style={styles.footer}>

                    <Text style={styles.footerText}>
                        ¿Ya tienes cuenta?
                    </Text>

                    <TouchableOpacity
                        onPress={() => router.replace('/')}
                    >
                        <Text style={styles.link}>
                            Inicia sesión
                        </Text>
                    </TouchableOpacity>

                </View>

            </View>
        </ScrollView>
    );
}

function Requisito({ texto, valido }) {
    return (
        <View style={styles.requirementRow}>

            <MaterialIcons
                name={valido ? 'check-circle' : 'radio-button-unchecked'}
                size={17}
                color={valido ? colors.success : colors.secondary}
            />

            <Text
                style={[
                    styles.requirementText,
                    valido && { color: colors.success },
                ]}
            >
                {texto}
            </Text>

        </View>
    );
}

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
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.08,
        shadowRadius: 15,
    },

    back: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 18,
    },

    header: {
        alignItems: 'center',
        marginBottom: 25,
    },

    logo: {
        width: 60,
        height: 60,
        borderRadius: 18,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 15,
    },

    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: colors.text,
    },

    subtitle: {
        fontSize: 14,
        color: colors.secondary,
        marginTop: 7,
        textAlign: 'center',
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
        height: 50,
        gap: 10,
        marginBottom: 16,
    },

    input: {
        flex: 1,
        minWidth: 0,
        height: '100%',
        fontSize: 14,
        color: colors.text,
    },

    requirements: {
        backgroundColor: colors.background,
        padding: 14,
        borderRadius: 10,
        marginBottom: 18,
        gap: 7,
    },

    requirementsTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 3,
    },

    requirementRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
    },

    requirementText: {
        fontSize: 12,
        color: colors.secondary,
    },

    button: {
        height: 52,
        borderRadius: 10,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },

    buttonText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.white,
    },

    error: {
        color: colors.error,
        backgroundColor: '#FEF2F2',
        padding: 12,
        borderRadius: 8,
        fontSize: 13,
        marginBottom: 12,
    },

    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 5,
        marginTop: 24,
    },

    footerText: {
        fontSize: 13,
        color: colors.secondary,
    },

    link: {
        fontSize: 13,
        fontWeight: 'bold',
        color: colors.primary,
    },
});