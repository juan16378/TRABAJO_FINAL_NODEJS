import React, { useState } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    useWindowDimensions
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useAuth } from '../../src/context/AuthContext';
import colors from '../../src/styles/colors';

// Modulos disponibles y sus rutas.
const modulos = [
    {
        id: 1,
        nombre: 'Usuarios',
        descripcion: 'Gestionar personas',
        icono: 'groups',
        color: '#1E40AF',
        fondo: '#DBEAFE',
        ruta: '/usuarios'
    },
    {
        id: 2,
        nombre: 'Teléfonos',
        descripcion: 'Datos de contacto',
        icono: 'phone',
        color: '#15803D',
        fondo: '#DCFCE7',
        ruta: '/telefonos'
    },
    {
        id: 3,
        nombre: 'Redes sociales',
        descripcion: 'Administrar redes',
        icono: 'public',
        color: '#7C3AED',
        fondo: '#EDE9FE',
        ruta: '/redes'
    },
    {
        id: 4,
        nombre: 'Perfiles sociales',
        descripcion: 'Vincular perfiles',
        icono: 'share',
        color: '#C2410C',
        fondo: '#FFEDD5',
        ruta: '/perfiles'
    },
    {
        id: 5,
        nombre: 'Reportes',
        descripcion: 'Generar archivos PDF',
        icono: 'picture-as-pdf',
        color: '#B91C1C',
        fondo: '#FEE2E2',
        ruta: '/reportes'
    },
    {
        id: 6,
        nombre: 'Mi perfil',
        descripcion: 'Información de cuenta',
        icono: 'account-circle',
        color: '#0369A1',
        fondo: '#E0F2FE',
        ruta: '/perfil'
    }
];

