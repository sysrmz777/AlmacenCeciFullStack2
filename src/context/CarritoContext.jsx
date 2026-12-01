import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import {
    apiActualizarCantidadCarrito,
    apiAgregarAlCarrito,
    apiEliminarItemCarrito,
    apiObtenerCarrito,
    apiVaciarCarrito
} from "../services/api.js";
import { calcularTotal, contarUnidades } from "../utils/carrito.js";

const CarritoContext = createContext(null);

// Carrito 100% persistido en MySQL (db_carrito) vía service-carrito — cero localStorage
export function CarritoProvider({ children }) {
    const { estaAutenticado, usuario } = useAuth();
    const [carrito, setCarrito] = useState([]);
    const [cargandoCarrito, setCargandoCarrito] = useState(false);

    const recargarCarrito = useCallback(async () => {
        if (!estaAutenticado) {
            setCarrito([]);
            return [];
        }
        setCargandoCarrito(true);
        try {
            const items = await apiObtenerCarrito();
            setCarrito(items);
            return items;
        } catch {
            setCarrito([]);
            return [];
        } finally {
            setCargandoCarrito(false);
        }
    }, [estaAutenticado]);

    useEffect(() => {
        if (estaAutenticado && usuario) {
            recargarCarrito();
        } else {
            setCarrito([]);
        }
    }, [estaAutenticado, usuario?.id, recargarCarrito]);

    async function agregar(producto, cantidad = 1) {
        if (!estaAutenticado) {
            return { ok: false, requiereLogin: true };
        }
        const actualizado = await apiAgregarAlCarrito(producto, cantidad);
        setCarrito(actualizado);
        return { ok: true, items: actualizado };
    }

    async function cambiarCantidad(idProducto, delta) {
        if (!estaAutenticado) return;
        const actualizado = await apiActualizarCantidadCarrito(idProducto, delta);
        setCarrito(actualizado);
    }

    async function eliminar(idProducto) {
        if (!estaAutenticado) return;
        const actualizado = await apiEliminarItemCarrito(idProducto);
        setCarrito(actualizado);
    }

    async function vaciar() {
        if (!estaAutenticado) {
            setCarrito([]);
            return;
        }
        await apiVaciarCarrito();
        setCarrito([]);
    }

    const valor = {
        carrito,
        cargandoCarrito,
        cantidad: contarUnidades(carrito),
        total: calcularTotal(carrito),
        agregar,
        cambiarCantidad,
        eliminar,
        vaciar,
        recargarCarrito
    };

    return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}

export function useCarrito() {
    return useContext(CarritoContext);
}
