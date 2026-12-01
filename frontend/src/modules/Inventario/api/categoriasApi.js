import api from "../../../api/axios";

const categoriasApi = {

    getAll: (params = {}) => api.get("/categorias-producto", { params }),

    getById: (id) => api.get(`/categorias-producto/${id}`),

    create: (data) => api.post("/categorias-producto", data),

    update: (id, data) => api.put(`/categorias-producto/${id}`, data),

    remove: (id) => api.delete(`/categorias-producto/${id}`),

};

export default categoriasApi;