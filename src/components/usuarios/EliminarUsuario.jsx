import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import colors from '../../styles/colors';

export default function EliminarUsuario({
    visible,
    usuario,
    eliminando,
    error,
    onCancelar,
    onConfirmar
}) {

    return (

        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={() => {
                if (!eliminando) onCancelar();
            }}
        >

            <View style={styles.overlay}>

                <View style={styles.modal}>

                    <View style={styles.iconContainer}>

                        <MaterialIcons
                            name="delete-outline"
                            size={36}
                            color={colors.error}
                        />

                    </View>

                    <Text style={styles.title}>
                        Eliminar usuario
                    </Text>

                    <Text style={styles.description}>
                        ¿Estás seguro de eliminar a{' '}
                        <Text style={styles.name}>
                            {usuario?.nombre} {usuario?.apellido}
                        </Text>
                        ?
                    </Text>

                    <Text style={styles.warning}>
                        El usuario dejará de aparecer en el listado
                        de usuarios activos.
                    </Text>

                    {!!error && (

                        <Text style={styles.error}>
                            {error}
                        </Text>

                    )}

                    <View style={styles.actions}>

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={onCancelar}
                            disabled={eliminando}
                        >

                            <Text style={styles.cancelText}>
                                Cancelar
                            </Text>

                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.deleteButton,
                                eliminando && { opacity: 0.6 }
                            ]}
                            onPress={onConfirmar}
                            disabled={eliminando || !usuario}
                        >

                            {eliminando ? (

                                <ActivityIndicator color="#FFFFFF" />

                            ) : (

                                <Text style={styles.deleteText}>
                                    Eliminar
                                </Text>

                            )}

                        </TouchableOpacity>

                    </View>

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
        maxWidth: 400,
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 25
    },

    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 18
    },

    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text,
        textAlign: 'center'
    },

    description: {
        fontSize: 14,
        color: colors.secondary,
        textAlign: 'center',
        lineHeight: 22,
        marginTop: 15
    },

    name: {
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
        marginTop: 18
    },

    error: {
        color: colors.error,
        textAlign: 'center',
        marginTop: 12
    },

    actions: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 24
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

    deleteButton: {
        flex: 1,
        height: 48,
        backgroundColor: colors.error,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },

    deleteText: {
        color: '#FFFFFF',
        fontWeight: 'bold'
    }
});