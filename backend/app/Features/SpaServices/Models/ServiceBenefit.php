<?php

namespace App\Features\SpaServices\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ServiceBenefit extends Model
{
    protected $table = 'service_benefits';

    protected $primaryKey = 'service_benefit_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'spa_service_id',
        'text',
    ];

    /**
     * @return BelongsTo<SpaService, $this>
     */
    public function spaService(): BelongsTo
    {
        return $this->belongsTo(SpaService::class, 'spa_service_id', 'spa_service_id');
    }
}
