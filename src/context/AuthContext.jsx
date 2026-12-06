import React, {
    createContext,
    useContext,
    useEffect,
    useState
} from 'react';

import { obtenerPerfil } from '../services/authservice';

import {
    guardarToken,
    obtenerToken,
    eliminarToken
} from '../services/sessionservice';

// Crear el contexto de autenticacion.
const AuthContext = createContext(null);

// Proveedor de autenticacion.
export function AuthProvider({ children }) {

    const [usuario, setUsuario] = useState(null);
    const [token, setToken] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [errorSesion, setErrorSesion] = useState('');

    // Recuperar la sesion al abrir la aplicacion.
    async function recuperarSesion() {

        try {

            setCargando(true);
            setErrorSesion('');

            const tokenGuardado = await obtenerToken();

            if (!tokenGuardado) {
                setToken(null);
                setUsuario(null);
                return;
            }

            const datos = await obtenerPerfil(tokenGuardado);

            if (!datos.cuenta) {
                throw new Error('No se pudo recuperar la cuenta');
            }

            setToken(tokenGuardado);
            setUsuario(datos.cuenta);

        } catch (error) {

            setToken(null);
            setUsuario(null);
            setErrorSesion(error.message);

        } finally {

            setCargando(false);
        }
    }

    // Recuperar la sesion al iniciar.
    useEffect(() => {

        recuperarSesion();

    }, []);

    // Iniciar una nueva sesion.
    async function iniciarSesion(nuevoToken) {

        const datos = await obtenerPerfil(nuevoToken);

        if (!datos.cuenta) {
            throw new Error('No se pudo obtener la cuenta');
        }

        await guardarToken(nuevoToken);

        setToken(nuevoToken);
        setUsuario(datos.cuenta);
        setErrorSesion('');
    }

    // Cerrar la sesion actual.
    async function cerrarSesion() {

        await eliminarToken();

        setToken(null);
        setUsuario(null);
        setErrorSesion('');
    }

    return (

        <AuthContext.Provider
            value={{
                usuario,
                token,
                cargando,
                errorSesion,
                autenticado: !!token && !!usuario,
                iniciarSesion,
                cerrarSesion,
                recuperarSesion
            }}
        >

            {children}

        </AuthContext.Provider>

    );
}

// Hook para utilizar el contexto.
export function useAuth() {

    const contexto = useContext(AuthContext);

    if (!contexto) {

        throw new Error(
            'useAuth debe utilizarse dentro de AuthProvider'
        );
    }

    return contexto;
}