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
    StyleSheet,
    Linking
} from 'react-native';

import { MaterialIcons, FontAwesome6 } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useFocusEffect } from 'expo-router';

import { useAuth } from '../../src/context/AuthContext';
import { listarUsuarios } from '../../src/services/usuarioservice';
import { listarRedes } from '../../src/services/redesservice';

import {
    listarPerfiles,
    crearPerfil,
    actualizarPerfil,
    eliminarPerfil
} from '../../src/services/perfilesservice';

import colors from '../../src/styles/colors';

// Valores iniciales del formulario.
const formularioInicial = {
    usuario_id: '',
    red_social_id: '',
    url_perfil: ''
};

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
    telegram: {
        icono: 'telegram',
        color: '#0284C7',
        fondo: '#E0F2FE'
    },
    twitter: {
        icono: 'x-twitter',
        color: '#0F172A',
        fondo: '#E2E8F0'
    },
    x: {
        icono: 'x-twitter',
        color: '#0F172A',
        fondo: '#E2E8F0'
    }
};

export default function PerfilesScreen() {

    const { token, cerrarSesion } = useAuth();

    // Estados del listado.
    const [perfiles, setPerfiles] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [redes, setRedes] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);

    // Estados del formulario.
    const [modalVisible, setModalVisible] = useState(false);
    const [perfilEditando, setPerfilEditando] = useState(null);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [guardando, setGuardando] = useState(false);

    // Estados de eliminacion.
    const [perfilEliminar, setPerfilEliminar] = useState(null);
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

    // Consultar perfiles, usuarios y redes sociales.
    async function cargarDatos() {

        try {
            setCargando(true);
            setError('');

            const [datosPerfiles, datosUsuarios, datosRedes] =
                await Promise.all([
                    listarPerfiles(token),
                    listarUsuarios(token),
                    listarRedes(token)
                ]);

            if (
                !Array.isArray(datosPerfiles) ||
                !Array.isArray(datosUsuarios) ||
                !Array.isArray(datosRedes)
            ) {
                throw new Error('Los datos recibidos no son validos');
            }

            setPerfiles(datosPerfiles);
            setUsuarios(datosUsuarios);
            setRedes(datosRedes);

        } catch (error) {

            await manejarError(error);

        } finally {

            setCargando(false);
        }
    }

    // Actualizar los datos al ingresar al modulo.
    useFocusEffect(
        useCallback(() => {
            if (token) cargarDatos();
        }, [token])
    );

    // Obtener el nombre del usuario.
    function obtenerUsuario(id) {

        const usuario = usuarios.find(
            item => String(item.id) === String(id)
        );

        return usuario
            ? `${usuario.nombre} ${usuario.apellido}`
            : `Usuario #${id}`;
    }

    // Obtener el nombre de la red social.
    function obtenerRed(id) {

        const red = redes.find(
            item => String(item.id) === String(id)
        );

        return red ? red.nombre : `Red social #${id}`;
    }

    // Filtrar perfiles sociales.
    const perfilesFiltrados = perfiles.filter(perfil => {

        const texto = `
            ${obtenerUsuario(perfil.usuario_id)}
            ${obtenerRed(perfil.red_social_id)}
            ${perfil.url_perfil}
        `.toLowerCase();

        return texto.includes(busqueda.trim().toLowerCase());
    });

    // Abrir formulario de registro.
    function abrirRegistro() {

        setPerfilEditando(null);
        setFormulario({ ...formularioInicial });
        setErrorFormulario('');
        setMensaje('');
        setModalVisible(true);
    }

    // Abrir formulario de edicion.
    function abrirEdicion(perfil) {

        setPerfilEditando(perfil);

        setFormulario({
            usuario_id: String(perfil.usuario_id),
            red_social_id: String(perfil.red_social_id),
            url_perfil: perfil.url_perfil
        });

        setErrorFormulario('');
        setMensaje('');
        setModalVisible(true);
    }

    // Actualizar un campo del formulario.
    function cambiarCampo(campo, valor) {

        setFormulario(anterior => ({
            ...anterior,
            [campo]: valor
        }));
    }

    // Validar el enlace del perfil.
    function validarUrl(enlace) {

        try {
            const url = new URL(enlace);

            return (
                ['http:', 'https:'].includes(url.protocol) &&
                !!url.hostname &&
                !url.username &&
                !url.password &&
                !/\s/.test(enlace) &&
                enlace.length <= 500
            );

        } catch {
            return false;
        }
    }

    // Registrar o actualizar un perfil.
    async function guardarPerfil() {

        if (guardando) return;

        const datos = {
            usuario_id: Number(formulario.usuario_id),
            red_social_id: Number(formulario.red_social_id),
            url_perfil: formulario.url_perfil.trim()
        };

        const usuarioExiste = usuarios.some(
            usuario => Number(usuario.id) === datos.usuario_id
        );

        const redExiste = redes.some(
            red => Number(red.id) === datos.red_social_id
        );

        if (!usuarioExiste) {
            setErrorFormulario('Selecciona un usuario valido');
            return;
        }

        if (!redExiste) {
            setErrorFormulario('Selecciona una red social valida');
            return;
        }

        if (!validarUrl(datos.url_perfil)) {
            setErrorFormulario('Ingresa un enlace HTTP o HTTPS valido');
            return;
        }

        // Evitar perfiles duplicados.
        if (!perfilEditando) {

            const existe = perfiles.some(perfil =>
                Number(perfil.usuario_id) === datos.usuario_id &&
                Number(perfil.red_social_id) === datos.red_social_id
            );

            if (existe) {
                setErrorFormulario(
                    'El usuario ya tiene un perfil en esta red social'
                );
                return;
            }
        }

        try {

            setGuardando(true);
            setErrorFormulario('');

            if (perfilEditando) {

                await actualizarPerfil(
                    token,
                    perfilEditando.red_social_id,
                    perfilEditando.usuario_id,
                    { url_perfil: datos.url_perfil }
                );

                setMensaje('Perfil actualizado correctamente');

            } else {

                await crearPerfil(token, datos);

                setMensaje('Perfil registrado correctamente');
            }

            setModalVisible(false);

            await cargarDatos();

        } catch (error) {

            if (error.status === 409) {

                setErrorFormulario(
                    'El usuario ya tiene un perfil en esta red social'
                );

            } else {

                await manejarError(error, setErrorFormulario);
            }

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

    // Abrir el enlace del perfil.
    async function abrirEnlace(enlace) {

        try {

            setError('');

            if (!validarUrl(enlace)) {
                throw new Error('El enlace del perfil no es valido');
            }

            await Linking.openURL(enlace);

        } catch (error) {

            setError(error.message || 'No se pudo abrir el perfil');
        }
    }

    // Abrir confirmacion de eliminacion.
    function abrirEliminar(perfil) {

        setPerfilEliminar(perfil);
        setErrorEliminar('');
        setMensaje('');
    }

    // Cancelar eliminacion.
    function cancelarEliminar() {

        if (!eliminando) {
            setPerfilEliminar(null);
            setErrorEliminar('');
        }
    }

    // Eliminar un perfil social.
    async function confirmarEliminar() {

        if (!perfilEliminar || eliminando) return;

        try {

            setEliminando(true);
            setErrorEliminar('');

            await eliminarPerfil(
                token,
                perfilEliminar.red_social_id,
                perfilEliminar.usuario_id
            );

            setPerfilEliminar(null);

            setMensaje('Perfil eliminado correctamente');

            await cargarDatos();

        } catch (error) {

            await manejarError(error, setErrorEliminar);

        } finally {

            setEliminando(false);
        }
    }

    // Mostrar cada perfil social.
    function renderPerfil({ item }) {

        const nombreRed = obtenerRed(item.red_social_id);

        const plataforma =
            plataformas[nombreRed.trim().toLowerCase()];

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

                    <View style={styles.profileInfo}>

                        <Text style={styles.profileName}>
                            {obtenerUsuario(item.usuario_id)}
                        </Text>

                        <Text style={styles.networkName}>
                            {nombreRed}
                        </Text>

                        <TouchableOpacity
                            onPress={() => abrirEnlace(item.url_perfil)}
                        >
                            <Text
                                style={styles.profileUrl}
                                numberOfLines={1}
                            >
                                {item.url_perfil}
                            </Text>
                        </TouchableOpacity>

                    </View>

                </View>

                <View style={styles.cardActions}>

                    <TouchableOpacity
                        style={styles.action}
                        onPress={() => abrirEnlace(item.url_perfil)}
                    >
                        <MaterialIcons
                            name="open-in-new"
                            size={19}
                            color={colors.secondary}
                        />

                        <Text style={[
                            styles.actionText,
                            { color: colors.secondary }
                        ]}>
                            Abrir perfil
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
                        Perfiles sociales
                    </Text>

                    <Text style={styles.subtitle}>
                        Administra los perfiles de los usuarios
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

            {/* LISTADO DE PERFILES */}

            <FlatList
                data={perfilesFiltrados}
                keyExtractor={item =>
                    `${item.red_social_id}-${item.usuario_id}`
                }
                renderItem={renderPerfil}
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
                                    Total de perfiles sociales
                                </Text>

                                <Text style={styles.summaryNumber}>
                                    {cargando ? '—' : perfiles.length}
                                </Text>

                                <Text style={styles.summaryLabel}>
                                    Perfiles vinculados
                                </Text>

                            </View>

                            <MaterialIcons
                                name="share"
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
                                placeholder="Buscar usuario o red social..."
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
                                Listado de perfiles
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
                                name="person-search"
                                size={55}
                                color={colors.secondary}
                            />

                        )}

                        <Text style={styles.emptyText}>
                            {cargando
                                ? 'Cargando perfiles sociales...'
                                : error
                                    ? 'No se pudo cargar el listado'
                                    : 'No se encontraron perfiles sociales'}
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
                                    {perfilEditando
                                        ? 'Editar perfil social'
                                        : 'Nuevo perfil social'}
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
                                Vincula un usuario con una red social.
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

                            {perfilEditando ? (

                                <View style={styles.readOnly}>
                                    <Text style={styles.readOnlyText}>
                                        {obtenerUsuario(
                                            perfilEditando.usuario_id
                                        )}
                                    </Text>
                                </View>

                            ) : (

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

                            )}

                            {/* SELECTOR DE REDES SOCIALES */}

                            <Text style={styles.label}>
                                Red social
                            </Text>

                            {perfilEditando ? (

                                <View style={styles.readOnly}>
                                    <Text style={styles.readOnlyText}>
                                        {obtenerRed(
                                            perfilEditando.red_social_id
                                        )}
                                    </Text>
                                </View>

                            ) : (

                                <View style={styles.pickerContainer}>

                                    <Picker
                                        style={styles.picker}
                                        selectedValue={formulario.red_social_id}
                                        enabled={!guardando}
                                        onValueChange={valor =>
                                            cambiarCampo('red_social_id', valor)
                                        }
                                    >

                                        <Picker.Item
                                            label="Selecciona una red social"
                                            value=""
                                        />

                                        {redes.map(red => (

                                            <Picker.Item
                                                key={red.id}
                                                label={red.nombre}
                                                value={String(red.id)}
                                            />

                                        ))}

                                    </Picker>

                                </View>

                            )}

                            {/* ENLACE DEL PERFIL */}

                            <Text style={styles.label}>
                                Enlace del perfil
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="https://..."
                                placeholderTextColor={colors.secondary}
                                value={formulario.url_perfil}
                                onChangeText={valor =>
                                    cambiarCampo('url_perfil', valor)
                                }
                                autoCapitalize="none"
                                autoCorrect={false}
                                keyboardType="url"
                                maxLength={500}
                                editable={!guardando}
                            />

                            {perfilEditando && (

                                <Text style={styles.helpText}>
                                    Solo puedes modificar el enlace del perfil.
                                </Text>

                            )}

                            {(!usuarios.length || !redes.length) && (

                                <Text style={styles.errorText}>
                                    Debes tener usuarios y redes sociales
                                    registrados.
                                </Text>

                            )}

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
                                        (
                                            guardando ||
                                            !usuarios.length ||
                                            !redes.length
                                        ) && styles.disabled
                                    ]}
                                    onPress={guardarPerfil}
                                    disabled={
                                        guardando ||
                                        !usuarios.length ||
                                        !redes.length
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
                visible={!!perfilEliminar}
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
                            Eliminar perfil social
                        </Text>

                        <Text style={styles.deleteDescription}>
                            ¿Estás seguro de eliminar el perfil de{' '}

                            <Text style={styles.bold}>
                                {perfilEliminar
                                    ? obtenerUsuario(
                                        perfilEliminar.usuario_id
                                    )
                                    : ''}
                            </Text>

                            {' '}en{' '}

                            <Text style={styles.bold}>
                                {perfilEliminar
                                    ? obtenerRed(
                                        perfilEliminar.red_social_id
                                    )
                                    : ''}
                            </Text>

                            ?
                        </Text>

                        <Text style={styles.warning}>
                            Se eliminará la asociación registrada en
                            el sistema, no la cuenta de la red social.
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

    profileInfo: {
        flex: 1,
        minWidth: 0
    },

    profileName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text
    },

    networkName: {
        fontSize: 13,
        color: colors.secondary,
        marginTop: 4
    },

    profileUrl: {
        color: colors.primary,
        fontSize: 12,
        marginTop: 5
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

    readOnly: {
        minHeight: 48,
        justifyContent: 'center',
        paddingHorizontal: 13,
        backgroundColor: '#E2E8F0',
        borderRadius: 10,
        marginBottom: 18
    },

    readOnlyText: {
        fontSize: 14,
        color: colors.secondary
    },

    helpText: {
        fontSize: 12,
        color: colors.secondary,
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