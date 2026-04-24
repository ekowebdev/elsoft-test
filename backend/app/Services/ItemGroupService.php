<?php

namespace App\Services;

use App\Repositories\Interfaces\ItemGroupRepositoryInterface;

class ItemGroupService
{
    protected $repository;

    public function __construct(ItemGroupRepositoryInterface $repository)
    {
        $this->repository = $repository;
    }

    public function getAll(int $perPage = 15)
    {
        return $this->repository->all($perPage);
    }
}
