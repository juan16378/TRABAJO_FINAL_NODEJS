import { Tabs, Redirect } from 'expo-router';

import {
    View,
    Text,
    ActivityIndicator,
    StyleSheet
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';

import { useAuth } from '../../src/context/AuthContext';
import colors from '../../src/styles/colors';

export default function PrivateLayout() {

    const { autenticado, cargando } = useAuth();

    // Comprobar la sesion.
    if (cargando) {

        return (

            <View style={styles.container}>

                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />

                <Text style={styles.text}>
                    Comprobando sesión...
                </Text>

            </View>

        );
    }

    // Impedir el acceso sin autenticacion.
    if (!autenticado) {

        return <Redirect href="/" />;
    }

    return (

        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.secondary,

                tabBarStyle: {
                    backgroundColor: colors.white,
                    borderTopColor: colors.border,
                    paddingTop: 8
                },

                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '600'
                }
            }}
        >

            {/* INICIO */}

            <Tabs.Screen
                name="inicio"
                options={{
                    title: 'Inicio',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialIcons
                            name="home"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            {/* USUARIOS */}

            <Tabs.Screen
                name="usuarios"
                options={{
                    title: 'Usuarios',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialIcons
                            name="groups"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            {/* REPORTES */}

            <Tabs.Screen
                name="reportes"
                options={{
                    title: 'Reportes',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialIcons
                            name="description"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            {/* PERFIL */}

            <Tabs.Screen
                name="perfil"
                options={{
                    title: 'Perfil',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialIcons
                            name="account-circle"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            {/* PANTALLAS OCULTAS EN LA BARRA */}

            <Tabs.Screen
                name="telefonos"
                options={{ href: null }}
            />

            <Tabs.Screen
                name="redes"
                options={{ href: null }}
            />

            <Tabs.Screen
                name="perfiles"
                options={{ href: null }}
            />

        </Tabs>

    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background
    },

    text: {
        fontSize: 14,
        color: colors.secondary,
        marginTop: 15
    }
});