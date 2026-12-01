<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreClienteRequest;
use App\Http\Requests\UpdateClienteRequest;
use App\Models\Auditoria;
use App\Models\Cliente;
use App\Models\OrdenServicio;
use Illuminate\Http\Request;

class ClienteController extends Controller
{
    public function index(Request $request)
    {
        $buscar    = $request->buscar;
        $porPagina = min(max($request->integer('per_page', 10), 1), 100);

        $clientes = Cliente::query()
            ->when($buscar, function ($query) use ($buscar) {
                $query->where(function ($q) use ($buscar) {
                    $q->where('nombres', 'LIKE', "%{$buscar}%")
                      ->orWhere('apellidos', 'LIKE', "%{$buscar}%")
                      ->orWhere('numero_documento', 'LIKE', "%{$buscar}%")
                      ->orWhere('celular', 'LIKE', "%{$buscar}%");
                });
            })
            ->latest()
            ->paginate($porPagina);

        return response()->json($clientes);
    }

    public function store(StoreClienteRequest $request)
    {
        $cliente = Cliente::create($request->validated());

        return response()->json([
            'message' => 'Cliente creado correctamente',
            'cliente' => $cliente
        ], 201);
    }

    public function show(string $id)
    {
        return response()->json(Cliente::findOrFail($id));
    }

    public function update(UpdateClienteRequest $request, string $id)
    {
        $cliente = Cliente::findOrFail($id);

        $cliente->update($request->validated());

        return response()->json([
            'message' => 'Cliente actualizado correctamente',
            'cliente' => $cliente
        ]);
    }

    public function destroy(string $id)
    {
        $cliente = Cliente::findOrFail($id);

        $ordenes = OrdenServicio::where('cliente_id', $cliente->id)->count();

        if ($ordenes > 0) {
            return response()->json([
                'message' => "No se puede eliminar: el cliente tiene {$ordenes} orden(es) de servicio. Su historial se conserva."
            ], 422);
        }

        Auditoria::registrar('ELIMINAR_CLIENTE', 'cliente', $cliente->id, [
            'nombre' => trim("{$cliente->nombres} {$cliente->apellidos}"),
        ]);

        $cliente->delete();

        return response()->json(['message' => 'Cliente eliminado correctamente']);
    }
}