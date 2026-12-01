import { useEffect, useState } from "react";

import { obtenerClientes } from "../../../services/clienteService";
import { getEquipos } from "../../equipos/services/equipoService";
import { getVehiculos } from "../../vehiculos/services/vehiculoService";

// Acepta una lista simple o un paginador de Laravel
const lista = (res) => {
    const d = res?.data;

    if (Array.isArray(d)) return d;

    return d?.data || [];
};

export default function useCatalogosOrden(cliente_id, actuales = {}) {
    // Agrega el equipo o vehículo ya guardado en la orden si no vino en la lista
const conActual = (base, actual) =>
    actual &&
    String(actual.cliente_id) === String(cliente_id) &&
    !base.some((x) => x.id === actual.id)
        ? [actual, ...base]
        : base;


    const [clientes, setClientes] = useState([]);
    const [equipos, setEquipos] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);

    // Clientes: se cargan una vez
    useEffect(() => {

        obtenerClientes("", 1, 100)
            .then((res) => setClientes(res.data || []))
            .catch((error) => {
                console.error(error);
                setClientes([]);
            });

    }, []);

    // Equipos y vehículos: solo los del cliente elegido
    useEffect(() => {

        if (!cliente_id) {
            setEquipos([]);
            setVehiculos([]);
            return;
        }

        let vigente = true;

        Promise.allSettled([
            getEquipos({ cliente_id, per_page: 100 }),
            getVehiculos(cliente_id),
        ]).then(([e, v]) => {

            if (!vigente) return;

            const delCliente = (x) => String(x.cliente_id) === String(cliente_id);

            setEquipos(e.status === "fulfilled" ? lista(e.value).filter(delCliente) : []);
            setVehiculos(v.status === "fulfilled" ? lista(v.value).filter(delCliente) : []);

            if (e.status === "rejected") console.error(e.reason);
            if (v.status === "rejected") console.error(v.reason);

        });

        return () => { vigente = false; };

    }, [cliente_id]);

        return {
        clientes,
        equipos: conActual(equipos, actuales.equipo),
        vehiculos: conActual(vehiculos, actuales.vehiculo),
    };
}