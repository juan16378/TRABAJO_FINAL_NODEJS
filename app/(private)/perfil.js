import React, { useState } from 'react';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Modal,
    ActivityIndicator,
    StyleSheet
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useAuth } from '../../src/context/AuthContext';
import colors from '../../src/styles/colors';

export default function PerfilScreen() {

    const router = useRouter();

    const { usuario, cerrarSesion } = useAuth();

    const [modalVisible, setModalVisible] = useState(false);
    const [cerrando, setCerrando] = useState(false);
    const [error, setError] = useState('');

    // Obtener las iniciales del usuario.
    const iniciales = (usuario?.nombre || 'Usuario')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(palabra => palabra.charAt(0).toUpperCase())
        .join('');

    // Abrir confirmacion de cierre de sesion.
    function abrirConfirmacion() {

        setError('');
        setModalVisible(true);
    }

    // Cancelar cierre de sesion.
    function cancelar() {

        if (!cerrando) {
            setModalVisible(false);
        }
    }

    // Cerrar la sesion del usuario.
    async function confirmarCerrarSesion() {

        if (cerrando) return;

        try {

            setCerrando(true);
            setError('');

            await cerrarSesion();

            setModalVisible(false);

            router.replace('/');

        } catch (error) {

            setError(
                error.message || 'No se pudo cerrar la sesion'
            );

        } finally {

            setCerrando(false);
        }
    }

    // Componente para mostrar la informacion personal.
    function CampoInformacion({ icono, titulo, valor }) {

        return (

            <View style={styles.infoRow}>

                <View style={styles.infoIcon}>

                    <MaterialIcons
                        name={icono}
                        size={23}
                        color={colors.primary}
                    />

                </View>

                <View style={styles.infoContent}>

                    <Text style={styles.infoLabel}>
                        {titulo}
                    </Text>

                    <Text style={styles.infoValue}>
                        {valor}
                    </Text>

                </View>

            </View>
        );
    }

    return (

        <View style={styles.container}>

            {/* ENCABEZADO */}

            <View style={styles.header}>

                <Text style={styles.title}>
                    Mi perfil
                </Text>

                <Text style={styles.subtitle}>
                    Consulta la información de tu cuenta
                </Text>

            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                {/* TARJETA DEL PERFIL */}

                <View style={styles.profileCard}>

                    <View style={styles.avatar}>

                        <Text style={styles.avatarText}>
                            {iniciales}
                        </Text>

                    </View>

                    <Text style={styles.profileName}>
                        {usuario?.nombre || 'Usuario'}
                    </Text>

                    <Text style={styles.profileEmail}>
                        {usuario?.correo || 'Correo no disponible'}
                    </Text>

                    <View style={[
                        styles.statusBadge,
                        !usuario?.verificado && styles.pendingBadge
                    ]}>

                        <MaterialIcons
                            name={
                                usuario?.verificado
                                    ? 'verified'
                                    : 'pending'
                            }
                            size={18}
                            color={
                                usuario?.verificado
                                    ? '#15803D'
                                    : '#B45309'
                            }
                        />

                        <Text style={[
                            styles.statusText,
                            !usuario?.verificado && styles.pendingText
                        ]}>

                            {usuario?.verificado
                                ? 'Cuenta verificada'
                                : 'Cuenta sin verificar'}

                        </Text>

                    </View>

                </View>

                {/* INFORMACION PERSONAL */}

                <Text style={styles.sectionTitle}>
                    Información personal
                </Text>

                <View style={styles.card}>

                    <CampoInformacion
                        icono="person-outline"
                        titulo="Nombre completo"
                        valor={usuario?.nombre || 'No disponible'}
                    />

                    <View style={styles.divider} />

                    <CampoInformacion
                        icono="mail-outline"
                        titulo="Correo electrónico"
                        valor={usuario?.correo || 'No disponible'}
                    />

                    <View style={styles.divider} />

                    <CampoInformacion
                        icono="badge"
                        titulo="Identificador de cuenta"
                        valor={
                            usuario?.id != null
                                ? String(usuario.id)
                                : 'No disponible'
                        }
                    />

                    <View style={styles.divider} />

                    <CampoInformacion
                        icono="verified-user"
                        titulo="Estado de verificación"
                        valor={
                            usuario?.verificado
                                ? 'Verificado'
                                : 'Pendiente'
                        }
                    />

                </View>

                {/* SEGURIDAD */}

                <Text style={styles.sectionTitle}>
                    Seguridad
                </Text>

                <View style={styles.card}>

                    <View style={styles.infoRow}>

                        <View style={styles.securityIcon}>

                            <MaterialIcons
                                name="lock-outline"
                                size={24}
                                color={colors.success}
                            />

                        </View>

                        <View style={styles.infoContent}>

                            <Text style={styles.infoValue}>
                                Sesión autenticada
                            </Text>

                            <Text style={styles.securityDescription}>
                                Tu sesión está protegida mediante
                                un token de autenticación.
                            </Text>

                        </View>

                    </View>

                </View>

                {/* CERRAR SESION */}

                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={abrirConfirmacion}
                >

                    <MaterialIcons
                        name="logout"
                        size={24}
                        color={colors.error}
                    />

                    <Text style={styles.logoutText}>
                        Cerrar sesión
                    </Text>

                </TouchableOpacity>

                {/* INFORMACION DE LA APLICACION */}

                <View style={styles.footer}>

                    <MaterialIcons
                        name="groups"
                        size={32}
                        color={colors.secondary}
                    />

                    <Text style={styles.appName}>
                        Gestión de Personal
                    </Text>

                    <Text style={styles.version}>
                        Versión 1.0.0
                    </Text>

                </View>

            </ScrollView>

            {/* CONFIRMACION DE CIERRE DE SESION */}

            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={cancelar}
            >

                <View style={styles.overlay}>

                    <View style={styles.modal}>

                        <View style={styles.modalIcon}>

                            <MaterialIcons
                                name="logout"
                                size={36}
                                color={colors.error}
                            />

                        </View>

                        <Text style={styles.modalTitle}>
                            Cerrar sesión
                        </Text>

                        <Text style={styles.modalDescription}>
                            ¿Estás seguro de que deseas cerrar sesión?
                            Tendrás que iniciar sesión nuevamente
                            para acceder al sistema.
                        </Text>

                        {!!error && (

                            <View style={styles.errorBox}>

                                <Text style={styles.errorText}>
                                    {error}
                                </Text>

                            </View>

                        )}

                        <View style={styles.modalActions}>

                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={cancelar}
                                disabled={cerrando}
                            >

                                <Text style={styles.cancelText}>
                                    Cancelar
                                </Text>

                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.confirmButton,
                                    cerrando && styles.disabled
                                ]}
                                onPress={confirmarCerrarSesion}
                                disabled={cerrando}
                            >

                                {cerrando ? (

                                    <ActivityIndicator
                                        color="#FFFFFF"
                                    />

                                ) : (

                                    <Text style={styles.confirmText}>
                                        Cerrar sesión
                                    </Text>

                                )}

                            </TouchableOpacity>

                        </View>

                    </View>

                </View>

            </Modal>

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
        maxWidth: 800,
        alignSelf: 'center',
        padding: 20,
        paddingBottom: 35
    },

    profileCard: {
        backgroundColor: colors.primary,
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        marginBottom: 25
    },

    avatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#93C5FD',
        marginBottom: 18
    },

    avatarText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: colors.primary
    },

    profileName: {
        fontSize: 23,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textAlign: 'center'
    },

    profileEmail: {
        fontSize: 14,
        color: '#DBEAFE',
        marginTop: 7,
        textAlign: 'center'
    },

    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        gap: 6,
        marginTop: 16
    },

    statusText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#15803D'
    },

    pendingBadge: {
        backgroundColor: '#FEF3C7'
    },

    pendingText: {
        color: '#B45309'
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 14
    },

    card: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        padding: 18,
        marginBottom: 25
    },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14
    },

    infoIcon: {
        width: 45,
        height: 45,
        borderRadius: 12,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center'
    },

    infoContent: {
        flex: 1,
        minWidth: 0
    },

    infoLabel: {
        fontSize: 12,
        color: colors.secondary,
        marginBottom: 5
    },

    infoValue: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text
    },

    divider: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 16
    },

    securityIcon: {
        width: 45,
        height: 45,
        borderRadius: 12,
        backgroundColor: '#DCFCE7',
        justifyContent: 'center',
        alignItems: 'center'
    },

    securityDescription: {
        fontSize: 12,
        color: colors.secondary,
        lineHeight: 18,
        marginTop: 5
    },

    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        borderRadius: 12,
        minHeight: 52,
        gap: 10,
        padding: 12
    },

    logoutText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.error
    },

    footer: {
        alignItems: 'center',
        marginTop: 35,
        gap: 6
    },

    appName: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.secondary
    },

    version: {
        fontSize: 12,
        color: colors.secondary
    },

    overlay: {
        flex: 1,
        backgroundColor: '#00000070',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },

    modal: {
        width: '100%',
        maxWidth: 440,
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 25
    },

    modalIcon: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 18
    },

    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center'
    },

    modalDescription: {
        fontSize: 14,
        color: colors.secondary,
        textAlign: 'center',
        lineHeight: 22,
        marginVertical: 18
    },

    modalActions: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8
    },

    cancelButton: {
        flex: 1,
        height: 48,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },

    cancelText: {
        color: colors.secondary,
        fontWeight: '600'
    },

    confirmButton: {
        flex: 1,
        height: 48,
        backgroundColor: colors.error,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },

    confirmText: {
        color: '#FFFFFF',
        fontWeight: 'bold'
    },

    disabled: {
        opacity: 0.6
    },

    errorBox: {
        backgroundColor: '#FEF2F2',
        padding: 12,
        borderRadius: 10,
        marginBottom: 15
    },

    errorText: {
        fontSize: 13,
        color: colors.error
    }
});