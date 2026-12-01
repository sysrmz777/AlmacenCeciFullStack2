import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
    apiActualizarProducto,
    apiCrearCategoria,
    apiCrearProducto,
    apiEliminarCategoria,
    apiEliminarProducto,
    apiListarCategorias,
    apiListarProductos
} from "../services/api.js";

const ProductosContext = createContext(null);

export function ProductosProvider({ children }) {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const recargar = useCallback(async () => {
        setCargando(true);
        setError("");
        try {
            const [listaProds, listaCats] = await Promise.all([
                apiListarProductos(),
                apiListarCategorias()
            ]);
            setProductos(Array.isArray(listaProds) ? listaProds : []);
            setCategorias(Array.isArray(listaCats) ? listaCats : []);
        } catch (err) {
            setError(err.message || "Error al cargar el catálogo desde el backend.");
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        recargar();
    }, [recargar]);

    async function crear(producto) {
        const creado = await apiCrearProducto(producto);
        await recargar();
        return creado;
    }

    async function actualizar(producto) {
        const actualizado = await apiActualizarProducto(producto.id, producto);
        await recargar();
        return actualizado;
    }

    async function eliminar(id) {
        await apiEliminarProducto(id);
        setProductos((actual) => actual.filter((p) => p.id !== id));
    }

    async function crearCategoria(nombre, descripcion = "") {
        const creada = await apiCrearCategoria(nombre, descripcion);
        await recargar();
        return creada;
    }

    async function eliminarCategoria(id) {
        await apiEliminarCategoria(id);
        setCategorias((actual) => actual.filter((c) => c.id !== id));
    }

    const valor = {
        productos,
        categorias,
        cargando,
        error,
        recargar,
        obtener: (id) => productos.find((p) => Number(p.id) === Number(id)),
        crear,
        actualizar,
        eliminar,
        crearCategoria,
        eliminarCategoria
    };

    return <ProductosContext.Provider value={valor}>{children}</ProductosContext.Provider>;
}

export function useProductos() {
    return useContext(ProductosContext);
}
