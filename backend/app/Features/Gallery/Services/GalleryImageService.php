<?php

namespace App\Features\Gallery\Services;

use App\Features\Gallery\DTOs\GalleryImages\CreateGalleryImageData;
use App\Features\Gallery\DTOs\GalleryImages\UpdateGalleryImageData;
use App\Features\Gallery\Models\GalleryImage;
use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Gallery images, each linked to a service. Newest first; no manual ordering.
 */
class GalleryImageService
{
    private const IMAGE_FOLDER = 'gallery';

    public function __construct(
        private readonly ImageService $images,
        private readonly GalleryPageService $galleryPage,
    ) {}

    /**
     * @return Collection<int, GalleryImage>
     */
    public function getGalleryImages(): Collection
    {
        return GalleryImage::query()
            ->with('spaService:spa_service_id,name')
            ->latest('gallery_image_id')
            ->get();
    }

    public function createGalleryImage(CreateGalleryImageData $data): GalleryImage
    {
        $galleryImage = new GalleryImage(['spa_service_id' => $data->spaServiceId]);

        $this->images->replace($data->image, ImageProfile::Standard, self::IMAGE_FOLDER, null, function (StoredImage $stored) use ($galleryImage) {
            $galleryImage->image_path = $stored->path;
            $galleryImage->image_file_id = $stored->fileId;
            $galleryImage->save();
        });

        $this->galleryPage->clearCache();

        return $galleryImage->load('spaService:spa_service_id,name');
    }

    /**
     * Only what was sent changes: the service, the image, or both, saved together.
     */
    public function updateGalleryImage(GalleryImage $galleryImage, UpdateGalleryImageData $data): GalleryImage
    {
        if ($data->spaServiceId !== null) {
            $galleryImage->spa_service_id = $data->spaServiceId;
        }

        if ($data->image === null) {
            $galleryImage->save();
        } else {
            $this->images->replace($data->image, ImageProfile::Standard, self::IMAGE_FOLDER, $galleryImage->image_file_id, function (StoredImage $stored) use ($galleryImage) {
                $galleryImage->image_path = $stored->path;
                $galleryImage->image_file_id = $stored->fileId;
                $galleryImage->save();
            });
        }

        $this->galleryPage->clearCache();

        return $galleryImage->load('spaService:spa_service_id,name');
    }

    public function deleteGalleryImage(GalleryImage $galleryImage): void
    {
        DB::transaction(function () use ($galleryImage) {
            $galleryImage->delete();
            $this->images->delete($galleryImage->image_file_id);
            $this->galleryPage->clearCache();
        });
    }
}
