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

    if (!autenticado) {
        return <Redirect href="/" />;
    }

    return (

        <Tabs
            initialRouteName="inicio"
            backBehavior="history"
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

            <Tabs.Screen
                name="telefonos"
                options={{
                    title: 'Teléfonos',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialIcons
                            name="phone"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            <Tabs.Screen
                name="redes"
                options={{
                    title: 'Redes',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialIcons
                            name="public"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

            <Tabs.Screen
                name="perfiles"
                options={{
                    title: 'Perfiles',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialIcons
                            name="share"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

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

            <Tabs.Screen
                name="perfil"
                options={{
                    title: 'Mi perfil',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialIcons
                            name="account-circle"
                            color={color}
                            size={size}
                        />
                    )
                }}
            />

        </Tabs>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    text: {
        fontSize: 14,
        color: colors.secondary,
        marginTop: 15
    }
});