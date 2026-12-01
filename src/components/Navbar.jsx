import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import { useProductos } from "../context/ProductosContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { obtenerCategorias } from "../utils/productos.js";
import MenuCategorias from "./MenuCategorias.jsx";

// Navbar Tienda
const enlaces = [
    ["/", "Home"],
    ["/productos", "Productos"],
    ["/ofertas", "Ofertas"],
    ["/nosotros", "Nosotros"],
    ["/blog", "Blog"],
    ["/contacto", "Contacto"]
];

export default function Navbar() {
    const [abierto, setAbierto] = useState(false);
    const [menuAbierto, setMenuAbierto] = useState(false);
    const { usuario, esAdmin, esVendedor, cerrarSesion } = useAuth();
    const { cantidad } = useCarrito();
    const { productos } = useProductos();
    const { mostrar } = useToast();
    const navegar = useNavigate();
    const cerrar = () => setAbierto(false);

    async function salir() {
        await cerrarSesion();
        cerrar();
        mostrar("Sesión cerrada correctamente.");
        navegar("/login");
    }

    return (
        <>
            <nav className="navbar navbar-expand-lg navbar-dark bg-cecilia">
                <div className="container">
                    <Link className="navbar-brand fw-bold" to="/" onClick={cerrar}>Almacén Cecilia</Link>
                    <button className="navbar-toggler" type="button" aria-label="Abrir menú" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
                        <span className="navbar-toggler-icon"></span>
                    </button>
                    <div className={"collapse navbar-collapse" + (abierto ? " show" : "")}>
                        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                            <li className="nav-item">
                                <button type="button" className="nav-link btn btn-link" onClick={() => { cerrar(); setMenuAbierto(true); }}>Categorías</button>
                            </li>
                            {enlaces.map(([ruta, texto]) => (
                                <li className="nav-item" key={ruta}>
                                    <NavLink end className={({ isActive }) => "nav-link" + (isActive ? " active" : "")} to={ruta} onClick={cerrar}>{texto}</NavLink>
                                </li>
                            ))}
                        </ul>
                        <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2">
                            {esAdmin && (
                                <Link className="btn btn-warning btn-sm" to="/admin" onClick={cerrar}>Panel Admin</Link>
                            )}
                            {esVendedor && (
                                <Link className="btn btn-warning btn-sm" to="/admin/productos" onClick={cerrar}>Panel Vendedor</Link>
                            )}
                            {usuario ? (
                                <>
                                    <span className="text-white small fw-bold px-1">
                                        Hola, {usuario.nombre} <span className="badge text-bg-light text-dark ms-1">{usuario.rol}</span>
                                    </span>
                                    <button type="button" className="btn btn-outline-light btn-sm" onClick={salir}>Cerrar Sesión</button>
                                </>
                            ) : (
                                <Link className="btn btn-outline-light btn-sm" to="/login" onClick={cerrar}>Iniciar Sesión</Link>
                            )}
                            <Link className="btn btn-light btn-sm" to="/carrito" onClick={cerrar}>Carrito ({cantidad})</Link>
                        </div>
                    </div>
                </div>
            </nav>
            <MenuCategorias abierto={menuAbierto} onCerrar={() => setMenuAbierto(false)} categorias={obtenerCategorias(productos)} />
        </>
    );
}
