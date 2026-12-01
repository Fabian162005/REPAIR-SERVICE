import { Container, Card, Button } from "react-bootstrap";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";

import EquipoTable from "../components/EquipoTable";
import EquipoModal from "../components/EquipoModal";

import { getEquipos, deleteEquipo } from "../services/equipoService";

import obtenerMensajeError from "../../../utils/obtenerMensajeError";
import useAuthStore from "../../../store/authStore";

export default function EquiposPage() {

    const esAdmin = useAuthStore((s) => s.user?.rol) === "ADMIN";

    const [equipos, setEquipos] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [equipoEditar, setEquipoEditar] = useState(null);

    const cargarEquipos = async () => {

        try {

            const response = await getEquipos();

            setEquipos(response.data.data || []);

        } catch (error) {

            console.error(error);

            Swal.fire(
                "Error",
                obtenerMensajeError(error, "No se pudieron cargar los equipos."),
                "error"
            );

        }

    };

    useEffect(() => {
        cargarEquipos();
    }, []);

    const handleNuevo = () => {
        setEquipoEditar(null);
        setShowModal(true);
    };

    const handleEditar = (equipo) => {
        setEquipoEditar(equipo);
        setShowModal(true);
    };

    const handleEliminar = async (id) => {

        const r = await Swal.fire({
            title: "¿Eliminar equipo?",
            text: "Las órdenes que lo usan quedarán sin equipo asignado.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Sí, eliminar",
            cancelButtonText: "Cancelar",
        });

        if (!r.isConfirmed) return;

        try {

            await deleteEquipo(id);

            await Swal.fire({
                icon: "success",
                title: "Equipo eliminado",
                timer: 1300,
                showConfirmButton: false,
            });

            cargarEquipos();

        } catch (error) {

            Swal.fire(
                "No se pudo eliminar",
                obtenerMensajeError(error, "No se pudo eliminar el equipo."),
                "error"
            );

        }

    };

    return (

        <Container fluid>

            <Card>

                <Card.Header className="d-flex justify-content-between align-items-center">

                    <h4 className="mb-0">Equipos</h4>

                    <Button onClick={handleNuevo}>
                        Nuevo Equipo
                    </Button>

                </Card.Header>

                <Card.Body>

                    <EquipoTable
                        equipos={equipos}
                        onEdit={handleEditar}
                        onDelete={handleEliminar}
                        puedeEliminar={esAdmin}
                    />

                </Card.Body>

            </Card>

            <EquipoModal
                show={showModal}
                handleClose={() => setShowModal(false)}
                equipo={equipoEditar}
                onSuccess={cargarEquipos}
            />

        </Container>

    );
}