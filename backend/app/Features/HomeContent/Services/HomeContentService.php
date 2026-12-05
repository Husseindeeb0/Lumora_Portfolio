<?php

namespace App\Features\HomeContent\Services;

use App\Features\HomeContent\DTOs\HomeContent\UpdateHomeContentData;
use App\Features\HomeContent\Models\HomeContent;
use App\Integrations\Images\ImageManager;
use Illuminate\Http\UploadedFile;

/**
 * The single home_contents row: about, mission, vision, services section title and two images.
 */
class HomeContentService
{
    private const IMAGE_FOLDER = 'home';

    public function __construct(
        private readonly ImageManager $images,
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
        $content->fill($data->texts);

        $this->saveWithImages($content, $data->images);

        $this->homePage->clearCache();

        return $content;
    }

    /**
     * Upload each new image, then save the row once. Each image is handled by ImageManager::replace,
     * one inside the other: if the save fails, every new image is removed again, and old images are
     * deleted only after everything succeeded.
     *
     * @param  array<string, UploadedFile>  $images  Column name => new image.
     */
    private function saveWithImages(HomeContent $content, array $images): void
    {
        if ($images === []) {
            $content->save();

            return;
        }

        $column = array_key_first($images);
        $image = array_shift($images);

        $this->images->replace($image, self::IMAGE_FOLDER, $content->{$column}, function (string $path) use ($content, $column, $images) {
            $content->{$column} = $path;
            $this->saveWithImages($content, $images);
        });
    }
}
