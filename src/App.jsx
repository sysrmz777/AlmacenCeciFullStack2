import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import LayoutAdmin from "./components/LayoutAdmin.jsx";
import RutaProtegida from "./components/RutaProtegida.jsx";
import Home from "./pages/Home.jsx";
import Productos from "./pages/Productos.jsx";
import DetalleProducto from "./pages/DetalleProducto.jsx";
import Ofertas from "./pages/Ofertas.jsx";
import Categorias from "./pages/Categorias.jsx";
import Nosotros from "./pages/Nosotros.jsx";
import Blog from "./pages/Blog.jsx";
import Contacto from "./pages/Contacto.jsx";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";
import Carrito from "./pages/Carrito.jsx";
import Compra from "./pages/Compra.jsx";
import CompraResultado from "./pages/CompraResultado.jsx";
import NoEncontrada from "./pages/NoEncontrada.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminProductos from "./pages/admin/AdminProductos.jsx";
import AdminProductoForm from "./pages/admin/AdminProductoForm.jsx";
import AdminCategorias from "./pages/admin/AdminCategorias.jsx";
import AdminUsuarios from "./pages/admin/AdminUsuarios.jsx";
import AdminPerfil from "./pages/admin/AdminPerfil.jsx";
import AdminReportes from "./pages/admin/AdminReportes.jsx";
import AdminOrdenes from "./pages/admin/AdminOrdenes.jsx";

export default function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/productos" element={<Productos />} />
                <Route path="/productos/:id" element={<DetalleProducto />} />
                <Route path="/ofertas" element={<Ofertas />} />
                <Route path="/categorias" element={<Categorias />} />
                <Route path="/nosotros" element={<Nosotros />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/contacto" element={<Contacto />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Registro />} />
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/compra" element={<Compra />} />
                <Route path="/compra/:estado" element={<CompraResultado />} />
                <Route path="*" element={<NoEncontrada />} />
            </Route>
            <Route element={<LayoutAdmin />}>
                {/* Dashboard: solo ADMINISTRADOR (Vendedor es redirigido a su vista de productos) */}
                <Route
                    path="/admin"
                    element={
                        <RutaProtegida rolesPermitidos={["ADMINISTRADOR"]} redirigirVendedorA="/admin/productos">
                            <AdminDashboard />
                        </RutaProtegida>
                    }
                />
                {/* Productos y Órdenes: accesibles a ADMINISTRADOR y VENDEDOR (solo lectura para Vendedor) */}
                <Route
                    path="/admin/productos"
                    element={
                        <RutaProtegida rolesPermitidos={["ADMINISTRADOR", "VENDEDOR", "TRABAJADOR"]}>
                            <AdminProductos />
                        </RutaProtegida>
                    }
                />
                <Route
                    path="/admin/ordenes"
                    element={
                        <RutaProtegida rolesPermitidos={["ADMINISTRADOR", "VENDEDOR", "TRABAJADOR"]}>
                            <AdminOrdenes />
                        </RutaProtegida>
                    }
                />
                {/* Vistas exclusivas de ADMINISTRADOR */}
                <Route
                    path="/admin/productos/nuevo"
                    element={
                        <RutaProtegida rolesPermitidos={["ADMINISTRADOR"]}>
                            <AdminProductoForm />
                        </RutaProtegida>
                    }
                />
                <Route
                    path="/admin/productos/:id/editar"
                    element={
                        <RutaProtegida rolesPermitidos={["ADMINISTRADOR"]}>
                            <AdminProductoForm />
                        </RutaProtegida>
                    }
                />
                <Route
                    path="/admin/categorias"
                    element={
                        <RutaProtegida rolesPermitidos={["ADMINISTRADOR"]}>
                            <AdminCategorias />
                        </RutaProtegida>
                    }
                />
                <Route
                    path="/admin/usuarios"
                    element={
                        <RutaProtegida rolesPermitidos={["ADMINISTRADOR"]}>
                            <AdminUsuarios />
                        </RutaProtegida>
                    }
                />
                <Route
                    path="/admin/reportes"
                    element={
                        <RutaProtegida rolesPermitidos={["ADMINISTRADOR"]}>
                            <AdminReportes />
                        </RutaProtegida>
                    }
                />
                <Route
                    path="/admin/perfil"
                    element={
                        <RutaProtegida rolesPermitidos={["ADMINISTRADOR"]}>
                            <AdminPerfil />
                        </RutaProtegida>
                    }
                />
            </Route>
        </Routes>
    );
}
