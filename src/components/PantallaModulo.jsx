import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import colors from '../styles/colors';

export default function PantallaModulo({
    titulo,
    descripcion,
    icono
}) {

    return (

        <View style={styles.container}>

            <View style={styles.iconContainer}>

                <MaterialIcons
                    name={icono}
                    size={40}
                    color={colors.primary}
                />

            </View>

            <Text style={styles.title}>
                {titulo}
            </Text>

            <Text style={styles.description}>
                {descripcion}
            </Text>

        </View>

    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: 24
    },

    iconContainer: {
        width: 85,
        height: 85,
        borderRadius: 24,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text
    },

    description: {
        fontSize: 14,
        color: colors.secondary,
        textAlign: 'center',
        marginTop: 10
    }
});