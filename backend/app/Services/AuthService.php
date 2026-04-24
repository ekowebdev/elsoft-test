<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;

class AuthService
{
    public function authenticate(array $credentials)
    {
        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return null;
        }

        if (!$user->is_active) {
            return 'inactive';
        }

        return $this->issueToken($credentials['email'], $credentials['password']);
    }

    public function refresh(string $refreshToken)
    {
        return $this->issueToken(null, null, 'refresh_token', $refreshToken);
    }

    protected function issueToken($username, $password, $grantType = 'password', $refreshToken = null)
    {
        $clientId = env('PASSPORT_PASSWORD_CLIENT_ID');
        $clientSecret = env('PASSPORT_PASSWORD_CLIENT_SECRET');

        if (!$clientId || !$clientSecret) {
            return null;
        }

        $params = [
            'grant_type' => $grantType,
            'client_id' => $clientId,
            'client_secret' => $clientSecret,
            'scope' => '',
        ];

        if ($grantType === 'password') {
            $params['username'] = $username;
            $params['password'] = $password;
        } else {
            $params['refresh_token'] = $refreshToken;
        }

        $request = \Illuminate\Http\Request::create('/oauth/token', 'POST', $params);
        $response = app()->handle($request);

        if ($response->getStatusCode() !== 200) {
            return null;
        }

        $data = json_decode($response->getContent(), true);

        $user = null;
        if ($grantType === 'password') {
            $user = User::where('email', $username)->first();
        }

        return [
            'tokens' => $data,
            'user' => $user,
        ];
    }
}
