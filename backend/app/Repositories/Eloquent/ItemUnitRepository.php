<?php

namespace App\Repositories\Eloquent;

use App\Models\ItemUnit;
use App\Repositories\Interfaces\ItemUnitRepositoryInterface;

class ItemUnitRepository implements ItemUnitRepositoryInterface
{
    public function all(int $perPage = 15)
    {
        return ItemUnit::latest()->paginate($perPage);
    }
}
