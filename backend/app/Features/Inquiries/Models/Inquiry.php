<?php

namespace App\Features\Inquiries\Models;

use App\Features\SpaServices\Models\SpaService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Inquiry extends Model
{
    protected $table = 'inquiries';

    protected $primaryKey = 'inquiry_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'country_code',
        'phone',
        'spa_service_id',
        'message',
        'is_read',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_read' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<SpaService, $this>
     */
    public function spaService(): BelongsTo
    {
        return $this->belongsTo(SpaService::class, 'spa_service_id', 'spa_service_id');
    }
}
