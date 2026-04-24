<?php

namespace App\Models;

use App\Traits\UuidTrait;
use Illuminate\Database\Eloquent\Model;

class ItemGroup extends Model
{
    use UuidTrait;

    protected $fillable = [
        'uuid',
        'name',
    ];
}
