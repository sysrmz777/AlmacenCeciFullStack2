import { useState } from "react";
import { Link } from "react-router-dom";
import Modal from "../../components/Modal.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useProductos } from "../../context/ProductosContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { estadoStock, formatearPrecio } from "../../utils/productos.js";

export default function AdminProductos() {
    const { esAdmin } = useAuth();
    const { productos, cargando, eliminar, recargar } = useProductos();
    const { mostrar } = useToast();
    const [soloCriticos, setSoloCriticos] = useState(false);
    const [porEliminar, setPorEliminar] = useState(null);
    const [detalle, setDetalle] = useState(null);

    const visibles = soloCriticos ? productos.filter((p) => estadoStock(p) !== "disponible") : productos;

    async function confirmarEliminar() {
        try {
            await eliminar(porEliminar.id);
            mostrar("Producto '" + porEliminar.nombre + "' eliminado.", "warning");
            if (detalle && detalle.id === porEliminar.id) setDetalle(null);
        } catch (err) {
            mostrar(err.message || "Error al eliminar el producto.", "danger");
        } finally {
            setPorEliminar(null);
        }
    }

    return (
        <>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h2 className="mb-0">Productos</h2>
                <div className="d-flex gap-2">
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => recargar()}>
                        Actualizar lista
                    </button>
                    {esAdmin && (
                        <Link to="/admin/productos/nuevo" className="btn btn-cecilia btn-sm">Nuevo producto</Link>
                    )}
                </div>
            </div>

            {detalle && (
                <div className="card p-4 mb-4 border-success">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                            <h3 className="h5 texto-cecilia mb-1">{detalle.nombre}</h3>
                            <p className="small text-muted mb-0">Código: {detalle.codigo} | Categoría: {detalle.categoria}</p>
                        </div>
                        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setDetalle(null)}>
                            Cerrar detalle
                        </button>
                    </div>
                    <div className="row g-3 align-items-center mt-1">
                        <div className="col-12 col-md-3 text-center">
                            <img src={detalle.imagen || "/Imagen/sin-imagen.svg"} alt={detalle.nombre} className="img-fluid rounded" style={{ maxHeight: "140px", objectFit: "contain" }} />
                        </div>
                        <div className="col-12 col-md-9">
                            <p className="mb-2">{detalle.descripcion || "Sin descripción registrada."}</p>
                            <div className="row g-2 small">
                                <div className="col-6 col-md-3"><strong>Precio:</strong> {formatearPrecio(detalle.precio)}</div>
                                <div className="col-6 col-md-3"><strong>Precio anterior:</strong> {detalle.precioAnterior ? formatearPrecio(detalle.precioAnterior) : "-"}</div>
                                <div className="col-6 col-md-3"><strong>Stock actual:</strong> {detalle.stock} unid.</div>
                                <div className="col-6 col-md-3"><strong>Stock crítico:</strong> {detalle.stockCritico} unid.</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="form-check mb-3">
                <input className="form-check-input" type="checkbox" id="soloCriticos" checked={soloCriticos} onChange={(e) => setSoloCriticos(e.target.checked)} />
                <label className="form-check-label" htmlFor="soloCriticos">Mostrar solo stock crítico o agotado</label>
            </div>

            {cargando ? (
                <div className="text-center py-4 text-muted">Cargando productos desde el servidor...</div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-striped align-middle bg-white">
                        <thead>
                            <tr><th>Código</th><th>Nombre</th><th>Categoría</th><th className="text-end">Precio</th><th className="text-end">Stock</th><th>Estado</th><th>Acciones</th></tr>
                        </thead>
                        <tbody>
                            {visibles.map((p) => {
                                const estado = estadoStock(p);
                                return (
                                    <tr key={p.id}>
                                        <td>{p.codigo}</td>
                                        <td>{p.nombre}</td>
                                        <td>{p.categoria}</td>
                                        <td className="text-end">{formatearPrecio(p.precio)}</td>
                                        <td className="text-end">{p.stock}</td>
                                        <td>
                                            {estado === "agotado" && <span className="badge text-bg-secondary">Agotado</span>}
                                            {estado === "critico" && <span className="badge text-bg-warning">Crítico</span>}
                                            {estado === "disponible" && <span className="badge text-bg-success">OK</span>}
                                        </td>
                                        <td className="text-nowrap">
                                            <button type="button" className="btn btn-outline-primary btn-sm me-1" onClick={() => setDetalle(p)}>
                                                Ver detalle
                                            </button>
                                            {esAdmin && (
                                                <>
                                                    <Link to={"/admin/productos/" + p.id + "/editar"} className="btn btn-outline-dark btn-sm me-1">Editar</Link>
                                                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setPorEliminar(p)}>Eliminar</button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                            {visibles.length === 0 && <tr><td colSpan={7} className="text-center text-muted">No hay productos para mostrar.</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}

            {esAdmin && (
                <Modal
                    abierto={porEliminar !== null}
                    titulo="Eliminar producto"
                    onCerrar={() => setPorEliminar(null)}
                    pie={(
                        <>
                            <button type="button" className="btn btn-outline-secondary" onClick={() => setPorEliminar(null)}>Cancelar</button>
                            <button type="button" className="btn btn-danger" onClick={confirmarEliminar}>Eliminar</button>
                        </>
                    )}
                >
                    {porEliminar && "¿Seguro que quieres eliminar '" + porEliminar.nombre + "'?"}
                </Modal>
            )}
        </>
    );
}
