<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Services\AuthService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    use ApiResponseTrait;

    protected $authService;

    public function __construct(AuthService $authService)
    {
        $this->authService = $authService;
    }

    public function login(LoginRequest $request)
    {
        $result = $this->authService->authenticate($request->validated());

        if (!$result) {
            return $this->errorResponse('Kredensial tidak valid.', 401);
        }

        if ($result === 'inactive') {
            return $this->errorResponse('Akun Anda tidak aktif.', 403);
        }

        return $this->successResponse([
            'access_token' => $result['tokens']['access_token'],
            'refresh_token' => $result['tokens']['refresh_token'],
            'expires_in' => $result['tokens']['expires_in'],
            'token_type' => 'Bearer',
            'user' => new \App\Http\Resources\V1\UserResource($result['user']->load('companies')),
        ], 'Login berhasil.');
    }

    public function refresh(Request $request)
    {
        $request->validate([
            'refresh_token' => 'required',
        ]);

        $result = $this->authService->refresh($request->refresh_token);

        if (!$result) {
            return $this->errorResponse('Refresh token tidak valid atau sudah kadaluarsa.', 401);
        }

        return $this->successResponse($result['tokens'], 'Token berhasil diperbarui.');
    }

    public function logout(Request $request)
    {
        $request->user()->token()->revoke();
        return $this->successResponse(null, 'Logout berhasil.');
    }
}
