import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function RutaProtegida({ rolesPermitidos = [], redirigirVendedorA = null, children }) {
    const { usuario, cargando, estaAutenticado, rol, esVendedor } = useAuth();

    if (cargando) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-success" role="status">
                    <span className="visually-hidden">Verificando sesión...</span>
                </div>
                <p className="text-muted mt-2 mb-0">Verificando sesión...</p>
            </div>
        );
    }

    if (!estaAutenticado) {
        return <Navigate to="/login" replace />;
    }

    const permitidos = rolesPermitidos.map((r) => r.toUpperCase());
    if (permitidos.length > 0 && !permitidos.includes(rol)) {
        if (esVendedor && redirigirVendedorA) {
            return <Navigate to={redirigirVendedorA} replace />;
        }
        return (
            <div className="card p-4 mx-auto text-center my-4" style={{ maxWidth: "520px", borderTop: "5px solid #c62828" }}>
                <h2 className="h4 text-danger">Acceso Denegado (403)</h2>
                <p className="text-muted">
                    Tu rol actual (<strong>{usuario.rol}</strong>) no tiene permisos para acceder a esta sección.
                </p>
                <div className="d-grid gap-2 d-sm-flex justify-content-center">
                    {esVendedor ? (
                        <>
                            <Link to="/admin/productos" className="btn btn-cecilia">Ver Productos</Link>
                            <Link to="/admin/ordenes" className="btn btn-outline-dark">Ver Órdenes</Link>
                        </>
                    ) : (
                        <Link to="/" className="btn btn-cecilia">Volver a la Tienda</Link>
                    )}
                </div>
            </div>
        );
    }

    return children;
}
