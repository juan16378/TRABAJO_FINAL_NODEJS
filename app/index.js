import { View, Text, StyleSheet } from 'react-native';

export default function Inicio() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Gestión de Personal</Text>
            <Text style={styles.subtitle}>
                Bienvenido a nuestra aplicación
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F4F6FA',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    subtitle: {
        fontSize: 16,
        color: '#64748B',
        marginTop: 10,
    },
});