import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';

import { AUTH_URL } from '../config/api';

const PKCE_KEY = 'oauth_code_verifier';

// Guardar el verificador PKCE.
async function guardarVerificador(verificador) {

    if (Platform.OS === 'web') {

        sessionStorage.setItem(
            PKCE_KEY,
            verificador
        );

    } else {

        await SecureStore.setItemAsync(
            PKCE_KEY,
            verificador
        );
    }
}

// Obtener el verificador PKCE.
export async function obtenerVerificador() {

    if (Platform.OS === 'web') {

        return sessionStorage.getItem(PKCE_KEY);
    }

    return SecureStore.getItemAsync(PKCE_KEY);
}

// Eliminar el verificador despues de utilizarlo.
export async function eliminarVerificador() {

    if (Platform.OS === 'web') {

        sessionStorage.removeItem(PKCE_KEY);

    } else {

        await SecureStore.deleteItemAsync(PKCE_KEY);
    }
}

// Generar un verificador aleatorio.
async function generarVerificador() {

    const bytes = await Crypto.getRandomBytesAsync(32);

    return Array.from(bytes)
        .map(byte => byte.toString(16).padStart(2, '0'))
        .join('');
}

// Generar el challenge mediante SHA-256.
async function generarChallenge(verificador) {

    const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        verificador,
        {
            encoding: Crypto.CryptoEncoding.BASE64
        }
    );

    return hash
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

// Iniciar autenticacion con Google o Facebook.
export async function iniciarOAuth(proveedor) {

    if (!['google', 'facebook'].includes(proveedor)) {
        throw new Error('Proveedor no valido');
    }

    if (!AUTH_URL) {
        throw new Error('Falta configurar la URL de autenticacion');
    }

    const plataforma =
        Platform.OS === 'web' ? 'web' : 'mobile';

    const verificador = await generarVerificador();

    const challenge = await generarChallenge(verificador);

    await guardarVerificador(verificador);

    const url =
        `${AUTH_URL}/api/auth/${proveedor}` +
        `?code_challenge=${encodeURIComponent(challenge)}` +
        `&plataforma=${plataforma}`;

    try {

        // Autenticacion desde el navegador web.
        if (Platform.OS === 'web') {

            window.location.assign(url);

            return null;
        }

        // Autenticacion desde un dispositivo movil.
        const resultado =
            await WebBrowser.openAuthSessionAsync(
                url,
                'gestionpersonal://oauth'
            );

        if (resultado.type !== 'success') {

            await eliminarVerificador();

            return null;
        }

        const retorno = new URL(resultado.url);

        if (
            retorno.protocol !== 'gestionpersonal:' ||
            retorno.hostname !== 'oauth'
        ) {
            throw new Error('Direccion de retorno invalida');
        }

        const code = retorno.searchParams.get('code');
        const solicitud = retorno.searchParams.get('solicitud');

        if (
            (!code && !solicitud) ||
            (code && solicitud)
        ) {
            throw new Error('Respuesta de autenticacion invalida');
        }

        return {
            code,
            solicitud
        };

    } catch (error) {

        await eliminarVerificador();

        throw error;
    }
}