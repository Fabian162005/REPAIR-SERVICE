<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoriaProductoRequest;
use App\Models\CategoriaProducto;
use App\Models\Producto;
use Illuminate\Http\Request;

class CategoriaProductoController extends Controller
{
    public function index(Request $request)
    {
        // Solo el admin ve también las inactivas (pantalla de categorías)
        $todas = $request->boolean('todas') && $request->user()?->rol === 'ADMIN';

        return CategoriaProducto::query()
            ->select('categoria_productos.*')
            ->addSelect([
                'productos_activos' => Producto::selectRaw('count(*)')
                    ->whereColumn('categoria_id', 'categoria_productos.id')
                    ->where('activo', true),
            ])
            ->when(!$todas, fn ($q) => $q->where('activo', true))
            ->orderBy('tipo_rubro')
            ->orderBy('nombre')
            ->get();
    }

    public function store(StoreCategoriaProductoRequest $request)
    {
        $categoria = CategoriaProducto::create($request->validated());

        return response()->json([
            'message' => 'Categoría registrada correctamente',
            'data'    => $categoria,
        ], 201);
    }

    public function show(CategoriaProducto $categoriaProducto)
    {
        return $categoriaProducto;
    }

    public function update(
        StoreCategoriaProductoRequest $request,
        CategoriaProducto $categoriaProducto
    ) {
        $d = $request->validated();

        $conProductos = Producto::where('categoria_id', $categoriaProducto->id)->count();

        if ($conProductos > 0 && $d['tipo_rubro'] !== $categoriaProducto->tipo_rubro) {
            return response()->json([
                'message' => "No se puede cambiar el rubro: la categoría tiene {$conProductos} producto(s)."
            ], 422);
        }

        if (array_key_exists('activo', $d) && !$d['activo'] && $categoriaProducto->activo) {
            if ($mensaje = $this->bloqueoPorProductos($categoriaProducto)) {
                return response()->json(['message' => $mensaje], 422);
            }
        }

        $categoriaProducto->update($d);

        return response()->json([
            'message' => 'Categoría actualizada correctamente',
            'data'    => $categoriaProducto->fresh(),
        ]);
    }

    public function destroy(CategoriaProducto $categoriaProducto)
    {
        if ($mensaje = $this->bloqueoPorProductos($categoriaProducto)) {
            return response()->json(['message' => $mensaje], 422);
        }

        $categoriaProducto->update(['activo' => false]);

        return response()->json(['message' => 'Categoría desactivada correctamente']);
    }

    private function bloqueoPorProductos(CategoriaProducto $categoria): ?string
    {
        $activos = Producto::where('categoria_id', $categoria->id)
            ->where('activo', true)
            ->count();

        return $activos > 0
            ? "No se puede desactivar: la categoría tiene {$activos} producto(s) activo(s). Muévelos o desactívalos primero."
            : null;
    }
}