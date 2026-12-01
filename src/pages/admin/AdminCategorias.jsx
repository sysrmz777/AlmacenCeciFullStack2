import { useState } from "react";
import { Link } from "react-router-dom";
import CampoFormulario from "../../components/CampoFormulario.jsx";
import { useProductos } from "../../context/ProductosContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { contarPorCategoria, formatearPrecio } from "../../utils/productos.js";

// Admin Categorias conectado a /api/v1/categorias (MySQL db_productos)
export default function AdminCategorias() {
    const { productos, categorias, crearCategoria, eliminarCategoria } = useProductos();
    const { mostrar } = useToast();
    const [nuevaCategoria, setNuevaCategoria] = useState("");
    const [seleccionada, setSeleccionada] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const conteo = contarPorCategoria(productos);

    async function agregarCategoria(e) {
        e.preventDefault();
        const limpia = nuevaCategoria.trim();
        if (limpia.length < 3) {
            mostrar("El nombre de la categoría debe tener al menos 3 caracteres.", "danger");
            return;
        }
        setGuardando(true);
        try {
            await crearCategoria(limpia);
            setNuevaCategoria("");
            mostrar("Categoría '" + limpia + "' agregada en la base de datos.");
        } catch (err) {
            mostrar(err.message || "Error al crear la categoría.", "danger");
        } finally {
            setGuardando(false);
        }
    }

    async function borrarCategoria(cat) {
        if ((conteo[cat.nombre] || 0) > 0) {
            mostrar("No puedes eliminar una categoría que tiene productos asociados.", "warning");
            return;
        }
        try {
            await eliminarCategoria(cat.id);
            mostrar("Categoría eliminada.", "warning");
        } catch (err) {
            mostrar(err.message || "Error al eliminar la categoría.", "danger");
        }
    }

    const productosDeCategoria = seleccionada ? productos.filter((p) => p.categoria === seleccionada) : [];

    return (
        <>
            <h2 className="mb-3">Categorías del Almacén</h2>

            <div className="row g-4">
                <div className="col-12 col-lg-4">
                    <div className="card p-3">
                        <h3 className="h5">Nueva Categoría</h3>
                        <form onSubmit={agregarCategoria}>
                            <CampoFormulario
                                id="nuevaCategoria"
                                etiqueta="Nombre de la categoría:"
                                valor={nuevaCategoria}
                                onCambio={setNuevaCategoria}
                                maxLength={50}
                                placeholder="Ej: Lácteos, Panadería..."
                            />
                            <button type="submit" className="btn btn-dark w-100" disabled={guardando}>
                                {guardando ? "Guardando..." : "Guardar Categoría"}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="col-12 col-lg-8">
                    <div className="table-responsive">
                        <table className="table table-striped align-middle bg-white">
                            <thead>
                                <tr><th>Categoría</th><th className="text-end">Productos</th><th>Acciones</th></tr>
                            </thead>
                            <tbody>
                                {categorias.map((cat) => (
                                    <tr key={cat.id}>
                                        <td className="fw-bold">{cat.nombre}</td>
                                        <td className="text-end">{conteo[cat.nombre] || 0}</td>
                                        <td className="text-end text-nowrap">
                                            <button type="button" className="btn btn-outline-primary btn-sm me-1" onClick={() => setSeleccionada(cat.nombre)}>
                                                Ver detalle
                                            </button>
                                            <Link to={"/categorias?cat=" + encodeURIComponent(cat.nombre)} className="btn btn-outline-dark btn-sm me-1">
                                                Ver en tienda
                                            </Link>
                                            <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => borrarCategoria(cat)}>
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {seleccionada && (
                        <div className="card p-3 mt-3 border-success">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <h4 className="h6 texto-cecilia mb-0">Productos en categoría: {seleccionada}</h4>
                                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setSeleccionada(null)}>Cerrar</button>
                            </div>
                            {productosDeCategoria.length === 0 ? (
                                <p className="small text-muted mb-0">No hay productos registrados en esta categoría.</p>
                            ) : (
                                <ul className="list-group list-group-flush small">
                                    {productosDeCategoria.map((p) => (
                                        <li key={p.id} className="list-group-item d-flex justify-content-between">
                                            <span>{p.codigo} - {p.nombre}</span>
                                            <span>{formatearPrecio(p.precio)} (Stock: {p.stock})</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
