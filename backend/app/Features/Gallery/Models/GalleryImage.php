<?php

namespace App\Features\Gallery\Models;

use App\Features\SpaServices\Models\SpaService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GalleryImage extends Model
{
    protected $table = 'gallery_images';

    protected $primaryKey = 'gallery_image_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'spa_service_id',
        'image_path',
        'image_file_id',
    ];

    /**
     * @return BelongsTo<SpaService, $this>
     */
    public function spaService(): BelongsTo
    {
        return $this->belongsTo(SpaService::class, 'spa_service_id', 'spa_service_id');
    }
}
