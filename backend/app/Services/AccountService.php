<?php

namespace App\Services;

use App\Repositories\Interfaces\AccountRepositoryInterface;

class AccountService
{
    protected $repository;

    public function __construct(AccountRepositoryInterface $repository)
    {
        $this->repository = $repository;
    }

    public function getAll(int $perPage = 15)
    {
        return $this->repository->all($perPage);
    }
}
