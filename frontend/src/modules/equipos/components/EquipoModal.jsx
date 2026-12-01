import { Modal, Button, Form } from "react-bootstrap";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";

import EquipoForm from "./EquipoForm";

import { createEquipo, updateEquipo } from "../services/equipoService";
import { obtenerClientes } from "../../../services/clienteService";
import obtenerMensajeError from "../../../utils/obtenerMensajeError";

const initialState = {
    cliente_id: "",
    tipo_equipo: "CELULAR",
    marca: "",
    modelo: "",
    imei: "",
    numero_serie: "",
    procesador: "",
    ram: "",
    almacenamiento: "",
    tarjeta_video: "",
    observaciones: "",
};

export default function EquipoModal({
    show,
    handleClose,
    equipo = null,
    onSuccess,
}) {

    const [clientes, setClientes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState(initialState);

    useEffect(() => {

        obtenerClientes("", 1, 100)
            .then((res) => setClientes(res.data || []))
            .catch((error) => {
                console.error(error);
                Swal.fire("Error", obtenerMensajeError(error, "No se pudieron cargar los clientes."), "error");
            });

    }, []);

    useEffect(() => {

        if (equipo) {
            setFormData({ ...initialState, ...equipo });
        } else {
            setFormData(initialState);
        }

    }, [equipo, show]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (loading) return;

        if (!formData.cliente_id) {
            Swal.fire("Falta el cliente", "Selecciona un cliente.", "warning");
            return;
        }

        try {

            setLoading(true);

            if (equipo) {
                await updateEquipo(equipo.id, formData);
            } else {
                await createEquipo(formData);
            }

            if (onSuccess) {
                await onSuccess();
            }

            await Swal.fire({
                icon: "success",
                title: equipo ? "Equipo actualizado" : "Equipo registrado",
                timer: 1300,
                showConfirmButton: false,
            });

            handleClose();

        } catch (error) {

            console.error(error);

            Swal.fire("No se pudo guardar el equipo", obtenerMensajeError(error), "error");

        } finally {

            setLoading(false);

        }
    };

    return (
        <Modal
            show={show}
            onHide={handleClose}
            size="lg"
            centered
            enforceFocus={false}
        >
            <Form onSubmit={handleSubmit}>

                <Modal.Header closeButton>
                    <Modal.Title>
                        {equipo ? "Editar Equipo" : "Nuevo Equipo"}
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <EquipoForm
                        formData={formData}
                        handleChange={handleChange}
                        clientes={clientes}
                    />
                </Modal.Body>

                <Modal.Footer>

                    <Button variant="secondary" onClick={handleClose}>
                        Cancelar
                    </Button>

                    <Button type="submit" variant="primary" disabled={loading}>
                        {loading ? "Guardando..." : "Guardar"}
                    </Button>

                </Modal.Footer>

            </Form>
        </Modal>
    );
}