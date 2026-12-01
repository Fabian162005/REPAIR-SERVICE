import { useEffect, useState } from "react";
import Swal from "sweetalert2";

import categoriaService from "../services/categoriaService";
import obtenerMensajeError from "../../../utils/obtenerMensajeError";
import { useRubro } from "../../../context/RubroContext";

const esc = (s) =>
    String(s ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll('"', "&quot;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");

const NOMBRE_RUBRO = { TECNOLOGIA: "Tecnología", VEHICULAR: "Vehicular" };

export default function CategoriasPage() {

    const { plan } = useRubro();

    const rubrosPermitidos =
        !plan || plan.rubros === "AMBOS" ? ["TECNOLOGIA", "VEHICULAR"] : [plan.rubros];

    const [categorias, setCategorias] = useState([]);

    const cargar = async () => {
        try {
            const data = await categoriaService.listarCategorias({ todas: 1 });

            setCategorias(
                (Array.isArray(data) ? data : []).filter((c) => rubrosPermitidos.includes(c.tipo_rubro))
            );
        } catch (error) {
            Swal.fire("Error", obtenerMensajeError(error, "No se pudieron cargar las categorías."), "error");
        }
    };

    useEffect(() => { cargar(); }, [plan]);

    const formulario = async (cat = null) => {

        const bloqueaRubro = cat && Number(cat.productos_activos) > 0;

        const r = await Swal.fire({
            title: cat ? "Editar categoría" : "Nueva categoría",
            html: `
                <input id="c-nombre" class="swal2-input" placeholder="Nombre (ej. Pantallas)" value="${esc(cat?.nombre)}">
                <select id="c-rubro" class="swal2-input" ${bloqueaRubro ? "disabled" : ""}>
                    ${rubrosPermitidos.map((x) => `
                        <option value="${x}" ${(cat?.tipo_rubro ?? rubrosPermitidos[0]) === x ? "selected" : ""}>
                            ${NOMBRE_RUBRO[x]}
                        </option>`).join("")}
                </select>
                ${bloqueaRubro ? '<small class="text-muted">El rubro no se puede cambiar: la categoría tiene productos.</small>' : ""}
            `,
            showCancelButton: true,
            confirmButtonText: "Guardar",
            cancelButtonText: "Cancelar",
            focusConfirm: false,
            preConfirm: () => {
                const nombre = document.getElementById("c-nombre").value.trim();

                if (!nombre) {
                    Swal.showValidationMessage("El nombre es obligatorio");
                    return false;
                }

                return {
                    nombre,
                    tipo_rubro: document.getElementById("c-rubro").value,
                    ...(cat && { activo: cat.activo }),
                };
            },
        });

        if (!r.isConfirmed) return;

        try {
            const res = cat
                ? await categoriaService.actualizarCategoria(cat.id, r.value)
                : await categoriaService.crearCategoria(r.value);

            await Swal.fire("Listo", res.message, "success");
            cargar();
        } catch (error) {
            Swal.fire("No se pudo guardar", obtenerMensajeError(error), "error");
        }
    };

    const cambiarEstado = async (cat) => {

        const r = await Swal.fire({
            title: cat.activo ? "¿Desactivar categoría?" : "¿Activar categoría?",
            text: cat.activo
                ? "Dejará de aparecer al crear productos. Los productos existentes no se tocan."
                : "Volverá a aparecer al crear productos.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Sí",
            cancelButtonText: "Cancelar",
        });

        if (!r.isConfirmed) return;

        try {
            await categoriaService.actualizarCategoria(cat.id, {
                nombre: cat.nombre,
                tipo_rubro: cat.tipo_rubro,
                activo: !cat.activo,
            });

            cargar();
        } catch (error) {
            Swal.fire("No se pudo cambiar el estado", obtenerMensajeError(error), "error");
        }
    };

    return (
        <div>

            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2>Categorías de producto</h2>
                    <p className="text-muted mb-0">Organizan el inventario de cada rubro.</p>
                </div>

                <button className="btn btn-primary" onClick={() => formulario()}>
                    <i className="bi bi-plus-circle"></i> Nueva categoría
                </button>
            </div>

            <div className="table-responsive">
                <table className="table table-hover align-middle">

                    <thead className="table-dark">
                        <tr>
                            <th>Nombre</th>
                            <th>Rubro</th>
                            <th>Productos activos</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>

                        {categorias.length === 0 && (
                            <tr>
                                <td colSpan="5" className="text-center">No hay categorías</td>
                            </tr>
                        )}

                        {categorias.map((c) => (
                            <tr key={c.id}>

                                <td><strong>{c.nombre}</strong></td>

                                <td>
                                    <span className={`badge ${c.tipo_rubro === "TECNOLOGIA" ? "bg-primary" : "bg-success"}`}>
                                        {NOMBRE_RUBRO[c.tipo_rubro]}
                                    </span>
                                </td>

                                <td>{c.productos_activos ?? 0}</td>

                                <td>
                                    <span className={`badge ${c.activo ? "bg-success" : "bg-secondary"}`}>
                                        {c.activo ? "Activa" : "Inactiva"}
                                    </span>
                                </td>

                                <td>
                                    <button className="btn btn-sm btn-warning me-2" title="Editar" onClick={() => formulario(c)}>
                                        <i className="bi bi-pencil"></i>
                                    </button>

                                    <button
                                        className={`btn btn-sm ${c.activo ? "btn-danger" : "btn-success"}`}
                                        onClick={() => cambiarEstado(c)}
                                    >
                                        {c.activo ? "Desactivar" : "Activar"}
                                    </button>
                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>
            </div>

        </div>
    );
}