import React, { useState, useCallback, useRef } from 'react';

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
import { useFocusEffect } from 'expo-router';

import { useAuth } from '../../src/context/AuthContext';

import {
    listarUsuarios,
    consultarUsuario,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario
} from '../../src/services/usuarioservice';

import EliminarUsuario from '../../src/components/usuarios/EliminarUsuario';
import DetalleUsuario from '../../src/components/usuarios/DetalleUsuario';

import colors from '../../src/styles/colors';

// Valores iniciales del formulario.
const formularioInicial = {
    nombre: '',
    apellido: '',
    fecha_nacimiento: '',
    ciudad: ''
};

// Campos del formulario.
const campos = [
    {
        nombre: 'nombre',
        titulo: 'Nombre',
        placeholder: 'Ingresa el nombre',
        maxLength: 100
    },
    {
        nombre: 'apellido',
        titulo: 'Apellido',
        placeholder: 'Ingresa el apellido',
        maxLength: 100
    },
    {
        nombre: 'fecha_nacimiento',
        titulo: 'Fecha de nacimiento',
        placeholder: 'AAAA-MM-DD',
        maxLength: 10
    },
    {
        nombre: 'ciudad',
        titulo: 'Ciudad',
        placeholder: 'Ingresa la ciudad',
        maxLength: 100
    }
];

