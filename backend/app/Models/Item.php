<?php

namespace App\Models;

use App\Traits\HasTenant;
use App\Traits\UuidTrait;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Item extends Model
{
    use UuidTrait, HasTenant;

    protected static function boot()
    {
        parent::boot();
        static::creating(function ($item) {
            if (empty($item->code)) {
                $item->code = 'ITM-' . strtoupper(uniqid());
            }
        });
    }

    protected $fillable = [
        'uuid',
        'company_id',
        'item_group_id',
        'item_type_id',
        'item_unit_id',
        'item_account_id',
        'code',
        'title',
        'is_active',
        'balance',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'balance' => 'decimal:4',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function itemGroup(): BelongsTo
    {
        return $this->belongsTo(ItemGroup::class);
    }

    public function itemType(): BelongsTo
    {
        return $this->belongsTo(ItemType::class);
    }

    public function itemUnit(): BelongsTo
    {
        return $this->belongsTo(ItemUnit::class);
    }

    public function itemAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'item_account_id');
    }
}
