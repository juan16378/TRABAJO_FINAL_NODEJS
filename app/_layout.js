import { Stack } from 'expo-router';

export default function Layout() {

    return (

        <Stack screenOptions={{ headerShown: false }}>

            <Stack.Screen name="index" />

            <Stack.Screen name="registro" />

            <Stack.Screen name="verificacion" />

            <Stack.Screen name="oauth" />

            <Stack.Screen name="inicio" />

        </Stack>

    );
}