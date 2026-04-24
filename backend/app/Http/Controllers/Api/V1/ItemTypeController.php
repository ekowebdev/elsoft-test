<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\ItemTypeResource;
use App\Services\ItemTypeService;
use Illuminate\Http\Request;

class ItemTypeController extends Controller
{
    public function __construct(
        protected ItemTypeService $itemTypeService
    ) {}

    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 15);
        $search = $request->input('search');
        
        $itemTypes = $this->itemTypeService->getAll($perPage, $search);
        return ItemTypeResource::collection($itemTypes);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'is_active' => 'boolean',
        ]);

        $itemType = $this->itemTypeService->create($validated);
        return new ItemTypeResource($itemType);
    }

    public function show(string $uuid)
    {
        $itemType = $this->itemTypeService->getByUuid($uuid);
        return new ItemTypeResource($itemType);
    }

    public function update(Request $request, string $uuid)
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'is_active' => 'sometimes|boolean',
        ]);

        $itemType = $this->itemTypeService->update($uuid, $validated);
        return new ItemTypeResource($itemType);
    }

    public function destroy(string $uuid)
    {
        $this->itemTypeService->delete($uuid);
        return response()->json(['message' => 'Item type deleted successfully']);
    }
}
