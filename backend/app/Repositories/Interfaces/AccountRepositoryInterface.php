<?php

namespace App\Repositories\Interfaces;

interface AccountRepositoryInterface
{
    public function all(int $perPage = 15);
}
