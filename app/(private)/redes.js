import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    Modal,
    ActivityIndicator,
    StyleSheet
} from 'react-native';

import { MaterialIcons, FontAwesome6 } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

import { useAuth } from '../../src/context/AuthContext';

import {
    listarRedes,
    crearRed,
    actualizarRed,
    eliminarRed
} from '../../src/services/redesservice';

import colors from '../../src/styles/colors';

// Iconos y colores de las redes sociales.
const plataformas = {
    facebook: {
        icono: 'facebook',
        color: '#1877F2',
        fondo: '#DBEAFE'
    },
    instagram: {
        icono: 'instagram',
        color: '#E1306C',
        fondo: '#FCE7F3'
    },
    tiktok: {
        icono: 'tiktok',
        color: '#0F172A',
        fondo: '#E2E8F0'
    },
    linkedin: {
        icono: 'linkedin',
        color: '#0A66C2',
        fondo: '#DBEAFE'
    },
    youtube: {
        icono: 'youtube',
        color: '#FF0000',
        fondo: '#FEE2E2'
    },
    whatsapp: {
        icono: 'whatsapp',
        color: '#16A34A',
        fondo: '#DCFCE7'
    },
    twitter: {
        icono: 'x-twitter',
        color: '#0F172A',
        fondo: '#E2E8F0'
    },
    telegram: {
        icono: 'telegram',
        color: '#0284C7',
        fondo: '#E0F2FE'
    },
    x: {
        icono: 'x-twitter',
        color: '#0F172A',
        fondo: '#E2E8F0'
    }
};

