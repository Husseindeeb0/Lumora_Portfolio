<?php

namespace App\Features\HomeContent\Services;

use App\Features\HomeContent\DTOs\HomeContent\UpdateHomeContentData;
use App\Features\HomeContent\Models\HomeContent;
use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Http\UploadedFile;

/**
 * The single home_contents row: about, mission, vision, services section title and two images.
 */
class HomeContentService
{
    /**
     * Each image field: its ImageKit folder and size profile. The columns are <field>_path and <field>_file_id.
     */
    private const IMAGES = [
        'about_image' => ['folder' => 'about', 'profile' => ImageProfile::Standard],
        'extra_services_background' => ['folder' => 'extra-services', 'profile' => ImageProfile::FullWidth],
    ];

    public function __construct(
        private readonly ImageService $images,
        private readonly HomePageService $homePage,
    ) {}

    /**
     * The seeder creates the row; firstOrCreate only protects against a database that was not seeded.
     */
    public function getHomeContent(): HomeContent
    {
        return HomeContent::query()->firstOrCreate();
    }

    /**
     * Change only what was sent: any texts and any of the two images, saved together in one save.
     */
    public function updateHomeContent(UpdateHomeContentData $data): HomeContent
    {
        $content = $this->getHomeContent();
        $content->fill($data->fields);

        $this->saveWithImages($content, $data->images);

        $this->homePage->clearCache();

        return $content;
    }

    /**
     * Upload each new image, then save the row once. Each image is handled by ImageService::replace,
     * one inside the other: if the save fails, every new image is removed again, and old images are
     * deleted only after everything succeeded.
     *
     * @param  array<string, UploadedFile>  $images  Field name => new image.
     */
    private function saveWithImages(HomeContent $content, array $images): void
    {
        if ($images === []) {
            $content->save();

            return;
        }

        $field = array_key_first($images);
        $image = array_shift($images);
        $settings = self::IMAGES[$field];

        $this->images->replace($image, $settings['profile'], $settings['folder'], $content->{"{$field}_file_id"}, function (StoredImage $stored) use ($content, $field, $images) {
            $content->{"{$field}_path"} = $stored->path;
            $content->{"{$field}_file_id"} = $stored->fileId;
            $this->saveWithImages($content, $images);
        });
    }
}
