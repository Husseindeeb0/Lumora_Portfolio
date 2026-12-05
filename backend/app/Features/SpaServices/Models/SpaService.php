<?php

namespace App\Features\SpaServices\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SpaService extends Model
{
    protected $table = 'spa_services';

    protected $primaryKey = 'spa_service_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'short_description',
        'long_description',
        'main_image',
        'side_image',
    ];

    /**
     * @return HasMany<ServiceBenefit, $this>
     */
    public function benefits(): HasMany
    {
        return $this->hasMany(ServiceBenefit::class, 'spa_service_id', 'spa_service_id');
    }
}
