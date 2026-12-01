import api from "../api/axios";

export const obtenerClientes = async (buscar = "", page = 1, perPage = 10) => {
    const response = await api.get("/clientes", {
        params: { buscar, page, per_page: perPage },
    });
    return response.data;
};

export const crearCliente = async (data) => {
    const response = await api.post("/clientes", data);
    return response.data;
};

export const obtenerCliente = async (id) => {
    const response = await api.get(`/clientes/${id}`);
    return response.data;
};

export const actualizarCliente = async (id, data) => {
    const response = await api.put(`/clientes/${id}`, data);
    return response.data;
};

export const eliminarCliente = async (id) => {
    const response = await api.delete(`/clientes/${id}`);
    return response.data;
};