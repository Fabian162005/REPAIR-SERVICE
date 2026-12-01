import { useState } from "react";
import Swal from "sweetalert2";

import { deleteVehiculo } from "../services/vehiculoService";
import obtenerMensajeError from "../../../utils/obtenerMensajeError";

function EliminarVehiculoModal({ show, handleClose, vehiculo, onSuccess }) {

    const [eliminando, setEliminando] = useState(false);

    if (!show) return null;

    const eliminar = async () => {

        if (eliminando) return;

        try {

            setEliminando(true);

            await deleteVehiculo(vehiculo.id);

            await onSuccess();

            handleClose();

            Swal.fire({
                icon: "success",
                title: "Vehículo eliminado",
                timer: 1300,
                showConfirmButton: false,
            });

        } catch (error) {

            console.error(error);

            Swal.fire(
                "No se pudo eliminar",
                obtenerMensajeError(error, "No se pudo eliminar el vehículo."),
                "error"
            );

        } finally {

            setEliminando(false);

        }

    };

    return (

        <div className="modal d-block" style={{ background: "rgba(0,0,0,.4)" }}>

            <div className="modal-dialog">

                <div className="modal-content">

                    <div className="modal-header">
                        <h5>Eliminar Vehículo</h5>
                    </div>

                    <div className="modal-body">
                        ¿Eliminar vehículo <b>{vehiculo?.placa}</b>?
                    </div>

                    <div className="modal-footer">

                        <button className="btn btn-secondary" onClick={handleClose}>
                            Cancelar
                        </button>

                        <button className="btn btn-danger" onClick={eliminar} disabled={eliminando}>
                            {eliminando ? "Eliminando..." : "Eliminar"}
                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default EliminarVehiculoModal;