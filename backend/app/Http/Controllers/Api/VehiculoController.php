<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vehiculo;
use Illuminate\Http\Request;
use App\Models\Auditoria;
use App\Models\OrdenServicio;


class VehiculoController extends Controller
{
   public function index(Request $request)
{
    $query = Vehiculo::with('cliente')
        ->where('activo', true);


    if ($request->cliente_id) {

        $query->where(
            'cliente_id',
            $request->cliente_id
        );

    }


    return $query
        ->latest()
        ->paginate(10);
}

    public function store(Request $request)
    {
        $validated = $request->validate([

            'cliente_id' =>
                'required|exists:clientes,id',

            'tipo_vehiculo' =>
                'required|in:CARRO,MOTO_LINEAL,MOTOTAXI',

            'placa' =>
                'required|unique:vehiculos,placa',

            'marca' =>
                'required|string|max:255',

            'modelo' =>
                'required|string|max:255',

            'anio' =>
                'nullable|integer',

            'numero_motor' =>
                'nullable|string|max:255',

            'numero_chasis' =>
                'nullable|string|max:255',

            'combustible' =>
                'nullable|in:GASOLINA,DIESEL,GLP,GNV,HIBRIDO,ELECTRICO',

            'cilindrada' =>
                'nullable|string|max:255',

            'color' =>
                'nullable|string|max:255',

            'kilometraje' =>
                'nullable|integer',

            'observaciones' =>
                'nullable|string'
        ]);

        $vehiculo = Vehiculo::create(
            $validated
        );

        return response()->json([
            'message' => 'Vehículo registrado correctamente',
            'data' => $vehiculo
        ], 201);
    }

    public function show(string $id)
    {
        return Vehiculo::with([
            'cliente',
            'ordenes'
        ])->findOrFail($id);
    }

    public function update(
        Request $request,
        Vehiculo $vehiculo
    ) {

        $validated = $request->validate([

            'cliente_id' =>
                'required|exists:clientes,id',

            'tipo_vehiculo' =>
                'required|in:CARRO,MOTO_LINEAL,MOTOTAXI',

            'placa' =>
                'required|unique:vehiculos,placa,' . $vehiculo->id,

            'marca' =>
                'required|string|max:255',

            'modelo' =>
                'required|string|max:255',

            'anio' =>
                'nullable|integer',

            'numero_motor' =>
                'nullable|string|max:255',

            'numero_chasis' =>
                'nullable|string|max:255',

            'combustible' =>
                'nullable|in:GASOLINA,DIESEL,GLP,GNV,HIBRIDO,ELECTRICO',

            'cilindrada' =>
                'nullable|string|max:255',

            'color' =>
                'nullable|string|max:255',

            'kilometraje' =>
                'nullable|integer',

            'observaciones' =>
                'nullable|string'
        ]);

        $vehiculo->update(
            $validated
        );

        return response()->json([
            'message' => 'Vehículo actualizado correctamente',
            'data' => $vehiculo
        ]);
    }

   public function destroy(string $id)
{
    $vehiculo = Vehiculo::findOrFail($id);

    $ordenes = OrdenServicio::where('vehiculo_id', $vehiculo->id)->count();

    if ($ordenes > 0) {
        return response()->json([
            'message' => "No se puede eliminar: el vehículo figura en {$ordenes} orden(es) de servicio. Se conserva para no perder el historial."
        ], 422);
    }

    Auditoria::registrar('ELIMINAR_VEHICULO', 'vehiculo', $vehiculo->id, [
        'placa' => $vehiculo->placa,
    ]);

    $vehiculo->delete();

    return response()->json(['message' => 'Vehículo eliminado correctamente']);
}
}