<?php

namespace App\Services;

use App\Repositories\Interfaces\ItemTypeRepositoryInterface;

class ItemTypeService
{
    public function __construct(
        protected ItemTypeRepositoryInterface $itemTypeRepository
    ) {}

    public function getAll(int $perPage = 15, ?string $search = null)
    {
        return $this->itemTypeRepository->all($perPage, $search);
    }

    public function getByUuid(string $uuid)
    {
        return $this->itemTypeRepository->findByUuid($uuid);
    }

    public function create(array $data)
    {
        return $this->itemTypeRepository->store($data);
    }

    public function update(string $uuid, array $data)
    {
        return $this->itemTypeRepository->update($uuid, $data);
    }

    public function delete(string $uuid)
    {
        return $this->itemTypeRepository->delete($uuid);
    }
}
