import React, { useState, useCallback } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    Modal,
    ScrollView,
    ActivityIndicator,
    StyleSheet
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useFocusEffect } from 'expo-router';

import { useAuth } from '../../src/context/AuthContext';
import { listarUsuarios } from '../../src/services/usuarioservice';

import {
    listarTelefonos,
    crearTelefono,
    actualizarTelefono,
    eliminarTelefono
} from '../../src/services/telefonoservice';

import colors from '../../src/styles/colors';

// Tipos de telefono permitidos.
const tipos = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

// Valores iniciales del formulario.
const formularioInicial = {
    usuario_id: '',
    numero: '',
    tipo: 'Celular'
};

export default function TelefonosScreen() {

    const { token, cerrarSesion } = useAuth();

    // Estados del listado.
    const [telefonos, setTelefonos] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);

    // Estados del formulario.
    const [modalVisible, setModalVisible] = useState(false);
    const [telefonoEditando, setTelefonoEditando] = useState(null);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [guardando, setGuardando] = useState(false);

    // Estados de eliminacion.
    const [telefonoEliminar, setTelefonoEliminar] = useState(null);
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

    // Consultar telefonos y usuarios.
    async function cargarDatos() {

        try {

            setCargando(true);
            setError('');

            const [datosTelefonos, datosUsuarios] = await Promise.all([
                listarTelefonos(token),
                listarUsuarios(token)
            ]);

            if (
                !Array.isArray(datosTelefonos) ||
                !Array.isArray(datosUsuarios)
            ) {
                throw new Error('Los datos recibidos no son validos');
            }

            setTelefonos(datosTelefonos);
            setUsuarios(datosUsuarios);

        } catch (error) {

            await manejarError(error);

        } finally {

            setCargando(false);
        }
    }

    // Cargar datos al ingresar al modulo.
    useFocusEffect(
        useCallback(() => {

            if (token) {
                cargarDatos();
            }

        }, [token])
    );

    // Obtener el nombre del usuario asociado.
    function obtenerNombreUsuario(id) {

        const usuario = usuarios.find(
            item => String(item.id) === String(id)
        );

        return usuario
            ? `${usuario.nombre} ${usuario.apellido}`
            : `Usuario #${id}`;
    }

    // Filtrar telefonos.
    const telefonosFiltrados = telefonos.filter(telefono => {

        const texto = `
            ${telefono.numero}
            ${telefono.tipo}
            ${obtenerNombreUsuario(telefono.usuario_id)}
        `.toLowerCase();

        return texto.includes(
            busqueda.trim().toLowerCase()
        );
    });

    // Abrir formulario de registro.
    function abrirRegistro() {

        setTelefonoEditando(null);
        setFormulario({ ...formularioInicial });
        setErrorFormulario('');
        setMensaje('');
        setModalVisible(true);
    }

    // Abrir formulario de edicion.
    function abrirEdicion(telefono) {

        setTelefonoEditando(telefono);

        setFormulario({
            usuario_id: String(telefono.usuario_id),
            numero: String(telefono.numero),
            tipo: telefono.tipo
        });

        setErrorFormulario('');
        setMensaje('');
        setModalVisible(true);
    }

    // Actualizar los campos.
    function cambiarCampo(campo, valor) {

        setFormulario(anterior => ({
            ...anterior,
            [campo]: valor
        }));
    }

    // Registrar o actualizar un telefono.
    async function guardarTelefono() {

        if (guardando) return;

        const datos = {
            usuario_id: Number(formulario.usuario_id),
            numero: formulario.numero.trim(),
            tipo: formulario.tipo
        };

        const usuarioExiste = usuarios.some(
            usuario => Number(usuario.id) === datos.usuario_id
        );

        if (!usuarioExiste) {

            setErrorFormulario('Selecciona un usuario valido');
            return;
        }

        if (!/^\+?\d{7,15}$/.test(datos.numero)) {

            setErrorFormulario(
                'El numero debe tener entre 7 y 15 digitos'
            );

            return;
        }

        if (!tipos.includes(datos.tipo)) {

            setErrorFormulario('Selecciona un tipo de telefono valido');
            return;
        }

        try {

            setGuardando(true);
            setErrorFormulario('');

            if (telefonoEditando) {

                await actualizarTelefono(
                    token,
                    telefonoEditando.id,
                    datos
                );

                setMensaje('Telefono actualizado correctamente');

            } else {

                await crearTelefono(token, datos);

                setMensaje('Telefono registrado correctamente');
            }

            setModalVisible(false);

            await cargarDatos();

        } catch (error) {

            await manejarError(error, setErrorFormulario);

        } finally {

            setGuardando(false);
        }
    }

    // Cerrar formulario.
    function cerrarFormulario() {

        if (!guardando) {
            setModalVisible(false);
        }
    }

    // Abrir confirmacion de eliminacion.
    function abrirEliminar(telefono) {

        setTelefonoEliminar(telefono);
        setErrorEliminar('');
        setMensaje('');
    }

    // Cancelar eliminacion.
    function cancelarEliminar() {

        if (!eliminando) {

            setTelefonoEliminar(null);
            setErrorEliminar('');
        }
    }

    // Eliminar telefono.
    async function confirmarEliminar() {

        if (!telefonoEliminar || eliminando) return;

        try {

            setEliminando(true);
            setErrorEliminar('');

            await eliminarTelefono(
                token,
                telefonoEliminar.id
            );

            setTelefonoEliminar(null);

            setMensaje('Telefono eliminado correctamente');

            await cargarDatos();

        } catch (error) {

            await manejarError(error, setErrorEliminar);

        } finally {

            setEliminando(false);
        }
    }

    // Obtener icono segun el tipo de telefono.
    function obtenerIcono(tipo) {

        const iconos = {
            Celular: 'smartphone',
            Fijo: 'phone',
            Trabajo: 'work-outline',
            Otro: 'contact-phone'
        };

        return iconos[tipo] || 'phone';
    }

    // Mostrar cada telefono.
    function renderTelefono({ item }) {

        return (

            <View style={styles.card}>

                <View style={styles.cardHeader}>

                    <View style={styles.phoneIcon}>

                        <MaterialIcons
                            name={obtenerIcono(item.tipo)}
                            size={25}
                            color="#15803D"
                        />

                    </View>

                    <View style={styles.phoneInfo}>

                        <Text style={styles.phoneNumber}>
                            {item.numero}
                        </Text>

                        <Text style={styles.phoneUser}>
                            {obtenerNombreUsuario(item.usuario_id)}
                        </Text>

                    </View>

                    <View style={styles.typeBadge}>

                        <Text style={styles.typeText}>
                            {item.tipo}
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
                        Teléfonos
                    </Text>

                    <Text style={styles.subtitle}>
                        Administra los números de contacto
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

            {/* LISTADO DE TELEFONOS */}

            <FlatList
                data={telefonosFiltrados}
                keyExtractor={item => String(item.id)}
                renderItem={renderTelefono}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                refreshing={cargando}
                onRefresh={cargarDatos}
                keyboardShouldPersistTaps="handled"

                ListHeaderComponent={

                    <>

                        {/* CONTADOR */}

                        <View style={styles.summary}>

                            <View>

                                <Text style={styles.summaryLabel}>
                                    Total de teléfonos
                                </Text>

                                <Text style={styles.summaryNumber}>
                                    {cargando ? '—' : telefonos.length}
                                </Text>

                                <Text style={styles.summaryLabel}>
                                    Contactos registrados
                                </Text>

                            </View>

                            <MaterialIcons
                                name="phone-in-talk"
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
                                placeholder="Buscar teléfono o usuario..."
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
                                Listado de teléfonos
                            </Text>

                            <TouchableOpacity
                                onPress={cargarDatos}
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
                                name="phone-disabled"
                                size={55}
                                color={colors.secondary}
                            />

                        )}

                        <Text style={styles.emptyText}>
                            {cargando
                                ? 'Cargando teléfonos...'
                                : error
                                    ? 'No se pudo cargar el listado'
                                    : 'No se encontraron teléfonos'}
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

                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >

                            <View style={styles.modalHeader}>

                                <Text style={styles.modalTitle}>
                                    {telefonoEditando
                                        ? 'Editar teléfono'
                                        : 'Nuevo teléfono'}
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
                                Completa la información de contacto.
                            </Text>

                            {!!errorFormulario && (

                                <View style={styles.errorBox}>

                                    <Text style={styles.errorText}>
                                        {errorFormulario}
                                    </Text>

                                </View>

                            )}

                            {/* SELECTOR DE USUARIOS */}

                            <Text style={styles.label}>
                                Usuario
                            </Text>

                            <View style={styles.pickerContainer}>

                                <Picker
                                    style={styles.picker}
                                    selectedValue={formulario.usuario_id}
                                    enabled={!guardando}
                                    onValueChange={valor =>
                                        cambiarCampo('usuario_id', valor)
                                    }
                                >

                                    <Picker.Item
                                        label="Selecciona un usuario"
                                        value=""
                                    />

                                    {usuarios.map(usuario => (

                                        <Picker.Item
                                            key={usuario.id}
                                            label={
                                                `${usuario.nombre} ${usuario.apellido}`
                                            }
                                            value={String(usuario.id)}
                                        />

                                    ))}

                                </Picker>

                            </View>

                            {usuarios.length === 0 && (

                                <Text style={styles.helpText}>
                                    Debes registrar un usuario primero.
                                </Text>

                            )}

                            {/* NUMERO DE TELEFONO */}

                            <Text style={styles.label}>
                                Número de teléfono
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Ingresa el número"
                                placeholderTextColor={colors.secondary}
                                keyboardType="phone-pad"
                                maxLength={16}
                                value={formulario.numero}
                                editable={!guardando}
                                onChangeText={valor =>
                                    cambiarCampo('numero', valor)
                                }
                            />

                            {/* SELECTOR DE TIPOS */}

                            <Text style={styles.label}>
                                Tipo de teléfono
                            </Text>

                            <View style={styles.pickerContainer}>

                                <Picker
                                    style={styles.picker}
                                    selectedValue={formulario.tipo}
                                    enabled={!guardando}
                                    onValueChange={valor =>
                                        cambiarCampo('tipo', valor)
                                    }
                                >

                                    {tipos.map(tipo => (

                                        <Picker.Item
                                            key={tipo}
                                            label={tipo}
                                            value={tipo}
                                        />

                                    ))}

                                </Picker>

                            </View>

                            {/* BOTONES */}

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
                                        (guardando || usuarios.length === 0)
                                            && styles.disabled
                                    ]}
                                    onPress={guardarTelefono}
                                    disabled={
                                        guardando || usuarios.length === 0
                                    }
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

                        </ScrollView>

                    </View>

                </View>

            </Modal>

            {/* MODAL DE ELIMINACION */}

            <Modal
                visible={!!telefonoEliminar}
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
                            Eliminar teléfono
                        </Text>

                        <Text style={styles.deleteDescription}>
                            ¿Estás seguro de eliminar el número{' '}
                            <Text style={styles.bold}>
                                {telefonoEliminar?.numero}
                            </Text>
                            ?
                        </Text>

                        <Text style={styles.warning}>
                            El teléfono dejará de aparecer en los
                            contactos activos del usuario.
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

    phoneIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#DCFCE7',
        justifyContent: 'center',
        alignItems: 'center'
    },

    phoneInfo: {
        flex: 1
    },

    phoneNumber: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text
    },

    phoneUser: {
        fontSize: 13,
        color: colors.secondary,
        marginTop: 5
    },

    typeBadge: {
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 7
    },

    typeText: {
        color: '#15803D',
        fontSize: 11,
        fontWeight: '600'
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
        maxHeight: '90%',
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 24
    },

    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    modalTitle: {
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

    pickerContainer: {
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        overflow: 'hidden',
        marginBottom: 18
    },

    picker: {
        width: '100%',
        minHeight: 48,
        color: colors.text,
        backgroundColor: colors.background,
        borderWidth: 0,
        fontSize: 14
    },

    helpText: {
        color: colors.error,
        fontSize: 12,
        marginBottom: 15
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