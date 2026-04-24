<?php

namespace App\Models;

use App\Traits\UuidTrait;
use Illuminate\Database\Eloquent\Model;

class Account extends Model
{
    use UuidTrait;

    protected $fillable = [
        'uuid',
        'code',
        'name',
    ];
}
