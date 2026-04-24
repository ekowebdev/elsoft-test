<?php

namespace App\Traits;

use App\Models\Scopes\TenantScope;

trait HasTenant
{
    protected static function bootHasTenant()
    {
        static::addGlobalScope(new TenantScope());

        static::creating(function ($model) {
            if (app()->has('tenant_id') && empty($model->company_id)) {
                $model->company_id = app('tenant_id');
            }
        });
    }
}
