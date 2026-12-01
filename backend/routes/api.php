<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CajaController;
use App\Http\Controllers\Api\CategoriaProductoController;
use App\Http\Controllers\Api\ClienteController;
use App\Http\Controllers\Api\EquipoController;
use App\Http\Controllers\Api\MovimientoCajaController;
use App\Http\Controllers\Api\MovimientoController;
use App\Http\Controllers\Api\NegocioController;
use App\Http\Controllers\Api\OrdenArchivoController;
use App\Http\Controllers\Api\OrdenPagoController;
use App\Http\Controllers\Api\OrdenServicioController;
use App\Http\Controllers\Api\PerfilController;
use App\Http\Controllers\Api\PlanController;
use App\Http\Controllers\Api\ProductoController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\VehiculoController;
use App\Http\Controllers\Api\VentaRepuestoController;
use Illuminate\Support\Facades\Route;

// Única ruta pública
Route::post('/login', [AuthController::class, 'login']);

Route::middleware(['auth:sanctum', 'activo', 'suscripcion', 'rubro'])->group(function () {

    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // ---------- Para todos los usuarios ----------

    // Recepción: clientes, equipos y vehículos
    Route::apiResource('clientes', ClienteController::class)->only(['index', 'show', 'store', 'update']);
    Route::apiResource('equipos', EquipoController::class)->only(['index', 'show', 'store', 'update']);
    Route::apiResource('vehiculos', VehiculoController::class)->only(['index', 'show', 'store', 'update']);

    Route::apiResource('categorias-producto', CategoriaProductoController::class)
        ->parameters(['categorias-producto' => 'categoriaProducto'])
        ->only(['index', 'show']);

    Route::post('orden-archivos', [OrdenArchivoController::class, 'store']);

    Route::apiResource('productos', ProductoController::class)->only(['index', 'show']);
    Route::get('productos/{producto}/movimientos', [MovimientoController::class, 'index']);

    Route::get('orden-pagos/{ordenId}', [OrdenPagoController::class, 'index']);
    Route::post('orden-pagos', [OrdenPagoController::class, 'store']);

    Route::apiResource('ordenes-servicio', OrdenServicioController::class)->only(['index', 'show', 'store', 'update']);
    Route::patch('ordenes-servicio/{id}/estado', [OrdenServicioController::class, 'cambiarEstado']);

    Route::get('caja/actual', [CajaController::class, 'actual']);
    Route::post('caja/abrir', [CajaController::class, 'abrir'])->middleware('throttle:5,1');
    Route::post('caja/cerrar', [CajaController::class, 'cerrar'])->middleware('throttle:5,1');
    Route::post('caja/egresos', [CajaController::class, 'egreso']);
    Route::get('caja/historial', [CajaController::class, 'historial']);

    Route::get('ventas-repuesto', [VentaRepuestoController::class, 'index']);
    Route::post('ventas-repuesto', [VentaRepuestoController::class, 'store']);

    Route::get('plan', [PlanController::class, 'show']);
    Route::get('negocio', [NegocioController::class, 'show']);

    Route::get('perfil', [PerfilController::class, 'show']);
    Route::put('perfil', [PerfilController::class, 'update'])->middleware('throttle:10,1');
    Route::put('perfil/password', [PerfilController::class, 'cambiarPassword'])->middleware('throttle:10,1');

    // ---------- Solo administrador ----------
    Route::middleware('admin')->group(function () {

        // Borrados: el cliente arrastra equipos, vehículos y órdenes (CASCADE)
        Route::apiResource('clientes', ClienteController::class)->only(['destroy']);
        Route::apiResource('equipos', EquipoController::class)->only(['destroy']);
        Route::apiResource('vehiculos', VehiculoController::class)->only(['destroy']);

        Route::apiResource('categorias-producto', CategoriaProductoController::class)
            ->parameters(['categorias-producto' => 'categoriaProducto'])
            ->only(['store', 'update', 'destroy']);

        Route::delete('orden-archivos/{id}', [OrdenArchivoController::class, 'destroy']);

        Route::apiResource('productos', ProductoController::class)->only(['store', 'update', 'destroy']);
        Route::post('productos/{producto}/movimientos', [MovimientoController::class, 'store']);

        Route::apiResource('ordenes-servicio', OrdenServicioController::class)->only(['destroy']);
        Route::delete('orden-pagos/{id}', [OrdenPagoController::class, 'destroy']);

        Route::get('caja/general', [CajaController::class, 'general']);
        Route::delete('caja/movimientos/{id}', [CajaController::class, 'anularMovimiento']);
        Route::put('caja/pin', [CajaController::class, 'cambiarPin']);
        Route::get('caja/pin/estado', [CajaController::class, 'estadoPin']);
        Route::post('caja/{caja}/reabrir', [CajaController::class, 'reabrir'])->middleware('throttle:5,1');
        Route::post('caja/{caja}/ajustar', [CajaController::class, 'ajustar'])->middleware('throttle:5,1');

        Route::post('ventas-repuesto/{venta}/anular', [VentaRepuestoController::class, 'anular']);

        Route::get('usuarios', [UserController::class, 'index']);
        Route::post('usuarios', [UserController::class, 'store']);
        Route::put('usuarios/{user}', [UserController::class, 'update']);
        Route::put('usuarios/{user}/password', [UserController::class, 'resetPassword']);

        Route::put('negocio', [NegocioController::class, 'update']);
        Route::post('negocio/logo', [NegocioController::class, 'logo']);

        // CRUD antiguo de movimientos: se salta la lógica de caja
        Route::apiResource('movimientos-caja', MovimientoCajaController::class);
    });
});