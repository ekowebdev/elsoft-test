<?php

namespace App\Models;

use App\Traits\UuidTrait;
use Illuminate\Database\Eloquent\Model;

class ItemUnit extends Model
{
    use UuidTrait;

    protected $fillable = [
        'uuid',
        'code',
        'name',
    ];
}