export default function RedesScreen() {

    const { token, cerrarSesion } = useAuth();

    // Estados del listado.
    const [redes, setRedes] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);

    // Estados del formulario.
    const [modalVisible, setModalVisible] = useState(false);
    const [redEditando, setRedEditando] = useState(null);
    const [nombre, setNombre] = useState('');
    const [guardando, setGuardando] = useState(false);

    // Estados de eliminacion.
    const [redEliminar, setRedEliminar] = useState(null);
    const [eliminando, setEliminando] = useState(false);

    // Estados de mensajes.
    const [error, setError] = useState('');
    const [errorFormulario, setErrorFormulario] = useState('');
    const [errorEliminar, setErrorEliminar] = useState('');
    const [mensaje, setMensaje] = useState('');

    // Controlar errores de la API.
    async function manejarError(error, mostrarError = setError) {

        if (error.status === 401) {
            try {
                await cerrarSesion();
            } catch (errorSesion) {
                mostrarError(errorSesion.message);
            }

            return;
        }

        mostrarError(error.message);
    }

    // Listar redes sociales.
    async function cargarRedes() {

        try {
            setCargando(true);
            setError('');

            const datos = await listarRedes(token);

            if (!Array.isArray(datos)) {
                throw new Error('El listado recibido no es valido');
            }

            setRedes(datos);

        } catch (error) {

            await manejarError(error);

        } finally {

            setCargando(false);
        }
    }

    // Actualizar listado al ingresar al modulo.
    useFocusEffect(
        useCallback(() => {

            if (token) {
                cargarRedes();
            }

        }, [token])
    );

    // Buscar redes sociales por nombre.
    const redesFiltradas = redes.filter(red =>
        red.nombre.toLowerCase().includes(
            busqueda.trim().toLowerCase()
        )
    );

    // Abrir formulario de registro.
    function abrirRegistro() {

        setRedEditando(null);
        setNombre('');
        setErrorFormulario('');
        setMensaje('');
        setModalVisible(true);
    }

    // Abrir formulario de edicion.
    function abrirEdicion(red) {

        setRedEditando(red);
        setNombre(red.nombre);
        setErrorFormulario('');
        setMensaje('');
        setModalVisible(true);
    }

    // Cerrar formulario.
    function cerrarFormulario() {

        if (!guardando) {
            setModalVisible(false);
        }
    }

    // Registrar o actualizar una red social.
    async function guardarRed() {

        if (guardando) return;

        const nombreRed = nombre.trim();

        if (!nombreRed) {
            setErrorFormulario('Ingresa el nombre de la red social');
            return;
        }

        if (nombreRed.length > 100) {
            setErrorFormulario('El nombre no puede superar 100 caracteres');
            return;
        }

        // Validar que el nombre no este repetido.
        const existe = redes.some(red =>
            red.nombre.toLowerCase() === nombreRed.toLowerCase() &&
            String(red.id) !== String(redEditando?.id)
        );

        if (existe) {
            setErrorFormulario('Esta red social ya se encuentra registrada');
            return;
        }

        try {

            setGuardando(true);
            setErrorFormulario('');

            const datos = {
                nombre: nombreRed
            };

            if (redEditando) {

                await actualizarRed(
                    token,
                    redEditando.id,
                    datos
                );

                setMensaje('Red social actualizada correctamente');

            } else {

                await crearRed(token, datos);

                setMensaje('Red social registrada correctamente');
            }

            setModalVisible(false);

            await cargarRedes();

        } catch (error) {

            await manejarError(error, setErrorFormulario);

        } finally {

            setGuardando(false);
        }
    }

    // Abrir confirmacion de eliminacion.
    function abrirEliminar(red) {

        setRedEliminar(red);
        setErrorEliminar('');
        setMensaje('');
    }

    // Cancelar eliminacion.
    function cancelarEliminar() {

        if (!eliminando) {
            setRedEliminar(null);
            setErrorEliminar('');
        }
    }

    // Eliminar una red social.
    async function confirmarEliminar() {

        if (!redEliminar || eliminando) return;

        try {

            setEliminando(true);
            setErrorEliminar('');

            await eliminarRed(
                token,
                redEliminar.id
            );

            setRedEliminar(null);

            setMensaje('Red social eliminada correctamente');

            await cargarRedes();

        } catch (error) {

            if (error.status === 409) {

                setErrorEliminar(
                    'No puedes eliminar esta red social porque tiene perfiles asociados.'
                );

            } else {

                await manejarError(error, setErrorEliminar);
            }

        } finally {

            setEliminando(false);
        }
    }

    // Mostrar cada red social.
    function renderRed({ item }) {

        const plataforma =
            plataformas[item.nombre.trim().toLowerCase()];

        return (

            <View style={styles.card}>

                <View style={styles.cardHeader}>

                    <View style={[
                        styles.networkIcon,
                        {
                            backgroundColor:
                                plataforma?.fondo || '#EDE9FE'
                        }
                    ]}>

                        {plataforma ? (

                            <FontAwesome6
                                name={plataforma.icono}
                                size={25}
                                color={plataforma.color}
                            />

                        ) : (

                            <MaterialIcons
                                name="public"
                                size={27}
                                color="#7C3AED"
                            />

                        )}

                    </View>

                    <View style={styles.networkInfo}>

                        <Text style={styles.networkName}>
                            {item.nombre}
                        </Text>

                        <Text style={styles.networkDescription}>
                            Red social
                        </Text>

                    </View>

                </View>

                <View style={styles.cardActions}>

                    <TouchableOpacity
                        style={styles.action}
                        onPress={() => abrirEdicion(item)}
                    >

                        <MaterialIcons
                            name="edit"
                            size={20}
                            color={colors.primary}
                        />

                        <Text style={styles.actionText}>
                            Editar
                        </Text>

                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.action}
                        onPress={() => abrirEliminar(item)}
                    >

                        <MaterialIcons
                            name="delete-outline"
                            size={21}
                            color={colors.error}
                        />

                        <Text style={[
                            styles.actionText,
                            { color: colors.error }
                        ]}>
                            Eliminar
                        </Text>

                    </TouchableOpacity>

                </View>

            </View>
        );
    }

    return (

        <View style={styles.container}>

            {/* ENCABEZADO */}

            <View style={styles.header}>

                <View style={styles.headerInfo}>

                    <Text style={styles.title}>
                        Redes sociales
                    </Text>

                    <Text style={styles.subtitle}>
                        Administra las plataformas sociales
                    </Text>

                </View>

                <TouchableOpacity
                    style={[
                        styles.newButton,
                        cargando && styles.disabled
                    ]}
                    onPress={abrirRegistro}
                    disabled={cargando}
                >

                    <MaterialIcons
                        name="add"
                        size={22}
                        color="#FFFFFF"
                    />

                    <Text style={styles.newButtonText}>
                        Nuevo
                    </Text>

                </TouchableOpacity>

            </View>

            {/* LISTADO DE REDES SOCIALES */}

            <FlatList
                data={redesFiltradas}
                keyExtractor={item => String(item.id)}
                renderItem={renderRed}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                refreshing={cargando}
                onRefresh={cargarRedes}
                keyboardShouldPersistTaps="handled"

                ListHeaderComponent={

                    <>

                        {/* CONTADOR */}

                        <View style={styles.summary}>

                            <View>

                                <Text style={styles.summaryLabel}>
                                    Total de redes sociales
                                </Text>

                                <Text style={styles.summaryNumber}>
                                    {cargando ? '—' : redes.length}
                                </Text>

                                <Text style={styles.summaryLabel}>
                                    Plataformas registradas
                                </Text>

                            </View>

                            <MaterialIcons
                                name="public"
                                size={55}
                                color="#FFFFFF"
                            />

                        </View>

                        {/* BUSCADOR */}

                        <View style={styles.searchContainer}>

                            <MaterialIcons
                                name="search"
                                size={23}
                                color={colors.secondary}
                            />

                            <TextInput
                                style={styles.searchInput}
                                placeholder="Buscar red social..."
                                placeholderTextColor={colors.secondary}
                                value={busqueda}
                                onChangeText={setBusqueda}
                            />

                            {!!busqueda && (

                                <TouchableOpacity
                                    onPress={() => setBusqueda('')}
                                >

                                    <MaterialIcons
                                        name="close"
                                        size={20}
                                        color={colors.secondary}
                                    />

                                </TouchableOpacity>

                            )}

                        </View>

                        {/* MENSAJES */}

                        {!!mensaje && (

                            <View style={styles.successBox}>

                                <MaterialIcons
                                    name="check-circle"
                                    size={21}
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

                        {!!error && (

                            <View style={styles.errorBox}>

                                <Text style={styles.errorText}>
                                    {error}
                                </Text>

                            </View>

                        )}

                        <View style={styles.listHeader}>

                            <Text style={styles.listTitle}>
                                Listado de redes sociales
                            </Text>

                            <TouchableOpacity
                                onPress={cargarRedes}
                                disabled={cargando}
                            >

                                <MaterialIcons
                                    name="refresh"
                                    size={25}
                                    color={colors.primary}
                                />

                            </TouchableOpacity>

                        </View>

                    </>
                }

                ListEmptyComponent={

                    <View style={styles.empty}>

                        {cargando ? (

                            <ActivityIndicator
                                size="large"
                                color={colors.primary}
                            />

                        ) : (

                            <MaterialIcons
                                name="public-off"
                                size={55}
                                color={colors.secondary}
                            />

                        )}

                        <Text style={styles.emptyText}>
                            {cargando
                                ? 'Cargando redes sociales...'
                                : error
                                    ? 'No se pudo cargar el listado'
                                    : 'No se encontraron redes sociales'}
                        </Text>

                    </View>
                }
            />

            {/* FORMULARIO DE REGISTRO Y EDICION */}

            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={cerrarFormulario}
            >

                <View style={styles.overlay}>

                    <View style={styles.modal}>

                        <View style={styles.modalHeader}>

                            <Text style={styles.modalTitle}>
                                {redEditando
                                    ? 'Editar red social'
                                    : 'Nueva red social'}
                            </Text>

                            <TouchableOpacity
                                onPress={cerrarFormulario}
                                disabled={guardando}
                            >

                                <MaterialIcons
                                    name="close"
                                    size={25}
                                    color={colors.secondary}
                                />

                            </TouchableOpacity>

                        </View>

                        <Text style={styles.modalSubtitle}>
                            Ingresa la información de la plataforma.
                        </Text>

                        {!!errorFormulario && (

                            <View style={styles.errorBox}>

                                <Text style={styles.errorText}>
                                    {errorFormulario}
                                </Text>

                            </View>

                        )}

                        <Text style={styles.label}>
                            Nombre de la red social
                        </Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Ejemplo: WhatsApp"
                            placeholderTextColor={colors.secondary}
                            value={nombre}
                            onChangeText={setNombre}
                            maxLength={100}
                            editable={!guardando}
                        />

                        <View style={styles.modalActions}>

                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={cerrarFormulario}
                                disabled={guardando}
                            >

                                <Text style={styles.cancelText}>
                                    Cancelar
                                </Text>

                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.saveButton,
                                    guardando && styles.disabled
                                ]}
                                onPress={guardarRed}
                                disabled={guardando}
                            >

                                {guardando ? (

                                    <ActivityIndicator
                                        color="#FFFFFF"
                                    />

                                ) : (

                                    <Text style={styles.saveText}>
                                        Guardar
                                    </Text>

                                )}

                            </TouchableOpacity>

                        </View>

                    </View>

                </View>

            </Modal>

            {/* MODAL DE ELIMINACION */}

            <Modal
                visible={!!redEliminar}
                transparent
                animationType="fade"
                onRequestClose={cancelarEliminar}
            >

                <View style={styles.overlay}>

                    <View style={styles.modal}>

                        <View style={styles.deleteIcon}>

                            <MaterialIcons
                                name="delete-outline"
                                size={36}
                                color={colors.error}
                            />

                        </View>

                        <Text style={styles.deleteTitle}>
                            Eliminar red social
                        </Text>

                        <Text style={styles.deleteDescription}>
                            ¿Estás seguro de eliminar{' '}
                            <Text style={styles.bold}>
                                {redEliminar?.nombre}
                            </Text>
                            ?
                        </Text>

                        <Text style={styles.warning}>
                            Esta acción es permanente. Solo puedes
                            eliminar redes sin perfiles asociados.
                        </Text>

                        {!!errorEliminar && (

                            <View style={styles.errorBox}>

                                <Text style={styles.errorText}>
                                    {errorEliminar}
                                </Text>

                            </View>

                        )}

                        <View style={styles.modalActions}>

                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={cancelarEliminar}
                                disabled={eliminando}
                            >

                                <Text style={styles.cancelText}>
                                    Cancelar
                                </Text>

                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.deleteButton,
                                    eliminando && styles.disabled
                                ]}
                                onPress={confirmarEliminar}
                                disabled={eliminando}
                            >

                                {eliminando ? (

                                    <ActivityIndicator
                                        color="#FFFFFF"
                                    />

                                ) : (

                                    <Text style={styles.saveText}>
                                        Eliminar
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
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        padding: 20,
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border
    },

    headerInfo: {
        flex: 1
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

    newButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primary,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 10,
        gap: 5
    },

    newButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 13
    },

    content: {
        width: '100%',
        maxWidth: 1000,
        alignSelf: 'center',
        padding: 20,
        paddingBottom: 30
    },

    summary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.primary,
        padding: 24,
        borderRadius: 18,
        marginBottom: 20
    },

    summaryLabel: {
        color: '#DBEAFE',
        fontSize: 13
    },

    summaryNumber: {
        color: '#FFFFFF',
        fontSize: 35,
        fontWeight: 'bold',
        marginVertical: 5
    },

    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        paddingHorizontal: 14,
        height: 50,
        gap: 10,
        marginBottom: 20
    },

    searchInput: {
        flex: 1,
        height: '100%',
        fontSize: 14,
        color: colors.text
    },

    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15
    },

    listTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: colors.text
    },

    card: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 15,
        padding: 16,
        marginBottom: 12
    },

    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },

    networkIcon: {
        width: 50,
        height: 50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },

    networkInfo: {
        flex: 1
    },

    networkName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text
    },

    networkDescription: {
        fontSize: 13,
        color: colors.secondary,
        marginTop: 5
    },

    cardActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0',
        paddingTop: 13,
        marginTop: 15
    },

    action: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 5
    },

    actionText: {
        color: colors.primary,
        fontSize: 13,
        fontWeight: '600'
    },

    empty: {
        alignItems: 'center',
        paddingVertical: 45,
        gap: 15
    },

    emptyText: {
        color: colors.secondary,
        fontSize: 14,
        textAlign: 'center'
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
        maxWidth: 460,
        backgroundColor: colors.white,
        padding: 24,
        borderRadius: 20
    },

    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    modalTitle: {
        flex: 1,
        fontSize: 21,
        fontWeight: 'bold',
        color: colors.text
    },

    modalSubtitle: {
        fontSize: 13,
        color: colors.secondary,
        marginTop: 8,
        marginBottom: 24
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8
    },

    input: {
        height: 48,
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        paddingHorizontal: 13,
        color: colors.text,
        fontSize: 14,
        marginBottom: 18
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

    saveButton: {
        flex: 1,
        height: 48,
        backgroundColor: colors.primary,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },

    saveText: {
        color: '#FFFFFF',
        fontWeight: 'bold'
    },

    disabled: {
        opacity: 0.6
    },

    deleteIcon: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 18
    },

    deleteTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center'
    },

    deleteDescription: {
        fontSize: 14,
        color: colors.secondary,
        textAlign: 'center',
        lineHeight: 22,
        marginVertical: 15
    },

    bold: {
        fontWeight: 'bold',
        color: colors.text
    },

    warning: {
        backgroundColor: '#FEF2F2',
        color: colors.error,
        padding: 12,
        borderRadius: 10,
        fontSize: 12,
        textAlign: 'center',
        marginBottom: 18
    },

    deleteButton: {
        flex: 1,
        height: 48,
        backgroundColor: colors.error,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },

    errorBox: {
        backgroundColor: '#FEF2F2',
        borderRadius: 10,
        padding: 12,
        marginBottom: 15
    },

    errorText: {
        color: colors.error,
        fontSize: 13
    },

    successBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DCFCE7',
        borderRadius: 10,
        padding: 12,
        marginBottom: 15,
        gap: 8
    },

    successText: {
        flex: 1,
        color: colors.success,
        fontSize: 13
    }
});