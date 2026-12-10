<?php

namespace App\Features\SpaServices\DTOs\SpaServices;

use App\Features\SpaServices\Requests\SpaServices\UpdateSpaServiceRequest;
use Illuminate\Http\UploadedFile;

/**
 * What a PATCH sent. A field that was not sent is not in $fields, so "not sent" (keep it)
 * and null (clear it) stay different. Images that were not sent are not in $images.
 */
final readonly class UpdateSpaServiceData
{
    private const IMAGE_FIELDS = ['main_image', 'side_image'];

    /**
     * @param  array{name?: string, short_description?: string, long_description?: ?string}  $fields
     * @param  array{main_image?: UploadedFile, side_image?: UploadedFile}  $images
     */
    public function __construct(
        public array $fields,
        public array $images,
    ) {}

    public static function fromRequest(UpdateSpaServiceRequest $request): self
    {
        $images = [];
        foreach (self::IMAGE_FIELDS as $field) {
            if ($request->hasFile($field)) {
                $images[$field] = $request->file($field);
            }
        }

        return new self(
            fields: array_diff_key($request->validated(), array_flip(self::IMAGE_FIELDS)),
            images: $images,
        );
    }
}
