import categoriasApi from "../api/categoriasApi";

const categoriaService = {

    async listarCategorias(params = {}) {
        const response = await categoriasApi.getAll(params);
        return response.data;
    },

    async crearCategoria(data) {
        const response = await categoriasApi.create(data);
        return response.data;
    },

    async actualizarCategoria(id, data) {
        const response = await categoriasApi.update(id, data);
        return response.data;
    },

    async eliminarCategoria(id) {
        const response = await categoriasApi.remove(id);
        return response.data;
    },

};

export default categoriaService;