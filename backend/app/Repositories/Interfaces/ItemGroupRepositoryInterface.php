<?php

namespace App\Repositories\Interfaces;

interface ItemGroupRepositoryInterface
{
    public function all(int $perPage = 15);
}
