import { View, Text, StyleSheet } from 'react-native';
import colors from '../src/styles/colors';

export default function Inicio() {
    return (
        <View style={styles.container}>

            <Text style={styles.title}>
                ¡Bienvenido!
            </Text>

            <Text style={styles.subtitle}>
                Has iniciado sesión correctamente.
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
        padding: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.primary,
    },
    subtitle: {
        fontSize: 16,
        color: colors.secondary,
        marginTop: 10,
        textAlign: 'center',
    },
});