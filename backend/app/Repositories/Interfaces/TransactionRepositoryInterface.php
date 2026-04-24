<?php

namespace App\Repositories\Interfaces;

interface TransactionRepositoryInterface
{
    public function all(int $perPage = 15, ?string $search = null);
    public function findByUuid(string $uuid);
    public function storeWithItems(array $data, array $items);
    public function updateWithItems(string $uuid, array $data, array $items);
    public function delete(string $uuid);
}
