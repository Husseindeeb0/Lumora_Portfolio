<?php

namespace App\Features\SpaServices\Services;

use App\Features\Gallery\Models\GalleryImage;
use App\Features\Gallery\Services\GalleryImageService;
use App\Features\SpaServices\DTOs\SpaServices\CreateSpaServiceData;
use App\Features\SpaServices\DTOs\SpaServices\UpdateSpaServiceData;
use App\Features\SpaServices\Models\SpaService;
use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

/**
 * Spa services with a main and a side image. Benefits are in ServiceBenefitService.
 */
class SpaServiceService
{
    private const IMAGE_FOLDER = 'spa-services';

    public function __construct(
        private readonly ImageService $images,
        private readonly GalleryImageService $galleryImages,
    ) {}

    /**
     * @return Collection<int, SpaService>
     */
    public function getSpaServices(): Collection
    {
        return SpaService::query()
            ->select(['spa_service_id', 'name', 'short_description', 'main_image_path', 'side_image_path', 'sort_order'])
            ->orderBy('sort_order')
            ->get();
    }

    /**
     * The service with its benefits in their order (one extra query, no N+1).
     */
    public function getSpaService(SpaService $spaService): SpaService
    {
        return $spaService->load(['benefits' => fn ($query) => $query->orderBy('sort_order')]);
    }

    /**
     * The new service goes to the end of the list. Both images are uploaded, then the row is saved once.
     */
    public function createSpaService(CreateSpaServiceData $data): SpaService
    {
        $spaService = new SpaService([
            'name' => $data->name,
            'short_description' => $data->shortDescription,
            'long_description' => $data->longDescription,
        ]);
        $spaService->sort_order = (int) SpaService::query()->max('sort_order') + 1;

        $this->saveWithImages($spaService, [
            'main_image' => $data->mainImage,
            'side_image' => $data->sideImage,
        ]);

        return $this->getSpaService($spaService);
    }

    /**
     * Only what was sent changes. A new name also clears the gallery cache, because the gallery shows service names.
     */
    public function updateSpaService(SpaService $spaService, UpdateSpaServiceData $data): SpaService
    {
        $spaService->fill($data->fields);
        $nameChanged = $spaService->isDirty('name');

        $this->saveWithImages($spaService, $data->images);

        if ($nameChanged) {
            $this->galleryImages->clearCache();
        }

        return $this->getSpaService($spaService);
    }

    /**
     * @param  list<int>  $ids  Every service ID, in the new order.
     * @return Collection<int, SpaService>
     */
    public function reorderSpaServices(array $ids): Collection
    {
        DB::transaction(function () use ($ids) {
            foreach ($ids as $index => $id) {
                SpaService::query()->whereKey($id)->update(['sort_order' => $index + 1]);
            }
        });

        return $this->getSpaServices();
    }

    /**
     * Blocked while gallery images use the service. Its benefits are deleted with it (cascade),
     * its inquiries are kept without a service (null on delete), and both images are queued for deletion.
     */
    public function deleteSpaService(SpaService $spaService): void
    {
        $galleryImageCount = GalleryImage::query()->where('spa_service_id', $spaService->spa_service_id)->count();

        if ($galleryImageCount > 0) {
            abort(409, "This service has {$galleryImageCount} gallery images. Delete them or move them to another service first.");
        }

        DB::transaction(function () use ($spaService) {
            $spaService->delete();
            $this->images->delete($spaService->main_image_file_id);
            $this->images->delete($spaService->side_image_file_id);
        });
    }

    /**
     * Upload each new image, then save the row once (same approach as HomeContentService): if the save
     * fails, every new image is removed again, and old images are deleted only after everything succeeded.
     *
     * @param  array<string, UploadedFile>  $images  Field name (main_image / side_image) => new image.
     */
    private function saveWithImages(SpaService $spaService, array $images): void
    {
        if ($images === []) {
            $spaService->save();

            return;
        }

        $field = array_key_first($images);
        $image = array_shift($images);

        $this->images->replace($image, ImageProfile::Standard, self::IMAGE_FOLDER, $spaService->{"{$field}_file_id"}, function (StoredImage $stored) use ($spaService, $field, $images) {
            $spaService->{"{$field}_path"} = $stored->path;
            $spaService->{"{$field}_file_id"} = $stored->fileId;
            $this->saveWithImages($spaService, $images);
        });
    }
}
