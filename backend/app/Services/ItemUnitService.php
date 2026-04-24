<?php

namespace App\Services;

use App\Repositories\Interfaces\ItemUnitRepositoryInterface;

class ItemUnitService
{
    protected $repository;

    public function __construct(ItemUnitRepositoryInterface $repository)
    {
        $this->repository = $repository;
    }

    public function getAll(int $perPage = 15)
    {
        return $this->repository->all($perPage);
    }
}
