import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
    apiActualizarPerfil,
    apiLogin,
    apiLogout,
    apiObtenerSesionActual,
    apiRefrescarSesion,
    apiRegistrar,
    limpiarTokenMemoria
} from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    // Verificar sesion activa
    const verificarSesion = useCallback(async () => {
        try {
            const data = await apiObtenerSesionActual();
            if (data && data.autenticado && data.usuario) {
                setUsuario(data.usuario);
            } else {
                setUsuario(null);
            }
        } catch {
            limpiarTokenMemoria();
            setUsuario(null);
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        verificarSesion();
    }, [verificarSesion]);

    async function iniciarSesion(correo, contrasena) {
        const res = await apiLogin(correo, contrasena);
        setUsuario(res.usuario);
        return res;
    }

    async function registrarCuenta(datos) {
        const res = await apiRegistrar(datos);
        setUsuario(res.usuario);
        return res;
    }

    async function cerrarSesion() {
        try {
            await apiLogout();
        } finally {
            limpiarTokenMemoria();
            setUsuario(null);
        }
    }

    async function renovarSesion() {
        const res = await apiRefrescarSesion();
        setUsuario(res.usuario);
        return res;
    }

    async function actualizarPerfil(datos) {
        const res = await apiActualizarPerfil(datos);
        setUsuario(res.usuario);
        return res;
    }

    const rol = usuario ? String(usuario.rol || "").toUpperCase() : "";
    const esAdmin = rol === "ADMINISTRADOR";
    const esVendedor = rol === "VENDEDOR" || rol === "TRABAJADOR";
    const esCliente = rol === "CLIENTE";
    const puedeEntrarAdmin = esAdmin || esVendedor;

    const valor = {
        usuario,
        cargando,
        estaAutenticado: Boolean(usuario),
        rol,
        esAdmin,
        esVendedor,
        esCliente,
        puedeEntrarAdmin,
        iniciarSesion,
        registrarCuenta,
        cerrarSesion,
        renovarSesion,
        actualizarPerfil,
        verificarSesion
    };

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}
