<?php

namespace App\Models;

use App\Traits\HasTenant;
use App\Traits\UuidTrait;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ItemType extends Model
{
    use UuidTrait, HasTenant;

    protected $fillable = [
        'company_id',
        'name',
        'is_active',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(Item::class);
    }
}
