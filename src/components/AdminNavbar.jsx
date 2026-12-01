import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

// Enlaces por rol
const enlacesAdmin = [
    ["/admin", "Dashboard"],
    ["/admin/ordenes", "Órdenes"],
    ["/admin/productos", "Productos"],
    ["/admin/categorias", "Categorías"],
    ["/admin/usuarios", "Usuarios"],
    ["/admin/reportes", "Reportes"],
    ["/admin/perfil", "Perfil"]
];

const enlacesVendedor = [
    ["/admin/productos", "Productos"],
    ["/admin/ordenes", "Órdenes"]
];

export default function AdminNavbar() {
    const [abierto, setAbierto] = useState(false);
    const { usuario, esAdmin, esVendedor, cerrarSesion } = useAuth();
    const { mostrar } = useToast();
    const navegar = useNavigate();
    const cerrar = () => setAbierto(false);

    const enlacesVisibles = esAdmin ? enlacesAdmin : esVendedor ? enlacesVendedor : [];
    const tituloPanel = esVendedor ? "Panel Vendedor" : "Panel Administrador";

    async function salir() {
        await cerrarSesion();
        cerrar();
        mostrar("Sesión cerrada correctamente.");
        navegar("/login");
    }

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
            <div className="container">
                <span className="navbar-brand fw-bold">
                    {tituloPanel}
                    {usuario && (
                        <span className="badge text-bg-success ms-2 small fw-normal">{usuario.rol}</span>
                    )}
                </span>
                <button className="navbar-toggler" type="button" aria-label="Abrir menú" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className={"collapse navbar-collapse" + (abierto ? " show" : "")}>
                    <ul className="navbar-nav ms-auto align-items-lg-center">
                        {enlacesVisibles.map(([ruta, texto]) => (
                            <li className="nav-item" key={ruta}>
                                <NavLink end className={({ isActive }) => "nav-link" + (isActive ? " active" : "")} to={ruta} onClick={cerrar}>
                                    {texto}
                                </NavLink>
                            </li>
                        ))}
                        <li className="nav-item">
                            <Link className="nav-link" to="/" onClick={cerrar}>← Volver a la Tienda</Link>
                        </li>
                        {usuario && (
                            <li className="nav-item ms-lg-2">
                                <button type="button" className="btn btn-outline-light btn-sm" onClick={salir}>
                                    Cerrar Sesión
                                </button>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
}
