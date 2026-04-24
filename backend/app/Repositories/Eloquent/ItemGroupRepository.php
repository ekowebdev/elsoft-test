<?php

namespace App\Repositories\Eloquent;

use App\Models\ItemGroup;
use App\Repositories\Interfaces\ItemGroupRepositoryInterface;

class ItemGroupRepository implements ItemGroupRepositoryInterface
{
    public function all(int $perPage = 15)
    {
        return ItemGroup::latest()->paginate($perPage);
    }
}
