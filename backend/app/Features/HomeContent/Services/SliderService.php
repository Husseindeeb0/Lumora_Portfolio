<?php

namespace App\Features\HomeContent\Services;

use App\Features\HomeContent\DTOs\Sliders\CreateSliderData;
use App\Features\HomeContent\Enums\SliderType;
use App\Features\HomeContent\Models\Slider;
use App\Integrations\Images\ImageManager;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

/**
 * Desktop and mobile slider images.
 */
class SliderService
{
    private const IMAGE_FOLDER = 'sliders';

    public function __construct(
        private readonly ImageManager $images,
        private readonly HomePageService $homePage,
    ) {}

    /**
     * @return Collection<int, Slider>
     */
    public function getSliders(?SliderType $type): Collection
    {
        return Slider::query()
            ->when($type, fn ($query) => $query->where('type', $type))
            ->orderBy('type')
            ->orderBy('sort_order')
            ->get();
    }

    /**
     * The new slider is added at the end of its type's list.
     */
    public function createSlider(CreateSliderData $data): Slider
    {
        $slider = new Slider(['type' => $data->type]);

        $this->images->replace($data->image, self::IMAGE_FOLDER, null, function (string $path) use ($slider, $data) {
            $slider->image = $path;
            $slider->sort_order = (int) Slider::query()->where('type', $data->type)->max('sort_order') + 1;
            $slider->save();
        });

        $this->homePage->clearCache();

        return $slider;
    }

    public function updateSlider(Slider $slider, UploadedFile $image): Slider
    {
        $this->images->replace($image, self::IMAGE_FOLDER, $slider->image, function (string $path) use ($slider) {
            $slider->update(['image' => $path]);
        });

        $this->homePage->clearCache();

        return $slider;
    }

    public function deleteSlider(Slider $slider): void
    {
        DB::transaction(function () use ($slider) {
            $slider->delete();
            // Deleted only after the row is gone for good.
            $this->images->delete($slider->image);
            $this->homePage->clearCache();
        });
    }
}
