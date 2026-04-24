<?php

namespace App\Repositories\Eloquent;

use App\Models\Item;
use App\Repositories\Interfaces\ItemRepositoryInterface;

class ItemRepository implements ItemRepositoryInterface
{
    public function all(int $perPage = 15, ?string $search = null)
    {
        return Item::query()
            ->when($search, function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('code', 'like', "%{$search}%")
                      ->orWhere('title', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->with(['itemGroup', 'itemType', 'itemUnit', 'itemAccount', 'company'])
            ->paginate($perPage);
    }

    public function findByUuid(string $uuid): ?Item
    {
        return Item::where('uuid', $uuid)
            ->with(['itemGroup', 'itemType', 'itemUnit', 'itemAccount', 'company'])
            ->firstOrFail();
    }

    public function create(array $data): Item
    {
        return Item::create($data);
    }

    public function update(string $uuid, array $data): ?Item
    {
        $item = $this->findByUuid($uuid);
        $item->update($data);
        return $item;
    }

    public function delete(string $uuid): bool
    {
        $item = $this->findByUuid($uuid);
        return (bool) $item->delete();
    }
}
