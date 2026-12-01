import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CampoFormulario from "../components/CampoFormulario.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { validarCorreo, validarPassword } from "../utils/validaciones.js";

// Login
export default function Login() {
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");
    const [intentado, setIntentado] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const navegar = useNavigate();
    const { iniciarSesion } = useAuth();
    const { mostrar } = useToast();

    const resCorreo = validarCorreo(correo);
    const resPassword = validarPassword(password);

    function redirigirPorRol(usuario) {
        const rol = String(usuario.rol || "").toUpperCase();
        if (rol === "ADMINISTRADOR") {
            navegar("/admin");
        } else if (rol === "VENDEDOR" || rol === "TRABAJADOR") {
            navegar("/admin/productos");
        } else {
            navegar("/");
        }
    }

    async function enviar(e) {
        e.preventDefault();
        setIntentado(true);
        if (!resCorreo.valido || !resPassword.valido) {
            mostrar("Corrige los errores antes de ingresar.", "danger");
            return;
        }
        setEnviando(true);
        try {
            const res = await iniciarSesion(correo.trim(), password);
            mostrar("¡Inicio de sesión exitoso! Bienvenido " + res.usuario.nombre + ".");
            redirigirPorRol(res.usuario);
        } catch (err) {
            mostrar(err.message || "Credenciales inválidas.", "danger");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div>
            <div className="card p-4 mx-auto" style={{ maxWidth: "500px", borderTop: "5px solid #2e7d32" }}>
                <h2 className="text-center texto-cecilia">Iniciar Sesión</h2>
                <p className="text-center text-muted">Ingresa a tu cuenta para continuar</p>
                <form onSubmit={enviar}>
                    <CampoFormulario
                        id="correo" etiqueta="Correo Electrónico:" valor={correo} onCambio={setCorreo}
                        maxLength={100} placeholder="usuario@duoc.cl o usuario@gmail.com"
                        mensaje={correo !== "" || intentado ? resCorreo.mensaje : ""} esValido={resCorreo.valido}
                    />
                    <CampoFormulario
                        id="password" etiqueta="Contraseña (4 a 10 caracteres):" tipo="password" valor={password} onCambio={setPassword}
                        maxLength={10} placeholder="Ingresa tu contraseña"
                        mensaje={password !== "" || intentado ? resPassword.mensaje : ""} esValido={resPassword.valido}
                    />
                    <button type="submit" className="btn btn-cecilia w-100" disabled={enviando}>
                        {enviando ? "Ingresando..." : "Ingresar"}
                    </button>
                    <p className="text-center mt-3 mb-0">¿No tienes una cuenta? <Link to="/registro">Regístrate aquí</Link></p>
                </form>
            </div>
        </div>
    );
}
