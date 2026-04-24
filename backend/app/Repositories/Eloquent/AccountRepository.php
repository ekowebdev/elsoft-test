<?php

namespace App\Repositories\Eloquent;

use App\Models\Account;
use App\Repositories\Interfaces\AccountRepositoryInterface;

class AccountRepository implements AccountRepositoryInterface
{
    public function all(int $perPage = 15)
    {
        return Account::latest()->paginate($perPage);
    }
}
