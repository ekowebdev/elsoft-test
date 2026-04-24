<?php

namespace App\Repositories\Interfaces;

interface ItemUnitRepositoryInterface
{
    public function all(int $perPage = 15);
}
