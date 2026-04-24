<?php

namespace App\Repositories\Interfaces;

interface ItemRepositoryInterface
{
    public function all(int $perPage = 15, ?string $search = null);
    public function findByUuid(string $uuid);
    public function create(array $data);
    public function update(string $uuid, array $data);
    public function delete(string $uuid);
}
