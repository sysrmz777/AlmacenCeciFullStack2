import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import AdminNavbar from "./AdminNavbar.jsx";
import Footer from "./Footer.jsx";

// Layout Admin
export default function LayoutAdmin() {
    const { usuario, cargando, puedeEntrarAdmin } = useAuth();

    if (cargando) {
        return (
            <div className="d-flex flex-column min-vh-100">
                <AdminNavbar />
                <main className="container py-5 flex-grow-1 text-center">
                    <div className="spinner-border text-success" role="status">
                        <span className="visually-hidden">Verificando sesión...</span>
                    </div>
                    <p className="text-muted mt-3">Verificando credenciales de sesión...</p>
                </main>
                <Footer />
            </div>
        );
    }

    if (!usuario || !puedeEntrarAdmin) {
        return (
            <div className="d-flex flex-column min-vh-100">
                <AdminNavbar />
                <main className="container py-5 flex-grow-1 text-center">
                    <div className="card p-4 mx-auto" style={{ maxWidth: "520px", borderTop: "5px solid #c62828" }}>
                        <h2 className="h4 text-danger">Acceso restringido al Panel de Gestión</h2>
                        <p className="text-muted">
                            {usuario
                                ? "Tu cuenta con rol " + usuario.rol + " solo tiene acceso a la tienda online."
                                : "Debes iniciar sesión con una cuenta de Administrador o Vendedor para acceder a este panel."}
                        </p>
                        <div className="d-grid gap-2 d-sm-flex justify-content-center">
                            {!usuario && <Link to="/login" className="btn btn-cecilia">Ir a Iniciar Sesión</Link>}
                            <Link to="/" className="btn btn-outline-dark">Volver a la Tienda</Link>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="d-flex flex-column min-vh-100">
            <AdminNavbar />
            <main className="container py-4 flex-grow-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}
