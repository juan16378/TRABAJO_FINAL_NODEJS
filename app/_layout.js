import { Stack } from 'expo-router';
import { AuthProvider } from '../src/context/AuthContext';

export default function Layout() {

    return (

        <AuthProvider>

            <Stack screenOptions={{ headerShown: false }}>

                <Stack.Screen name="index" />

                <Stack.Screen name="registro" />

                <Stack.Screen name="verificacion" />

                <Stack.Screen name="oauth" />

                <Stack.Screen name="(private)" />

            </Stack>

        </AuthProvider>

    );
}