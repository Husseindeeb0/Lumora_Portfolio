<?php

namespace App\Features\HomeContent\Services;

use App\Features\HomeContent\DTOs\Sliders\CreateSliderData;
use App\Features\HomeContent\Enums\SliderType;
use App\Features\HomeContent\Models\Slider;
use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Services\ImageService;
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
        private readonly ImageService $images,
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
     * The new slider is added at the end of its type's list. Each type has a maximum number of sliders.
     */
    public function createSlider(CreateSliderData $data): Slider
    {
        $max = config('home_content.max_sliders_per_type');

        if (Slider::query()->where('type', $data->type)->count() >= $max) {
            abort(409, "You can add at most {$max} {$data->type->value} sliders. Delete one first.");
        }

        $slider = new Slider(['type' => $data->type]);

        $this->images->replace($data->image, $data->type->imageProfile(), self::IMAGE_FOLDER, null, function (StoredImage $stored) use ($slider, $data) {
            $slider->image_path = $stored->path;
            $slider->image_file_id = $stored->fileId;
            $slider->sort_order = (int) Slider::query()->where('type', $data->type)->max('sort_order') + 1;
            $slider->save();
        });

        $this->homePage->clearCache();

        return $slider;
    }

    public function updateSlider(Slider $slider, UploadedFile $image): Slider
    {
        $this->images->replace($image, $slider->type->imageProfile(), self::IMAGE_FOLDER, $slider->image_file_id, function (StoredImage $stored) use ($slider) {
            $slider->update([
                'image_path' => $stored->path,
                'image_file_id' => $stored->fileId,
            ]);
        });

        $this->homePage->clearCache();

        return $slider;
    }

    /**
     * @param  list<int>  $ids  Every slider ID of this type, in the new order.
     * @return Collection<int, Slider>
     */
    public function reorderSliders(SliderType $type, array $ids): Collection
    {
        DB::transaction(function () use ($ids) {
            foreach ($ids as $index => $id) {
                Slider::query()->whereKey($id)->update(['sort_order' => $index + 1]);
            }

            $this->homePage->clearCache();
        });

        return $this->getSliders($type);
    }

    public function deleteSlider(Slider $slider): void
    {
        DB::transaction(function () use ($slider) {
            $slider->delete();
            // Deleted only after the row is gone for good.
            $this->images->delete($slider->image_file_id);
            $this->homePage->clearCache();
        });
    }
}
