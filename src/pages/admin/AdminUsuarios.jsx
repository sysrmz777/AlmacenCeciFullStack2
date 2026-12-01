import { useCallback, useEffect, useState } from "react";
import CampoFormulario from "../../components/CampoFormulario.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { rolPorTipo, tiposUsuario } from "../../data/usuarios.js";
import { apiCrearUsuarioAdmin, apiEliminarUsuarioAdmin, apiListarOrdenes, apiListarUsuarios } from "../../services/api.js";
import { formatearPrecio } from "../../utils/productos.js";
import { validarCorreo, validarPassword, validarRutCampo } from "../../utils/validaciones.js";

// Admin Usuarios conectado a /api/v1/usuarios y /api/v1/ventas (solo ADMINISTRADOR)
export default function AdminUsuarios() {
    const { mostrar } = useToast();
    const [lista, setLista] = useState([]);
    const [ordenes, setOrdenes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [tipo, setTipo] = useState("");
    const [run, setRun] = useState("");
    const [nombre, setNombre] = useState("");
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("1234");
    const [rol, setRol] = useState("");
    const [historial, setHistorial] = useState(null);
    const [guardando, setGuardando] = useState(false);

    const cargarDatos = useCallback(async () => {
        setCargando(true);
        try {
            const [users, sales] = await Promise.all([
                apiListarUsuarios(),
                apiListarOrdenes().catch(() => [])
            ]);
            setLista(Array.isArray(users) ? users : []);
            setOrdenes(Array.isArray(sales) ? sales : []);
        } catch (err) {
            mostrar(err.message || "Error al cargar usuarios desde el backend.", "danger");
        } finally {
            setCargando(false);
        }
    }, [mostrar]);

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    async function registrarUsuario(e) {
        e.preventDefault();
        const valRun = validarRutCampo(run);
        const valCorreo = validarCorreo(correo);
        const valPass = validarPassword(password);
        if (!valRun.valido || !valCorreo.valido || !valPass.valido || nombre.trim() === "" || rol === "") {
            mostrar("Completa RUN, nombre, correo válido, contraseña (4-10 caracteres) y rol.", "danger");
            return;
        }
        setGuardando(true);
        try {
            const creado = await apiCrearUsuarioAdmin({
                run: run.trim(),
                nombre: nombre.trim(),
                correo: correo.trim(),
                password,
                rol: rolPorTipo[Number(rol)] || "CLIENTE"
            });
            setLista((prev) => [...prev, creado]);
            mostrar("Usuario registrado con éxito en la base de datos.");
            setRun("");
            setNombre("");
            setCorreo("");
            setPassword("1234");
            setRol("");
        } catch (err) {
            mostrar(err.message || "Error al registrar usuario.", "danger");
        } finally {
            setGuardando(false);
        }
    }

    async function eliminarUsuario(id) {
        try {
            await apiEliminarUsuarioAdmin(id);
            setLista((prev) => prev.filter((u) => u.id !== id));
            if (historial && historial.id === id) setHistorial(null);
            mostrar("Usuario eliminado.", "warning");
        } catch (err) {
            mostrar(err.message || "No se pudo eliminar el usuario.", "danger");
        }
    }

    const visibles = tipo === "" ? lista : lista.filter((u) => Number(u.tipo) === Number(tipo));
    const comprasUsuario = historial
        ? ordenes.filter((o) => (o.correo || "").toLowerCase() === (historial.correo || "").toLowerCase() || Number(o.idUsuario) === Number(historial.id))
        : [];

    return (
        <>
            <h2 className="mb-3">Usuarios</h2>

            {historial && (
                <div className="card p-3 mb-4 border-success">
                    <h3 className="h5 texto-cecilia">Historial de Compras - {historial.nombre}</h3>
                    <p className="mb-2">RUN: {historial.run || "-"} | Correo: {historial.correo}</p>
                    {comprasUsuario.length === 0 ? (
                        <p className="small text-muted mb-2">Este usuario aún no registra boletas asociadas.</p>
                    ) : (
                        <ul className="list-group list-group-flush mb-2 small">
                            {comprasUsuario.map((ord) => (
                                <li key={ord.idVenta || ord.id} className="list-group-item d-flex justify-content-between">
                                    <span>Boleta #{ord.id} ({ord.fecha}) - {ord.estado}</span>
                                    <strong>{formatearPrecio(ord.total)}</strong>
                                </li>
                            ))}
                        </ul>
                    )}
                    <div>
                        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setHistorial(null)}>
                            Cerrar historial
                        </button>
                    </div>
                </div>
            )}

            <div className="row g-4">
                <div className="col-12 col-lg-5">
                    <div className="card p-3">
                        <h3 className="h5">Nuevo Usuario</h3>
                        <form onSubmit={registrarUsuario}>
                            <CampoFormulario id="runUsu" etiqueta="RUN:" valor={run} onCambio={setRun} placeholder="19011029K" maxLength={10} />
                            <CampoFormulario id="nombreUsu" etiqueta="Nombre:" valor={nombre} onCambio={setNombre} maxLength={100} />
                            <CampoFormulario id="correoUsu" etiqueta="Correo Electrónico:" valor={correo} onCambio={setCorreo} placeholder="@duoc.cl o @gmail.com" />
                            <CampoFormulario id="passUsu" etiqueta="Contraseña inicial (4-10 caracteres):" tipo="password" valor={password} onCambio={setPassword} maxLength={10} />
                            <CampoFormulario id="rolUsu" etiqueta="Tipo de Usuario (Rol):" componente="select" valor={rol} onCambio={setRol}>
                                <option value="">Seleccione un Rol</option>
                                {Object.entries(tiposUsuario).map(([valor, texto]) => (
                                    <option key={valor} value={valor}>{texto}</option>
                                ))}
                            </CampoFormulario>
                            <button type="submit" className="btn btn-dark w-100" disabled={guardando}>
                                {guardando ? "Registrando..." : "Registrar Usuario"}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="col-12 col-lg-7">
                    <div style={{ maxWidth: "300px" }}>
                        <CampoFormulario id="filtroTipo" etiqueta="Filtrar por tipo:" componente="select" valor={tipo} onCambio={setTipo}>
                            <option value="">Todos</option>
                            {Object.entries(tiposUsuario).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
                        </CampoFormulario>
                    </div>

                    {cargando ? (
                        <div className="text-center py-4 text-muted">Cargando usuarios desde MySQL...</div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-striped align-middle bg-white">
                                <thead>
                                    <tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Acciones</th></tr>
                                </thead>
                                <tbody>
                                    {visibles.map((u) => (
                                        <tr key={u.id}>
                                            <td>{u.run || "-"}</td>
                                            <td>{u.nombre}</td>
                                            <td>{u.correo}</td>
                                            <td><span className="badge text-bg-dark">{tiposUsuario[u.tipo] || u.rol}</span></td>
                                            <td className="text-nowrap">
                                                <button type="button" className="btn btn-outline-primary btn-sm me-1" onClick={() => setHistorial(u)}>
                                                    Historial
                                                </button>
                                                <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => eliminarUsuario(u.id)}>
                                                    Eliminar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
