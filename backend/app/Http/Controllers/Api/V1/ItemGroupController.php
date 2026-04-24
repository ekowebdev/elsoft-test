<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\ItemGroupResource;
use App\Services\ItemGroupService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;

class ItemGroupController extends Controller
{
    use ApiResponseTrait;

    protected $service;

    public function __construct(ItemGroupService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 15);
        $groups = $this->service->getAll($perPage);
        return $this->paginationResponse(ItemGroupResource::collection($groups), 'Daftar item group berhasil diambil.');
    }
}
