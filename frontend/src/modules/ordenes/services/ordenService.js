import api from "../../../api/axios";

export const getOrdenes = (buscar = "", tipoRubro = "", page = 1) =>
    api.get("/ordenes-servicio", {
        params: { buscar, tipo_rubro: tipoRubro, page },
    });

export const getOrden = (id) =>
    api.get(`/ordenes-servicio/${id}`);

export const createOrden = (data) =>
    api.post("/ordenes-servicio", data);

export const updateOrden = (id, data) =>
    api.put(`/ordenes-servicio/${id}`, data);

export const deleteOrden = (id) =>
    api.delete(`/ordenes-servicio/${id}`);

export const cambiarEstadoOrden = (id, data) =>
    api.patch(`/ordenes-servicio/${id}/estado`, data);

