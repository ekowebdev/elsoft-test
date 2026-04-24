<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Item\StoreItemRequest;
use App\Http\Requests\Item\UpdateItemRequest;
use App\Http\Resources\V1\ItemResource;
use App\Services\ItemService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;

class ItemController extends Controller
{
    use ApiResponseTrait;

    protected $itemService;

    public function __construct(ItemService $itemService)
    {
        $this->itemService = $itemService;
    }

    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 15);
        $search = $request->input('search');
        $items = $this->itemService->getAllItems($perPage, $search);
        return $this->paginationResponse(ItemResource::collection($items), 'Daftar item berhasil diambil.');
    }

    public function show($uuid)
    {
        $item = $this->itemService->getItemByUuid($uuid);
        return $this->successResponse(new ItemResource($item->load('itemGroup')), 'Detail item berhasil diambil.');
    }

    public function store(StoreItemRequest $request)
    {
        $item = $this->itemService->createItem($request->validated());
        return $this->successResponse(new ItemResource($item), 'Item berhasil dibuat.', 201);
    }

    public function update(UpdateItemRequest $request, $uuid)
    {
        $item = $this->itemService->updateItem($uuid, $request->validated());
        return $this->successResponse(new ItemResource($item), 'Item berhasil diperbarui.');
    }

    public function destroy($uuid)
    {
        $this->itemService->deleteItem($uuid);
        return $this->successResponse(null, 'Item berhasil dihapus.');
    }
}
