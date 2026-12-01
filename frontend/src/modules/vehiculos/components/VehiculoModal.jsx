import { useEffect, useState } from "react";
import Swal from "sweetalert2";

import { createVehiculo, updateVehiculo } from "../services/vehiculoService";
import { obtenerClientes } from "../../../services/clienteService";
import obtenerMensajeError from "../../../utils/obtenerMensajeError";

const TIPOS = [
    { valor: "CARRO", texto: "Carro" },
    { valor: "MOTO_LINEAL", texto: "Moto lineal" },
    { valor: "MOTOTAXI", texto: "Mototaxi" },
];

const COMBUSTIBLES = ["GASOLINA", "DIESEL", "GLP", "GNV", "HIBRIDO", "ELECTRICO"];

const CAMPOS = [
    { name: "placa", label: "Placa" },
    { name: "marca", label: "Marca" },
    { name: "modelo", label: "Modelo" },
    { name: "anio", label: "Año", type: "number" },
    { name: "numero_motor", label: "Número de motor" },
    { name: "numero_chasis", label: "Número de chasis" },
    { name: "cilindrada", label: "Cilindrada" },
    { name: "color", label: "Color" },
    { name: "kilometraje", label: "Kilometraje", type: "number" },
];

const initialForm = {
    cliente_id: "",
    tipo_vehiculo: "CARRO",
    placa: "",
    marca: "",
    modelo: "",
    anio: "",
    numero_motor: "",
    numero_chasis: "",
    combustible: "GASOLINA",
    cilindrada: "",
    color: "",
    kilometraje: "",
    observaciones: "",
};

function VehiculoModal({ show, handleClose, vehiculo, onSuccess }) {

    const [clientes, setClientes] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {

        obtenerClientes("", 1, 100)
            .then((res) => setClientes(res.data || []))
            .catch((err) => {
                console.error(err);
                Swal.fire("Error", obtenerMensajeError(err, "No se pudieron cargar los clientes."), "error");
            });

    }, []);

    useEffect(() => {

        if (vehiculo) {
            setForm({ ...initialForm, ...vehiculo });
        } else {
            setForm(initialForm);
        }

    }, [vehiculo, show]);

    if (!show) return null;

    const actualizar = (campo, valor) => {
        setForm((prev) => ({ ...prev, [campo]: valor }));
    };

    const guardar = async () => {

        if (guardando) return;

        if (!form.cliente_id) {
            Swal.fire("Falta el cliente", "Selecciona un cliente.", "warning");
            return;
        }

        if (!form.placa.trim() || !form.marca.trim() || !form.modelo.trim()) {
            Swal.fire("Faltan datos", "Placa, marca y modelo son obligatorios.", "warning");
            return;
        }

        const payload = {
            cliente_id: Number(form.cliente_id),
            tipo_vehiculo: form.tipo_vehiculo,
            placa: form.placa.trim().toUpperCase(),
            marca: form.marca.trim(),
            modelo: form.modelo.trim(),
            anio: form.anio ? Number(form.anio) : null,
            numero_motor: form.numero_motor || null,
            numero_chasis: form.numero_chasis || null,
            combustible: form.combustible || null,
            cilindrada: form.cilindrada || null,
            color: form.color || null,
            kilometraje: form.kilometraje ? Number(form.kilometraje) : 0,
            observaciones: form.observaciones || null,
        };

        try {

            setGuardando(true);

            if (vehiculo?.id) {
                await updateVehiculo(vehiculo.id, payload);
            } else {
                await createVehiculo(payload);
            }

            await onSuccess();

            await Swal.fire({
                icon: "success",
                title: vehiculo?.id ? "Vehículo actualizado" : "Vehículo registrado",
                timer: 1300,
                showConfirmButton: false,
            });

            handleClose();

        } catch (err) {

            console.error(err);

            Swal.fire("No se pudo guardar el vehículo", obtenerMensajeError(err), "error");

        } finally {

            setGuardando(false);

        }

    };

    return (

        <div className="modal d-block" style={{ background: "rgba(0,0,0,.5)" }}>

            <div className="modal-dialog modal-xl">

                <div className="modal-content">

                    <div className="modal-header">
                        <h5>{vehiculo ? "Editar Vehículo" : "Nuevo Vehículo"}</h5>
                        <button className="btn-close" onClick={handleClose} />
                    </div>

                    <div className="modal-body">

                        <div className="row">

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Cliente</label>
                                <select
                                    className="form-select"
                                    value={form.cliente_id}
                                    onChange={(e) => actualizar("cliente_id", e.target.value)}
                                >
                                    <option value="">Seleccionar</option>
                                    {clientes.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {`${c.nombres} ${c.apellidos}`}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Tipo</label>
                                <select
                                    className="form-select"
                                    value={form.tipo_vehiculo}
                                    onChange={(e) => actualizar("tipo_vehiculo", e.target.value)}
                                >
                                    {TIPOS.map((t) => (
                                        <option key={t.valor} value={t.valor}>{t.texto}</option>
                                    ))}
                                </select>
                            </div>

                        </div>

                        <div className="row">

                            {CAMPOS.map((campo) => (
                                <div key={campo.name} className="col-md-6 mb-3">
                                    <label className="form-label">{campo.label}</label>
                                    <input
                                        className="form-control"
                                        type={campo.type || "text"}
                                        value={form[campo.name] ?? ""}
                                        onChange={(e) => actualizar(campo.name, e.target.value)}
                                    />
                                </div>
                            ))}

                        </div>

                        <div className="mb-3">
                            <label className="form-label">Combustible</label>
                            <select
                                className="form-select"
                                value={form.combustible || ""}
                                onChange={(e) => actualizar("combustible", e.target.value)}
                            >
                                {COMBUSTIBLES.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="form-label">Observaciones</label>
                            <textarea
                                rows="4"
                                className="form-control"
                                value={form.observaciones || ""}
                                onChange={(e) => actualizar("observaciones", e.target.value)}
                            />
                        </div>

                    </div>

                    <div className="modal-footer">

                        <button className="btn btn-secondary" onClick={handleClose}>
                            Cancelar
                        </button>

                        <button className="btn btn-success" onClick={guardar} disabled={guardando}>
                            {guardando ? "Guardando..." : "Guardar"}
                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default VehiculoModal;