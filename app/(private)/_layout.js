import React from 'react';

import {
    Tabs,
    Redirect,
    useRouter,
    usePathname
} from 'expo-router';

import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../../src/context/AuthContext';
import colors from '../../src/styles/colors';

// Pestañas principales de la aplicacion.
const pestanas = [
    {
        titulo: 'Inicio',
        icono: 'home',
        ruta: '/inicio'
    },
    {
        titulo: 'Usuarios',
        icono: 'groups',
        ruta: '/usuarios'
    },
    {
        titulo: 'Reportes',
        icono: 'description',
        ruta: '/reportes'
    },
    {
        titulo: 'Mi perfil',
        icono: 'account-circle',
        ruta: '/perfil'
    }
];

// Barra de navegacion personalizada.
function BarraNavegacion() {

    const router = useRouter();
    const pathname = usePathname();
    const insets = useSafeAreaInsets();

    return (

        <View style={[
            styles.tabBar,
            {
                paddingBottom: Math.max(insets.bottom, 12)
            }
        ]}>

            {pestanas.map(pestana => {

                // Comprobar si la pestaña esta seleccionada.
                const activo = pathname === pestana.ruta;

                return (

                    <TouchableOpacity
                        key={pestana.ruta}
                        style={styles.tabButton}
                        onPress={() => {
                            if (!activo) {
                                router.navigate(pestana.ruta);
                            }
                        }}
                        activeOpacity={0.7}
                        accessibilityRole="tab"
                        accessibilityLabel={pestana.titulo}
                        accessibilityState={{ selected: activo }}
                    >

                        <View style={[
                            styles.iconContainer,
                            activo && styles.activeIcon
                        ]}>

                            <MaterialIcons
                                name={pestana.icono}
                                size={25}
                                color={
                                    activo
                                        ? colors.primary
                                        : colors.secondary
                                }
                            />

                        </View>

                        <Text style={[
                            styles.tabLabel,
                            activo && styles.activeLabel
                        ]}>

                            {pestana.titulo}

                        </Text>

                    </TouchableOpacity>
                );
            })}

        </View>
    );
}

// Navegacion privada.
export default function PrivateLayout() {

    const { autenticado, cargando } = useAuth();

    // Comprobar la sesion.
    if (cargando) {

        return (

            <View style={styles.loadingContainer}>

                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />

                <Text style={styles.loadingText}>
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
            initialRouteName="inicio"
            backBehavior="history"
            screenOptions={{
                headerShown: false
            }}
            tabBar={() => <BarraNavegacion />}
        >

            {/* PESTAÑAS PRINCIPALES */}

            <Tabs.Screen
                name="inicio"
                options={{ title: 'Inicio' }}
            />

            <Tabs.Screen
                name="usuarios"
                options={{ title: 'Usuarios' }}
            />

            <Tabs.Screen
                name="reportes"
                options={{ title: 'Reportes' }}
            />

            <Tabs.Screen
                name="perfil"
                options={{ title: 'Mi perfil' }}
            />

            {/* PANTALLAS SECUNDARIAS */}

            <Tabs.Screen
                name="telefonos"
                options={{ title: 'Teléfonos' }}
            />

            <Tabs.Screen
                name="redes"
                options={{ title: 'Redes sociales' }}
            />

            <Tabs.Screen
                name="perfiles"
                options={{ title: 'Perfiles sociales' }}
            />

        </Tabs>
    );
}

const styles = StyleSheet.create({

    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background
    },

    loadingText: {
        fontSize: 14,
        color: colors.secondary,
        marginTop: 15
    },

    tabBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0',
        paddingTop: 10,
        paddingHorizontal: 15,
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: -3
        },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 8
    },

    tabButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5
    },

    iconContainer: {
        width: 60,
        height: 35,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },

    activeIcon: {
        backgroundColor: '#DBEAFE'
    },

    tabLabel: {
        fontSize: 11,
        fontWeight: '500',
        color: colors.secondary
    },

    activeLabel: {
        color: colors.primary,
        fontWeight: 'bold'
    }
});