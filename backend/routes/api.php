<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ItemController;
use App\Http\Controllers\Api\V1\TransactionController;
use App\Http\Controllers\Api\V1\ItemGroupController;
use App\Http\Controllers\Api\V1\ItemUnitController;
use App\Http\Controllers\Api\V1\ItemTypeController;
use App\Http\Controllers\Api\V1\AccountController;

/*
|--------------------------------------------------------------------------
| API V1 Routes
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    // Public Routes
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/refresh', [AuthController::class, 'refresh']);

    // Protected Routes
    Route::middleware(['auth:api', 'tenant', 'throttle:60,1'])->group(function () {

        // Auth
        Route::post('/logout', [AuthController::class, 'logout']);

        // Item Groups
        Route::get('/item-groups', [ItemGroupController::class, 'index']);

        // Item Units
        Route::get('/item-units', [ItemUnitController::class, 'index']);

        // Item Types
        Route::get('/item-types', [ItemTypeController::class, 'index']);

        // Accounts
        Route::get('/accounts', [AccountController::class, 'index']);

        // Items
        Route::apiResource('items', ItemController::class);

        // Transactions
        Route::apiResource('transactions', TransactionController::class);
    });
});
