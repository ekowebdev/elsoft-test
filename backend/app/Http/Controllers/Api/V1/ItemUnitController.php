<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\ItemUnitResource;
use App\Services\ItemUnitService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;

class ItemUnitController extends Controller
{
    use ApiResponseTrait;

    protected $service;

    public function __construct(ItemUnitService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 15);
        $units = $this->service->getAll($perPage);
        return $this->paginationResponse(ItemUnitResource::collection($units), 'Daftar item unit berhasil diambil.');
    }
}
