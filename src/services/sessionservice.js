import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'token';

// Guardar el token de autenticacion.
export async function guardarToken(token) {

    if (typeof token !== 'string' || !token.trim()) {
        throw new Error('Token no valido');
    }

    if (Platform.OS === 'web') {

        await AsyncStorage.setItem(TOKEN_KEY, token);

    } else {

        await SecureStore.setItemAsync(TOKEN_KEY, token);

        await AsyncStorage.removeItem(TOKEN_KEY);
    }
}

// Recuperar el token almacenado.
export async function obtenerToken() {

    if (Platform.OS === 'web') {

        return AsyncStorage.getItem(TOKEN_KEY);
    }

    return SecureStore.getItemAsync(TOKEN_KEY);
}

// Eliminar el token al cerrar sesion.
export async function eliminarToken() {

    if (Platform.OS !== 'web') {

        await SecureStore.deleteItemAsync(TOKEN_KEY);
    }

    await AsyncStorage.removeItem(TOKEN_KEY);
}