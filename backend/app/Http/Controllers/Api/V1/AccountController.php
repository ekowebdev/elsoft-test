<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Resources\V1\AccountResource;
use App\Services\AccountService;
use App\Traits\ApiResponseTrait;

class AccountController extends Controller
{
    use ApiResponseTrait;

    protected $service;

    public function __construct(AccountService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 15);
        $accounts = $this->service->getAll($perPage);
        return $this->paginationResponse(AccountResource::collection($accounts), 'Daftar account berhasil diambil.');
    }
}
