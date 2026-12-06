import {
    View,
    Text,
    Modal,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import colors from '../../styles/colors';

// Componente para mostrar un dato personal.
function Dato({ icono, titulo, valor }) {

    return (

        <View style={styles.dataRow}>

            <View style={styles.dataIcon}>

                <MaterialIcons
                    name={icono}
                    size={22}
                    color={colors.primary}
                />

            </View>

            <View style={styles.dataInfo}>

                <Text style={styles.label}>
                    {titulo}
                </Text>

                <Text style={styles.value}>
                    {valor ?? 'No registrado'}
                </Text>

            </View>

        </View>

    );
}

export default function DetalleUsuario({
    visible,
    usuario,
    cargando,
    error,
    onCerrar
}) {

    const telefonos = usuario?.telefonos || [];
    const perfiles = usuario?.perfiles_sociales || [];

    return (

        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onCerrar}
        >

            <View style={styles.overlay}>

                <View style={styles.modal}>

                    <View style={styles.header}>

                        <Text style={styles.title}>
                            Detalles del usuario
                        </Text>

                        <TouchableOpacity onPress={onCerrar}>

                            <MaterialIcons
                                name="close"
                                size={25}
                                color={colors.secondary}
                            />

                        </TouchableOpacity>

                    </View>

                    {cargando ? (

                        <View style={styles.loading}>

                            <ActivityIndicator
                                size="large"
                                color={colors.primary}
                            />

                            <Text style={styles.empty}>
                                Consultando información...
                            </Text>

                        </View>

                    ) : error ? (

                        <Text style={styles.error}>
                            {error}
                        </Text>

                    ) : usuario ? (

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                        >

                            {/* INFORMACION PRINCIPAL */}

                            <View style={styles.profile}>

                                <View style={styles.avatar}>

                                    <Text style={styles.avatarText}>
                                        {usuario.nombre?.charAt(0)}
                                        {usuario.apellido?.charAt(0)}
                                    </Text>

                                </View>

                                <Text style={styles.name}>
                                    {usuario.nombre} {usuario.apellido}
                                </Text>

                                <Text style={styles.status}>
                                    {Number(usuario.estado) === 1
                                        ? 'Usuario activo'
                                        : 'Usuario inactivo'}
                                </Text>

                            </View>

                            {/* DATOS PERSONALES */}

                            <Text style={styles.sectionTitle}>
                                Información personal
                            </Text>

                            <Dato
                                icono="badge"
                                titulo="Identificador"
                                valor={usuario.id}
                            />

                            <Dato
                                icono="cake"
                                titulo="Fecha de nacimiento"
                                valor={
                                    usuario.fecha_nacimiento
                                        ? String(
                                            usuario.fecha_nacimiento
                                        ).slice(0, 10)
                                        : null
                                }
                            />

                            <Dato
                                icono="person"
                                titulo="Edad"
                                valor={
                                    usuario.edad != null
                                        ? `${usuario.edad} años`
                                        : null
                                }
                            />

                            <Dato
                                icono="location-on"
                                titulo="Ciudad"
                                valor={usuario.ciudad}
                            />

                            {/* TELEFONOS */}

                            <Text style={styles.sectionTitle}>
                                Teléfonos ({telefonos.length})
                            </Text>

                            {telefonos.length === 0 ? (

                                <Text style={styles.empty}>
                                    No tiene teléfonos registrados.
                                </Text>

                            ) : (

                                telefonos.map((telefono, index) => (

                                    <Dato
                                        key={telefono.id ?? index}
                                        icono="phone"
                                        titulo={telefono.tipo}
                                        valor={telefono.numero}
                                    />

                                ))

                            )}

                            {/* PERFILES SOCIALES */}

                            <Text style={styles.sectionTitle}>
                                Perfiles sociales ({perfiles.length})
                            </Text>

                            {perfiles.length === 0 ? (

                                <Text style={styles.empty}>
                                    No tiene perfiles sociales registrados.
                                </Text>

                            ) : (

                                perfiles.map((perfil, index) => (

                                    <Dato
                                        key={perfil.red_social_id ?? index}
                                        icono="public"
                                        titulo={
                                            perfil.red_social ||
                                            'Red social'
                                        }
                                        valor={perfil.url_perfil}
                                    />

                                ))

                            )}

                        </ScrollView>

                    ) : (

                        <Text style={styles.empty}>
                            No hay información disponible.
                        </Text>

                    )}

                    <TouchableOpacity
                        style={styles.button}
                        onPress={onCerrar}
                    >

                        <Text style={styles.buttonText}>
                            Cerrar
                        </Text>

                    </TouchableOpacity>

                </View>

            </View>

        </Modal>

    );
}

const styles = StyleSheet.create({

    overlay: {
        flex: 1,
        backgroundColor: '#00000070',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },

    modal: {
        width: '100%',
        maxWidth: 480,
        maxHeight: '90%',
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 24
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        marginBottom: 20
    },

    title: {
        flex: 1,
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text
    },

    profile: {
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: 20,
        borderRadius: 15,
        marginBottom: 20
    },

    avatar: {
        width: 75,
        height: 75,
        borderRadius: 38,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center'
    },

    avatarText: {
        fontSize: 27,
        fontWeight: 'bold',
        color: colors.primary,
        textTransform: 'uppercase'
    },

    name: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center',
        marginTop: 12
    },

    status: {
        color: colors.secondary,
        fontSize: 12,
        marginTop: 6
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text,
        marginTop: 15,
        marginBottom: 12
    },

    dataRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: 12,
        borderRadius: 10,
        gap: 12,
        marginBottom: 10
    },

    dataIcon: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center'
    },

    dataInfo: {
        flex: 1
    },

    label: {
        fontSize: 12,
        color: colors.secondary
    },

    value: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginTop: 4
    },

    empty: {
        fontSize: 13,
        color: colors.secondary,
        paddingVertical: 10
    },

    loading: {
        alignItems: 'center',
        paddingVertical: 35
    },

    error: {
        backgroundColor: '#FEF2F2',
        color: colors.error,
        padding: 12,
        borderRadius: 10
    },

    button: {
        backgroundColor: colors.primary,
        height: 48,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold'
    }
});