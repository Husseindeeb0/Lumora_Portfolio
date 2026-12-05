<?php

namespace App\Features\HomeContent\Services;

use App\Features\HomeContent\DTOs\WorkSteps\UpdateWorkStepData;
use App\Features\HomeContent\Models\WorkStep;
use App\Integrations\Images\ImageManager;
use Illuminate\Database\Eloquent\Collection;

/**
 * The three predefined work steps. They can only be edited, never added or deleted.
 */
class WorkStepService
{
    private const IMAGE_FOLDER = 'work-steps';

    public function __construct(
        private readonly ImageManager $images,
        private readonly HomePageService $homePage,
    ) {}

    /**
     * @return Collection<int, WorkStep>
     */
    public function getWorkSteps(): Collection
    {
        return WorkStep::query()->orderBy('sort_order')->get();
    }

    public function updateWorkStep(WorkStep $workStep, UpdateWorkStepData $data): WorkStep
    {
        $workStep->title = $data->title;
        $workStep->description = $data->description;

        if ($data->image === null) {
            $workStep->save();
        } else {
            $this->images->replace($data->image, self::IMAGE_FOLDER, $workStep->image, function (string $path) use ($workStep) {
                $workStep->image = $path;
                $workStep->save();
            });
        }

        $this->homePage->clearCache();

        return $workStep;
    }
}
