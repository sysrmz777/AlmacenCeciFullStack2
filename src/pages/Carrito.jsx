import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ItemCarrito from "../components/ItemCarrito.jsx";
import Modal from "../components/Modal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatearPrecio } from "../utils/productos.js";

export default function Carrito() {
    const { estaAutenticado } = useAuth();
    const { carrito, cargandoCarrito, total, cambiarCantidad, eliminar, vaciar } = useCarrito();
    const { mostrar } = useToast();
    const navegar = useNavigate();
    const [pendiente, setPendiente] = useState(null);

    if (!estaAutenticado) {
        return (
            <div className="card p-4 mx-auto text-center" style={{ maxWidth: "560px", borderTop: "5px solid #2e7d32" }}>
                <h2 className="h4 texto-cecilia">Inicia sesión para ver tu carrito</h2>
                <p className="text-muted">
                    Tu carrito de compras se guarda de forma segura en la base de datos asociado a tu cuenta.
                </p>
                <div className="d-grid gap-2 d-sm-flex justify-content-center">
                    <Link to="/login" className="btn btn-cecilia">Iniciar Sesión</Link>
                    <Link to="/registro" className="btn btn-outline-success">Crear Cuenta</Link>
                </div>
            </div>
        );
    }

    async function manejarCambioCantidad(id, delta) {
        try {
            await cambiarCantidad(id, delta);
        } catch (err) {
            mostrar(err.message || "Error al actualizar cantidad en el servidor.", "danger");
        }
    }

    async function confirmar() {
        try {
            if (pendiente.tipo === "eliminar") {
                await eliminar(pendiente.id);
                mostrar("Producto eliminado del carrito.", "warning");
            } else {
                await vaciar();
                mostrar("Carrito vaciado.", "warning");
            }
        } catch (err) {
            mostrar(err.message || "Error al actualizar el carrito.", "danger");
        } finally {
            setPendiente(null);
        }
    }

    function irAPagar() {
        if (carrito.length === 0) {
            mostrar("Agrega productos antes de finalizar la compra.", "warning");
            return;
        }
        navegar("/compra");
    }

    const textoModal = pendiente && pendiente.tipo === "eliminar" ? "¿Quieres eliminar este producto del carrito?" : "¿Quieres vaciar todo el carrito?";

    return (
        <div className="card p-4 mx-auto" style={{ maxWidth: "650px", borderTop: "5px solid #2e7d32" }}>
            <h2 className="text-center texto-cecilia">Mi Carrito de Compras</h2>
            {cargandoCarrito ? (
                <p className="text-center text-muted my-3">Cargando carrito desde el servidor...</p>
            ) : (
                <ul className="list-group my-3">
                    {carrito.length === 0 && <li className="list-group-item text-center text-muted">Tu carrito está vacío.</li>}
                    {carrito.map((item) => (
                        <ItemCarrito key={item.id} item={item} onCambiar={manejarCambioCantidad} onEliminar={(id) => setPendiente({ tipo: "eliminar", id })} />
                    ))}
                </ul>
            )}
            <h3 className="h4 text-end texto-cecilia mb-3">Total: {formatearPrecio(total)}</h3>
            <div className="d-grid gap-2 d-sm-flex">
                <button type="button" className="btn btn-cecilia flex-fill" onClick={irAPagar}>Finalizar Compra</button>
                <button type="button" className="btn btn-outline-secondary flex-fill" disabled={carrito.length === 0} onClick={() => setPendiente({ tipo: "vaciar" })}>Vaciar Carrito</button>
            </div>
            <p className="text-center mt-3 mb-0"><Link className="fw-bold texto-cecilia text-decoration-none" to="/productos">← Volver al catálogo</Link></p>

            <Modal
                abierto={pendiente !== null}
                titulo="Confirmar acción"
                onCerrar={() => setPendiente(null)}
                pie={(
                    <>
                        <button type="button" className="btn btn-outline-secondary" onClick={() => setPendiente(null)}>Cancelar</button>
                        <button type="button" className="btn btn-danger" onClick={confirmar}>Confirmar</button>
                    </>
                )}
            >
                {textoModal}
            </Modal>
        </div>
    );
}
