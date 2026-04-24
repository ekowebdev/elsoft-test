<?php

namespace App\Repositories\Eloquent;

use App\Models\ItemType;
use App\Repositories\Interfaces\ItemTypeRepositoryInterface;

class ItemTypeRepository implements ItemTypeRepositoryInterface
{
    public function all(int $perPage = 15, ?string $search = null)
    {
        $query = ItemType::query();

        if ($search) {
            $query->where('name', 'like', "%{$search}%");
        }

        return $query->latest()->paginate($perPage);
    }

    public function findByUuid(string $uuid)
    {
        return ItemType::where('uuid', $uuid)->firstOrFail();
    }

    public function store(array $data)
    {
        return ItemType::create($data);
    }

    public function update(string $uuid, array $data)
    {
        $itemType = $this->findByUuid($uuid);
        $itemType->update($data);
        return $itemType;
    }

    public function delete(string $uuid)
    {
        $itemType = $this->findByUuid($uuid);
        return $itemType->delete();
    }
}
