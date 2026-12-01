// Cliente API REST
export const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:9090/api/v1").replace(/\/$/, "");

// Token en memoria
let tokenEnMemoria = null;

export function establecerTokenMemoria(token) {
    tokenEnMemoria = token || null;
}

export function limpiarTokenMemoria() {
    tokenEnMemoria = null;
}

async function solicitar(ruta, opciones = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...(opciones.headers || {})
    };

    if (tokenEnMemoria && !headers.Authorization) {
        headers.Authorization = "Bearer " + tokenEnMemoria;
    }

    let respuesta;
    try {
        respuesta = await fetch(API_BASE_URL + ruta, {
            ...opciones,
            headers,
            credentials: "include"
        });
    } catch {
        throw new Error("No se pudo conectar con el servidor backend (" + API_BASE_URL + "). Verifica que los microservicios estén encendidos.");
    }

    if (respuesta.status === 204) {
        return null;
    }

    const texto = await respuesta.text();
    let datos = null;
    try {
        datos = texto ? JSON.parse(texto) : null;
    } catch {
        datos = { mensaje: texto };
    }

    if (!respuesta.ok) {
        const mensaje =
            (datos && (datos.mensaje || datos.message || datos.error)) ||
            "Error en la comunicación con el servidor (HTTP " + respuesta.status + ").";
        const err = new Error(mensaje);
        err.status = respuesta.status;
        err.datos = datos;
        throw err;
    }

    return datos;
}

//AUTH GATEWAY

export async function apiLogin(correo, contrasena) {
    const data = await solicitar("/auth/login", {
        method: "POST",
        body: JSON.stringify({ correo, nombreUsuario: correo, contrasena })
    });
    if (data && data.token) {
        establecerTokenMemoria(data.token);
    }
    return data;
}

export async function apiRegistrar(datos) {
    const data = await solicitar("/auth/registrar", {
        method: "POST",
        body: JSON.stringify({
            nombreCompleto: datos.nombre,
            run: datos.rut || datos.run || "",
            correo: datos.correo,
            contrasena: datos.password,
            telefono: datos.telefono || "",
            regionId: datos.regionId || "",
            comunaId: datos.comunaId || "",
            rol: "CLIENTE"
        })
    });
    if (data && data.token) {
        establecerTokenMemoria(data.token);
    }
    return data;
}

export async function apiObtenerSesionActual() {
    return solicitar("/auth/me", { method: "GET" });
}

export async function apiRefrescarSesion() {
    const data = await solicitar("/auth/refresh", { method: "POST" });
    if (data && data.token) {
        establecerTokenMemoria(data.token);
    }
    return data;
}

export async function apiLogout() {
    limpiarTokenMemoria();
    return solicitar("/auth/logout", { method: "POST" });
}

export async function apiActualizarPerfil(datos) {
    const data = await solicitar("/auth/perfil", {
        method: "PUT",
        body: JSON.stringify({
            nombreCompleto: datos.nombre,
            correo: datos.correo,
            telefono: datos.telefono
        })
    });
    if (data && data.token) {
        establecerTokenMemoria(data.token);
    }
    return data;
}

//ADMIN

export async function apiListarUsuarios() {
    return solicitar("/usuarios", { method: "GET" });
}

export async function apiCrearUsuarioAdmin(datos) {
    return solicitar("/usuarios", {
        method: "POST",
        body: JSON.stringify({
            run: datos.run,
            nombreCompleto: datos.nombre,
            correo: datos.correo,
            contrasena: datos.password || "1234",
            telefono: datos.telefono || "",
            rol: datos.rol
        })
    });
}

export async function apiEliminarUsuarioAdmin(id) {
    return solicitar("/usuarios/" + id, { method: "DELETE" });
}

//PRODUCTOS Y CATEGORIAS

export async function apiListarProductos() {
    return solicitar("/productos", { method: "GET" });
}

export async function apiObtenerProducto(id) {
    return solicitar("/productos/" + id, { method: "GET" });
}

export async function apiCrearProducto(producto) {
    return solicitar("/productos", {
        method: "POST",
        body: JSON.stringify(producto)
    });
}

export async function apiActualizarProducto(id, producto) {
    return solicitar("/productos/" + id, {
        method: "PUT",
        body: JSON.stringify(producto)
    });
}

export async function apiEliminarProducto(id) {
    return solicitar("/productos/" + id, { method: "DELETE" });
}

