export default function useDetalleOrden(setFormData) {

    const agregarServicio = () => {
        setFormData((prev) => ({
            ...prev,
            detalles: [
                ...(prev.detalles || []),
                { descripcion: "", precio: 0 },
            ],
        }));
    };

    const eliminarServicio = (index) => {
        setFormData((prev) => ({
            ...prev,
            detalles: (prev.detalles || []).filter((_, i) => i !== index),
        }));
    };

    const actualizarServicio = (index, campo, valor) => {
        setFormData((prev) => {
            const detalles = [...(prev.detalles || [])];

            detalles[index] = { ...detalles[index], [campo]: valor };

            return { ...prev, detalles };
        });
    };

    return {
        agregarServicio,
        eliminarServicio,
        actualizarServicio,
    };
}