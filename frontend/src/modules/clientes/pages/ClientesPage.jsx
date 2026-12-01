import { useEffect, useState } from "react";
import Swal from "sweetalert2";

import {
  obtenerClientes,
  eliminarCliente,
} from "../../../services/clienteService";

import ClienteModal from "../components/ClienteModal";
import obtenerMensajeError from "../../../utils/obtenerMensajeError";
import useAuthStore from "../../../store/authStore";

const ClientesPage = () => {

  const esAdmin = useAuthStore((s) => s.user?.rol) === "ADMIN";

  const [clientes, setClientes] = useState([]);
  const [buscar, setBuscar] = useState("");

  const [pagina, setPagina] = useState(1);
  const [ultimaPagina, setUltimaPagina] = useState(1);
  const [total, setTotal] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [clienteEditar, setClienteEditar] = useState(null);

  const cargarClientes = async (p = pagina) => {

    try {

      const data = await obtenerClientes(buscar, p);

      setClientes(data.data || []);
      setPagina(data.current_page || 1);
      setUltimaPagina(data.last_page || 1);
      setTotal(data.total ?? 0);

    } catch (error) {

      console.error(error);

      Swal.fire(
        "Error",
        obtenerMensajeError(error, "No se pudieron cargar los clientes."),
        "error"
      );

    }

  };

  useEffect(() => {

    cargarClientes(1);

  }, []);

  const handleBuscar = (e) => {

    e.preventDefault();

    cargarClientes(1);

  };

  const handleEliminar = async (id) => {

    const result = await Swal.fire({
      title: "¿Eliminar cliente?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (!result.isConfirmed) return;

    try {

      await eliminarCliente(id);

      await Swal.fire({
        icon: "success",
        title: "Cliente eliminado",
        timer: 1500,
        showConfirmButton: false,
      });

      // Si era el último de la página, retrocede una
      cargarClientes(clientes.length === 1 && pagina > 1 ? pagina - 1 : pagina);

    } catch (error) {

      Swal.fire(
        "No se pudo eliminar",
        obtenerMensajeError(error, "No se pudo eliminar el cliente."),
        "error"
      );

    }

  };

  return (

    <>

      <div className="container-fluid">

        <div className="d-flex justify-content-between align-items-center mb-4">

          <div>
            <h2 className="mb-0">Clientes</h2>
            <small className="text-muted">{total} registrado(s)</small>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => {
              setClienteEditar(null);
              setShowModal(true);
            }}
          >
            Nuevo Cliente
          </button>

        </div>

        <form onSubmit={handleBuscar} className="mb-3">

          <div className="input-group">

            <input
              type="text"
              className="form-control"
              placeholder="Buscar por nombre, documento o celular..."
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
            />

            <button className="btn btn-dark">
              Buscar
            </button>

          </div>

        </form>

        <div className="table-responsive">

          <table className="table table-bordered table-hover align-middle">

            <thead className="table-dark">

              <tr>
                <th>ID</th>
                <th>Documento</th>
                <th>Cliente</th>
                <th>Celular</th>
                <th>Ciudad</th>
                <th>Acciones</th>
              </tr>

            </thead>

            <tbody>

              {clientes.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center">
                    No hay clientes
                  </td>
                </tr>
              )}

              {clientes.map((cliente) => (

                <tr key={cliente.id}>

                  <td>{cliente.id}</td>

                  <td>
                    {cliente.tipo_documento} - {cliente.numero_documento}
                  </td>

                  <td>
                    {cliente.nombres} {cliente.apellidos}
                  </td>

                  <td>{cliente.celular}</td>

                  <td>{cliente.ciudad}</td>

                  <td>

                    <button
                      className="btn btn-warning btn-sm me-2"
                      onClick={() => {
                        setClienteEditar(cliente);
                        setShowModal(true);
                      }}
                    >
                      Editar
                    </button>

                    {esAdmin && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleEliminar(cliente.id)}
                      >
                        Eliminar
                      </button>
                    )}

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        <div className="d-flex justify-content-between align-items-center">

          <small className="text-muted">
            Página {pagina} de {ultimaPagina}
          </small>

          <div className="btn-group">
            <button
              className="btn btn-outline-secondary btn-sm"
              disabled={pagina <= 1}
              onClick={() => cargarClientes(pagina - 1)}
            >
              Anterior
            </button>
            <button
              className="btn btn-outline-secondary btn-sm"
              disabled={pagina >= ultimaPagina}
              onClick={() => cargarClientes(pagina + 1)}
            >
              Siguiente
            </button>
          </div>

        </div>

      </div>

      {showModal && (
        <ClienteModal
          clienteEditar={clienteEditar}
          onClose={() => {
            setShowModal(false);
            setClienteEditar(null);
          }}
          onSuccess={() => cargarClientes()}
        />
      )}

    </>
  );
};

export default ClientesPage;