export async function apiListarCategorias() {
    return solicitar("/categorias", { method: "GET" });
}

export async function apiCrearCategoria(nombre, descripcion = "") {
    return solicitar("/categorias", {
        method: "POST",
        body: JSON.stringify({ nombre, descripcion })
    });
}

export async function apiEliminarCategoria(id) {
    return solicitar("/categorias/" + id, { method: "DELETE" });
}

//CARRITO

export async function apiObtenerCarrito() {
    const data = await solicitar("/carrito", { method: "GET" });
    return Array.isArray(data) ? data : [];
}

export async function apiAgregarAlCarrito(producto, cantidad = 1) {
    const data = await solicitar("/carrito/items", {
        method: "POST",
        body: JSON.stringify({
            idProducto: producto.id,
            nombre: producto.nombre,
            precio: Number(producto.precio),
            stock: Number(producto.stock ?? 999),
            cantidad: Number(cantidad) || 1
        })
    });
    return Array.isArray(data) ? data : [];
}

export async function apiActualizarCantidadCarrito(idProducto, delta) {
    const data = await solicitar("/carrito/items/" + idProducto, {
        method: "PUT",
        body: JSON.stringify({ delta: Number(delta) })
    });
    return Array.isArray(data) ? data : [];
}

export async function apiEliminarItemCarrito(idProducto) {
    const data = await solicitar("/carrito/items/" + idProducto, {
        method: "DELETE"
    });
    return Array.isArray(data) ? data : [];
}

export async function apiVaciarCarrito() {
    await solicitar("/carrito", { method: "DELETE" });
    return [];
}

//VENTAS

export function formatearFecha(fechaIso) {
    if (!fechaIso) return "";
    const d = new Date(fechaIso);
    if (Number.isNaN(d.getTime())) return String(fechaIso);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return dd + "-" + mm + "-" + d.getFullYear();
}

export function adaptarVentaAOrden(v) {
    const items = Array.isArray(v.detalleVentas)
        ? v.detalleVentas.map((d) => ({
            id: d.idDetalle || d.idProducto,
            idProducto: d.idProducto,
            nombre: d.nombreProducto || ("Producto #" + d.idProducto),
            precio: Number(d.precioUnitario || 0),
            cantidad: Number(d.cantidad || 1),
            subtotal: Number(d.subTotal || 0)
        }))
        : [];
    const unidades = items.reduce((acc, it) => acc + it.cantidad, 0);
    return {
        idVenta: v.idVenta,
        id: v.numeroBoleta || String(v.idVenta),
        fecha: formatearFecha(v.fechaVenta),
        idUsuario: v.idUsuario,
        cliente: v.clienteNombre || ("Usuario #" + (v.idUsuario || "-")),
        correo: v.clienteCorreo || "",
        direccion: v.direccion || "",
        comuna: v.comuna || "",
        metodoPago: v.metodoPago || "WebPay",
        estado: v.estado || "Pagado",
        total: Number(v.totalVenta || 0),
        unidades,
        items
    };
}

export async function apiListarOrdenes() {
    const ventas = await solicitar("/ventas", { method: "GET" });
    return Array.isArray(ventas) ? ventas.map(adaptarVentaAOrden).reverse() : [];
}

export async function apiCrearOrden(payload) {
    const ventaBody = {
        numeroBoleta: payload.numero,
        idUsuario: payload.idUsuario || null,
        clienteNombre: payload.nombre,
        clienteCorreo: payload.correo,
        direccion: payload.direccion,
        comuna: payload.comuna,
        metodoPago: payload.metodoPago || "WebPay",
        estado: payload.estado || "Pagado",
        detalleVentas: (payload.items || []).map((item) => ({
            idProducto: item.id,
            nombreProducto: item.nombre,
            cantidad: Number(item.cantidad),
            precioUnitario: Number(item.precio),
            subTotal: Number(item.precio) * Number(item.cantidad)
        }))
    };
    const guardada = await solicitar("/ventas", {
        method: "POST",
        body: JSON.stringify(ventaBody)
    });
    return adaptarVentaAOrden(guardada);
}

export async function apiActualizarEstadoOrden(idVenta, nuevoEstado) {
    const actualizada = await solicitar("/ventas/" + idVenta, {
        method: "PUT",
        body: JSON.stringify({ estado: nuevoEstado })
    });
    return adaptarVentaAOrden(actualizada);
}
