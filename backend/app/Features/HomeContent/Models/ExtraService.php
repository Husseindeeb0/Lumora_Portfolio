<?php

namespace App\Features\HomeContent\Models;

use Illuminate\Database\Eloquent\Model;

class ExtraService extends Model
{
    protected $table = 'extra_services';

    protected $primaryKey = 'extra_service_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
    ];
}
