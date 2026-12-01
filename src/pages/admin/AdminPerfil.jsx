import { useEffect, useState } from "react";
import CampoFormulario from "../../components/CampoFormulario.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { tiposUsuario } from "../../data/usuarios.js";
import { validarCorreo, validarNombre } from "../../utils/validaciones.js";

// Admin Perfil conectado a PUT /api/v1/auth/perfil y POST /api/v1/auth/refresh
export default function AdminPerfil() {
    const { usuario, actualizarPerfil, renovarSesion } = useAuth();
    const { mostrar } = useToast();

    const [nombre, setNombre] = useState(usuario?.nombre || "");
    const [correo, setCorreo] = useState(usuario?.correo || "");
    const [telefono, setTelefono] = useState(usuario?.telefono || "");
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        if (usuario) {
            setNombre(usuario.nombre || "");
            setCorreo(usuario.correo || "");
            setTelefono(usuario.telefono || "");
        }
    }, [usuario]);

    const resNombre = validarNombre(nombre);
    const resCorreo = validarCorreo(correo);

    async function guardarPerfil(e) {
        e.preventDefault();
        if (!resNombre.valido || !resCorreo.valido) {
            mostrar("Revisa el nombre y el correo antes de guardar.", "danger");
            return;
        }
        setGuardando(true);
        try {
            await actualizarPerfil({
                nombre: nombre.trim(),
                correo: correo.trim().toLowerCase(),
                telefono: telefono.trim()
            });
            mostrar("Perfil actualizado correctamente en la base de datos.");
        } catch (err) {
            mostrar(err.message || "Error al actualizar perfil.", "danger");
        } finally {
            setGuardando(false);
        }
    }

    async function probarRenovacionToken() {
        try {
            await renovarSesion();
            mostrar("Token JWT y Cookie HttpOnly renovados correctamente por 2 horas más.");
        } catch (err) {
            mostrar(err.message || "No se pudo renovar la sesión.", "danger");
        }
    }

    return (
        <div className="row g-4">
            <div className="col-12 col-lg-5">
                <div className="card p-4 h-100">
                    <h2 className="h4 texto-cecilia mb-3">Ficha del Administrador</h2>
                    <p className="mb-2"><strong>Nombre:</strong> {nombre}</p>
                    <p className="mb-2"><strong>RUN:</strong> {usuario?.run || "-"}</p>
                    <p className="mb-2"><strong>Correo:</strong> {correo}</p>
                    <p className="mb-2"><strong>Teléfono:</strong> {telefono || "Sin teléfono registrado"}</p>
                    <p className="mb-3">
                        <strong>Rol en el sistema:</strong>{" "}
                        <span className="badge text-bg-success">{tiposUsuario[usuario?.tipo] || usuario?.rol || "Administrador"}</span>
                    </p>
                    <button type="button" className="btn btn-outline-success btn-sm mb-3" onClick={probarRenovacionToken}>
                        Renovar Token JWT (Sesión Segura)
                    </button>
                    <hr />
                    <p className="small text-muted mb-0">
                        Equipo de desarrollo Almacén Cecilia: Alvaro Ramirez y Fernando Reyes (Duoc UC - DSY1104).
                    </p>
                </div>
            </div>

            <div className="col-12 col-lg-7">
                <div className="card p-4">
                    <h3 className="h5 texto-cecilia mb-3">Editar Datos de la Cuenta</h3>
                    <form onSubmit={guardarPerfil} noValidate>
                        <CampoFormulario
                            id="perfilNombre"
                            etiqueta="Nombre completo:"
                            valor={nombre}
                            onCambio={setNombre}
                            maxLength={100}
                            mensaje={resNombre.mensaje}
                            esValido={resNombre.valido}
                        />
                        <CampoFormulario
                            id="perfilCorreo"
                            etiqueta="Correo Electrónico:"
                            valor={correo}
                            onCambio={setCorreo}
                            maxLength={100}
                            mensaje={resCorreo.mensaje}
                            esValido={resCorreo.valido}
                        />
                        <CampoFormulario
                            id="perfilTelefono"
                            etiqueta="Teléfono de contacto:"
                            valor={telefono}
                            onCambio={setTelefono}
                            maxLength={30}
                            placeholder="+56 9 1234 5678"
                        />
                        <button type="submit" className="btn btn-cecilia" disabled={guardando}>
                            {guardando ? "Guardando..." : "Guardar Cambios"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
