<?php

namespace App\Http\Middleware;

use App\Models\Company;
use App\Traits\ApiResponseTrait;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckTenantAccess
{
    use ApiResponseTrait;

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $companyUuid = $request->header('X-Company-UUID');

        if (!$companyUuid) {
            return $this->errorResponse('Company UUID is required in header X-Company-UUID', 400);
        }

        $company = Company::where('uuid', $companyUuid)->first();

        if (!$company) {
            return $this->errorResponse('Invalid Company UUID', 404);
        }

        $hasAccess = $user->companies()->where('company_id', $company->id)->exists();

        if (!$hasAccess) {
            return $this->errorResponse('Unauthorized access to this tenant', 403);
        }

        app()->instance('tenant_id', $company->id);

        return $next($request);
    }
}