export default function InicioScreen() {

    const router = useRouter();

    const { usuario, cerrarSesion } = useAuth();

    const { width } = useWindowDimensions();

    const [cerrando, setCerrando] = useState(false);
    const [mensaje, setMensaje] = useState('');

    // Cerrar la sesion del usuario.
    async function salir() {

        try {

            setCerrando(true);
            setMensaje('');

            await cerrarSesion();

            router.replace('/');

        } catch (error) {

            setMensaje(error.message);

        } finally {

            setCerrando(false);
        }
    }

    // Navegar al modulo seleccionado.
    function abrirModulo(ruta) {

        router.navigate(ruta);
    }

    return (

        <View style={styles.container}>

            {/* ENCABEZADO */}

            <View style={styles.header}>

                <View style={styles.logo}>

                    <MaterialIcons
                        name="groups"
                        size={28}
                        color="#FFFFFF"
                    />

                </View>

                <View style={styles.headerInfo}>

                    <Text style={styles.headerTitle}>
                        Gestión de Personal
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        Panel principal
                    </Text>

                </View>

                <TouchableOpacity
                    style={styles.logout}
                    onPress={salir}
                    disabled={cerrando}
                    accessibilityLabel="Cerrar sesión"
                >

                    {cerrando ? (

                        <ActivityIndicator
                            color={colors.error}
                        />

                    ) : (

                        <MaterialIcons
                            name="logout"
                            size={24}
                            color={colors.error}
                        />

                    )}

                </TouchableOpacity>

            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                {/* TARJETA DE BIENVENIDA */}

                <View style={styles.welcome}>

                    <Text style={styles.welcomeSubtitle}>
                        Bienvenido a tu espacio de trabajo
                    </Text>

                    <Text style={styles.welcomeTitle}>
                        ¡Hola, {usuario?.nombre || 'Usuario'}!
                    </Text>

                    <Text style={styles.welcomeDescription}>
                        Administra la información de tu personal
                        desde un solo lugar.
                    </Text>

                    <View style={styles.session}>

                        <MaterialIcons
                            name="verified-user"
                            size={17}
                            color="#FFFFFF"
                        />

                        <Text style={styles.sessionText}>
                            Sesión autenticada
                        </Text>

                    </View>

                </View>

                {/* TITULO DE LOS MODULOS */}

                <Text style={styles.sectionTitle}>
                    Módulos de gestión
                </Text>

                <Text style={styles.sectionSubtitle}>
                    Selecciona el módulo que deseas administrar.
                </Text>

                {/* MENSAJE DE ERROR */}

                {mensaje !== '' && (

                    <View style={styles.message}>

                        <MaterialIcons
                            name="error-outline"
                            size={21}
                            color={colors.error}
                        />

                        <Text style={styles.messageText}>
                            {mensaje}
                        </Text>

                        <TouchableOpacity
                            onPress={() => setMensaje('')}
                        >

                            <MaterialIcons
                                name="close"
                                size={20}
                                color={colors.secondary}
                            />

                        </TouchableOpacity>

                    </View>

                )}

                {/* TARJETAS DE LOS MODULOS */}

                <View style={styles.grid}>

                    {modulos.map(modulo => (

                        <TouchableOpacity
                            key={modulo.id}
                            style={[
                                styles.card,
                                {
                                    width: width >= 768
                                        ? '32%'
                                        : '48%'
                                }
                            ]}
                            activeOpacity={0.7}
                            onPress={() =>
                                abrirModulo(modulo.ruta)
                            }
                            disabled={cerrando}
                        >

                            <View
                                style={[
                                    styles.iconContainer,
                                    {
                                        backgroundColor: modulo.fondo
                                    }
                                ]}
                            >

                                <MaterialIcons
                                    name={modulo.icono}
                                    size={27}
                                    color={modulo.color}
                                />

                            </View>

                            <Text style={styles.cardTitle}>
                                {modulo.nombre}
                            </Text>

                            <Text style={styles.cardDescription}>
                                {modulo.descripcion}
                            </Text>

                            <View style={styles.cardFooter}>

                                <Text style={styles.cardLink}>
                                    Ingresar
                                </Text>

                                <MaterialIcons
                                    name="arrow-forward"
                                    size={18}
                                    color={colors.primary}
                                />

                            </View>

                        </TouchableOpacity>

                    ))}

                </View>

                <Text style={styles.footer}>
                    Sistema de Gestión de Personal
                </Text>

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
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        padding: 18,
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border
    },

    logo: {
        width: 45,
        height: 45,
        borderRadius: 13,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center'
    },

    headerInfo: {
        flex: 1
    },

    headerTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text
    },

    headerSubtitle: {
        fontSize: 12,
        color: colors.secondary,
        marginTop: 3
    },

    logout: {
        width: 43,
        height: 43,
        backgroundColor: '#FEF2F2',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },

    content: {
        padding: 20,
        width: '100%',
        maxWidth: 1000,
        alignSelf: 'center'
    },

    welcome: {
        backgroundColor: colors.primary,
        borderRadius: 20,
        padding: 24,
        marginBottom: 28
    },

    welcomeSubtitle: {
        color: '#DBEAFE',
        fontSize: 13
    },

    welcomeTitle: {
        color: '#FFFFFF',
        fontSize: 27,
        fontWeight: 'bold',
        marginVertical: 10
    },

    welcomeDescription: {
        color: '#DBEAFE',
        fontSize: 14,
        lineHeight: 22
    },

    session: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: '#FFFFFF20',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        marginTop: 20,
        gap: 7
    },

    sessionText: {
        color: '#FFFFFF',
        fontSize: 12
    },

    sectionTitle: {
        fontSize: 21,
        fontWeight: 'bold',
        color: colors.text
    },

    sectionSubtitle: {
        fontSize: 13,
        color: colors.secondary,
        marginTop: 6,
        marginBottom: 20
    },

    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 15
    },

    card: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        elevation: 2
    },

    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15
    },

    cardTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.text
    },

    cardDescription: {
        fontSize: 12,
        color: colors.secondary,
        marginTop: 6,
        minHeight: 34
    },

    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0'
    },

    cardLink: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.primary
    },

    message: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF2F2',
        borderRadius: 10,
        padding: 12,
        marginBottom: 18,
        gap: 10
    },

    messageText: {
        flex: 1,
        color: colors.error,
        fontSize: 13
    },

    footer: {
        textAlign: 'center',
        fontSize: 12,
        color: colors.secondary,
        marginVertical: 25
    }
});