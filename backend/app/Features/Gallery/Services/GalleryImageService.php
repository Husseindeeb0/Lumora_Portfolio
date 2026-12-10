<?php

namespace App\Features\Gallery\Services;

use App\Features\Gallery\DTOs\CreateGalleryImageData;
use App\Features\Gallery\DTOs\UpdateGalleryImageData;
use App\Features\Gallery\Models\GalleryImage;
use App\Features\Gallery\Resources\GalleryImageResource;
use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Gallery images, each linked to a service. Newest first; no manual ordering.
 * The list is public and cached; SpaServices calls clearCache() when a service's name changes.
 */
class GalleryImageService
{
    private const IMAGE_FOLDER = 'gallery';

    private const CACHE_KEY = 'gallery_images';

    public function __construct(
        private readonly ImageService $images,
    ) {}

    /**
     * The finished JSON body of GET /gallery-images (plain arrays only in the cache, see HomePageService).
     *
     * @return array<string, mixed>
     */
    public function getGalleryImages(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            $images = GalleryImage::query()
                ->with('spaService:spa_service_id,name')
                ->latest('gallery_image_id')
                ->get();

            return GalleryImageResource::collection($images)->response()->getData(true);
        });
    }

    /**
     * Runs after the transaction commits.
     */
    public function clearCache(): void
    {
        DB::afterCommit(fn () => Cache::forget(self::CACHE_KEY));
    }

    public function createGalleryImage(CreateGalleryImageData $data): GalleryImage
    {
        $galleryImage = new GalleryImage(['spa_service_id' => $data->spaServiceId]);

        $this->images->replace($data->image, ImageProfile::Standard, self::IMAGE_FOLDER, null, function (StoredImage $stored) use ($galleryImage) {
            $galleryImage->image_path = $stored->path;
            $galleryImage->image_file_id = $stored->fileId;
            $galleryImage->save();
        });

        $this->clearCache();

        return $galleryImage->load('spaService:spa_service_id,name');
    }

    /**
     * Only what was sent changes: the service, the image, or both, saved together.
     */
    public function updateGalleryImage(GalleryImage $galleryImage, UpdateGalleryImageData $data): GalleryImage
    {
        $galleryImage->fill($data->fields);
        $image = $data->images['image'] ?? null;

        if ($image === null) {
            $galleryImage->save();
        } else {
            $this->images->replace($image, ImageProfile::Standard, self::IMAGE_FOLDER, $galleryImage->image_file_id, function (StoredImage $stored) use ($galleryImage) {
                $galleryImage->image_path = $stored->path;
                $galleryImage->image_file_id = $stored->fileId;
                $galleryImage->save();
            });
        }

        $this->clearCache();

        return $galleryImage->load('spaService:spa_service_id,name');
    }

    public function deleteGalleryImage(GalleryImage $galleryImage): void
    {
        DB::transaction(function () use ($galleryImage) {
            $galleryImage->delete();
            $this->images->delete($galleryImage->image_file_id);
            $this->clearCache();
        });
    }
}