export default function UsuariosScreen() {

    const { token, cerrarSesion } = useAuth();

    // Estados del listado.
    const [usuarios, setUsuarios] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);

    // Estados del formulario.
    const [modalVisible, setModalVisible] = useState(false);
    const [usuarioEditando, setUsuarioEditando] = useState(null);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [guardando, setGuardando] = useState(false);

    // Estados de eliminacion.
    const [usuarioEliminar, setUsuarioEliminar] = useState(null);
    const [eliminando, setEliminando] = useState(false);
    const [errorEliminar, setErrorEliminar] = useState('');

    // Estados de detalles.
    const [detalleVisible, setDetalleVisible] = useState(false);
    const [usuarioDetalle, setUsuarioDetalle] = useState(null);
    const [cargandoDetalle, setCargandoDetalle] = useState(false);
    const [errorDetalle, setErrorDetalle] = useState('');

    const solicitudDetalle = useRef(0);

    // Estados de mensajes.
    const [error, setError] = useState('');
    const [errorFormulario, setErrorFormulario] = useState('');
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

    // Listar usuarios.
    async function cargarUsuarios() {

        try {

            setCargando(true);
            setError('');

            const datos = await listarUsuarios(token);

            if (!Array.isArray(datos)) {
                throw new Error('El listado recibido no es valido');
            }

            setUsuarios(datos);

        } catch (error) {

            await manejarError(error);

        } finally {

            setCargando(false);
        }
    }

    // Actualizar el listado al ingresar al modulo.
    useFocusEffect(

        useCallback(() => {

            if (token) {
                cargarUsuarios();
            }

        }, [token])

    );

    // Buscador de usuarios.
    const usuariosFiltrados = usuarios.filter(usuario => {

        const texto = `${usuario.nombre} ${usuario.apellido} ${usuario.ciudad}`;

        return texto.toLowerCase().includes(
            busqueda.trim().toLowerCase()
        );
    });

    // Abrir formulario de registro.
    function abrirRegistro() {

        setUsuarioEditando(null);
        setFormulario({ ...formularioInicial });
        setErrorFormulario('');
        setMensaje('');
        setModalVisible(true);
    }

    // Abrir formulario de edicion.
    function abrirEdicion(usuario) {

        setUsuarioEditando(usuario);

        setFormulario({
            nombre: usuario.nombre,
            apellido: usuario.apellido,
            fecha_nacimiento: String(
                usuario.fecha_nacimiento
            ).slice(0, 10),
            ciudad: usuario.ciudad
        });

        setErrorFormulario('');
        setMensaje('');
        setModalVisible(true);
    }

    // Cambiar un campo del formulario.
    function cambiarCampo(campo, valor) {

        setFormulario(anterior => ({
            ...anterior,
            [campo]: valor
        }));
    }

    // Validar la fecha de nacimiento.
    function fechaValida(fecha) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
            return false;
        }

        const fechaObjeto = new Date(`${fecha}T00:00:00Z`);

        if (Number.isNaN(fechaObjeto.getTime())) {
            return false;
        }

        const hoy = new Date();

        const fechaActual = [
            hoy.getFullYear(),
            String(hoy.getMonth() + 1).padStart(2, '0'),
            String(hoy.getDate()).padStart(2, '0')
        ].join('-');

        return (
            fechaObjeto.toISOString().slice(0, 10) === fecha &&
            fecha <= fechaActual
        );
    }

    // Registrar o actualizar un usuario.
    async function guardarUsuario() {

        if (guardando) return;

        const datos = {
            nombre: formulario.nombre.trim(),
            apellido: formulario.apellido.trim(),
            fecha_nacimiento: formulario.fecha_nacimiento.trim(),
            ciudad: formulario.ciudad.trim()
        };

        if (Object.values(datos).some(valor => !valor)) {

            setErrorFormulario('Completa todos los campos');
            return;
        }

        if (!fechaValida(datos.fecha_nacimiento)) {

            setErrorFormulario(
                'Ingresa una fecha de nacimiento valida: AAAA-MM-DD'
            );

            return;
        }

        try {

            setGuardando(true);
            setErrorFormulario('');

            if (usuarioEditando) {

                await actualizarUsuario(
                    token,
                    usuarioEditando.id,
                    datos
                );

                setMensaje('Usuario actualizado correctamente');

            } else {

                await crearUsuario(token, datos);

                setMensaje('Usuario registrado correctamente');
            }

            setModalVisible(false);

            await cargarUsuarios();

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
    function abrirEliminar(usuario) {

        setUsuarioEliminar(usuario);
        setErrorEliminar('');
        setMensaje('');
    }

    // Cancelar eliminacion.
    function cancelarEliminar() {

        if (!eliminando) {

            setUsuarioEliminar(null);
            setErrorEliminar('');
        }
    }

    // Confirmar eliminacion del usuario.
    async function confirmarEliminar() {

        if (!usuarioEliminar || eliminando) return;

        try {

            setEliminando(true);
            setErrorEliminar('');

            await eliminarUsuario(
                token,
                usuarioEliminar.id
            );

            setUsuarioEliminar(null);

            setMensaje('Usuario eliminado correctamente');

            await cargarUsuarios();

        } catch (error) {

            await manejarError(error, setErrorEliminar);

        } finally {

            setEliminando(false);
        }
    }

    // Consultar informacion detallada.
    async function abrirDetalle(usuario) {

        const solicitud = ++solicitudDetalle.current;

        try {

            setDetalleVisible(true);
            setUsuarioDetalle(null);
            setCargandoDetalle(true);
            setErrorDetalle('');

            const datos = await consultarUsuario(
                token,
                usuario.id
            );

            if (solicitud !== solicitudDetalle.current) return;

            if (!datos || datos.id == null) {
                throw new Error('No se encontro la informacion');
            }

            setUsuarioDetalle(datos);

        } catch (error) {

            if (solicitud === solicitudDetalle.current) {

                await manejarError(error, setErrorDetalle);
            }

        } finally {

            if (solicitud === solicitudDetalle.current) {

                setCargandoDetalle(false);
            }
        }
    }

    // Cerrar modal de detalles.
    function cerrarDetalle() {

        solicitudDetalle.current++;

        setDetalleVisible(false);
        setUsuarioDetalle(null);
        setErrorDetalle('');
        setCargandoDetalle(false);
    }

    // Mostrar cada usuario.
    function renderUsuario({ item }) {

        const iniciales = (
            (item.nombre?.charAt(0) || '') +
            (item.apellido?.charAt(0) || '')
        ).toUpperCase();

        return (

            <View style={styles.card}>

                <View style={styles.cardHeader}>

                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {iniciales}
                        </Text>
                    </View>

                    <View style={styles.userInfo}>

                        <Text style={styles.userName}>
                            {item.nombre} {item.apellido}
                        </Text>

                        <View style={styles.location}>

                            <MaterialIcons
                                name="location-on"
                                size={15}
                                color={colors.secondary}
                            />

                            <Text style={styles.userDescription}>
                                {item.ciudad} · {item.edad ?? '—'} años
                            </Text>

                        </View>

                    </View>

                    <View style={styles.status}>
                        <Text style={styles.statusText}>
                            Activo
                        </Text>
                    </View>

                </View>

                <View style={styles.cardActions}>

                    <TouchableOpacity
                        style={styles.action}
                        onPress={() => abrirDetalle(item)}
                    >

                        <MaterialIcons
                            name="visibility"
                            size={19}
                            color={colors.secondary}
                        />

                        <Text style={[
                            styles.actionText,
                            { color: colors.secondary }
                        ]}>
                            Detalles
                        </Text>

                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.action}
                        onPress={() => abrirEdicion(item)}
                    >

                        <MaterialIcons
                            name="edit"
                            size={19}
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
                            size={20}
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
                        Usuarios
                    </Text>

                    <Text style={styles.subtitle}>
                        Administra la información del personal
                    </Text>

                </View>

                <TouchableOpacity
                    style={styles.newButton}
                    onPress={abrirRegistro}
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

            {/* LISTADO DE USUARIOS */}

            <FlatList
                data={usuariosFiltrados}
                keyExtractor={item => String(item.id)}
                renderItem={renderUsuario}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                refreshing={cargando}
                onRefresh={cargarUsuarios}

                ListHeaderComponent={

                    <>

                        {/* CONTADOR */}

                        <View style={styles.summary}>

                            <View>

                                <Text style={styles.summaryLabel}>
                                    Total de usuarios
                                </Text>

                                <Text style={styles.summaryNumber}>
                                    {cargando ? '—' : usuarios.length}
                                </Text>

                                <Text style={styles.summaryLabel}>
                                    Usuarios activos
                                </Text>

                            </View>

                            <MaterialIcons
                                name="groups"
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
                                placeholder="Buscar por nombre o ciudad..."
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
                                Listado de usuarios
                            </Text>

                            <TouchableOpacity
                                onPress={cargarUsuarios}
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
                                name="person-search"
                                size={55}
                                color={colors.secondary}
                            />

                        )}

                        <Text style={styles.emptyText}>
                            {cargando
                                ? 'Cargando usuarios...'
                                : error
                                    ? 'No se pudo cargar el listado'
                                    : 'No se encontraron usuarios'}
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
                                    {usuarioEditando
                                        ? 'Editar usuario'
                                        : 'Nuevo usuario'}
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
                                Completa la información personal.
                            </Text>

                            {!!errorFormulario && (

                                <View style={styles.errorBox}>
                                    <Text style={styles.errorText}>
                                        {errorFormulario}
                                    </Text>
                                </View>

                            )}

                            {campos.map(campo => (

                                <View key={campo.nombre}>

                                    <Text style={styles.label}>
                                        {campo.titulo}
                                    </Text>

                                    <TextInput
                                        style={styles.input}
                                        placeholder={campo.placeholder}
                                        placeholderTextColor={colors.secondary}
                                        value={formulario[campo.nombre]}
                                        maxLength={campo.maxLength}
                                        editable={!guardando}
                                        onChangeText={valor =>
                                            cambiarCampo(campo.nombre, valor)
                                        }
                                    />

                                </View>

                            ))}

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
                                    onPress={guardarUsuario}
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

                        </ScrollView>

                    </View>

                </View>

            </Modal>

            {/* MODAL DE ELIMINACION */}

            <EliminarUsuario
                visible={!!usuarioEliminar}
                usuario={usuarioEliminar}
                eliminando={eliminando}
                error={errorEliminar}
                onCancelar={cancelarEliminar}
                onConfirmar={confirmarEliminar}
            />

            {/* MODAL DE DETALLES */}

            <DetalleUsuario
                visible={detalleVisible}
                usuario={usuarioDetalle}
                cargando={cargandoDetalle}
                error={errorDetalle}
                onCerrar={cerrarDetalle}
            />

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
        fontSize: 14,
        color: colors.text,
        height: '100%'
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

    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center'
    },

    avatarText: {
        color: colors.primary,
        fontSize: 17,
        fontWeight: 'bold'
    },

    userInfo: {
        flex: 1
    },

    userName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colors.text
    },

    location: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        marginTop: 5
    },

    userDescription: {
        flex: 1,
        fontSize: 12,
        color: colors.secondary
    },

    status: {
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 6
    },

    statusText: {
        color: '#15803D',
        fontSize: 11,
        fontWeight: '600'
    },

    cardActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        flexWrap: 'wrap',
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0',
        paddingTop: 13,
        marginTop: 15
    },

    action: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingVertical: 5
    },

    actionText: {
        color: colors.primary,
        fontSize: 12,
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
        padding: 24,
        borderRadius: 20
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