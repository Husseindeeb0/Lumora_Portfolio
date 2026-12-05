<?php

namespace App\Features\HomeContent\DTOs\HomeContent;

use App\Features\HomeContent\Requests\HomeContent\UpdateHomeContentRequest;
use Illuminate\Http\UploadedFile;

/**
 * What a PATCH sent. A text field that was not sent is not in $texts, so "not sent" (keep it)
 * and null (clear it) stay different. Images that were not sent are not in $images.
 */
final readonly class UpdateHomeContentData
{
    private const IMAGE_FIELDS = ['about_image', 'extra_services_background'];

    /**
     * @param  array{about_text?: ?string, mission?: ?string, vision?: ?string, services_section_title?: string}  $texts
     * @param  array{about_image?: UploadedFile, extra_services_background?: UploadedFile}  $images
     */
    public function __construct(
        public array $texts,
        public array $images,
    ) {}

    public static function fromRequest(UpdateHomeContentRequest $request): self
    {
        $validated = $request->validated();

        $images = [];
        foreach (self::IMAGE_FIELDS as $field) {
            if ($request->hasFile($field)) {
                $images[$field] = $request->file($field);
            }
        }

        return new self(
            texts: array_diff_key($validated, array_flip(self::IMAGE_FIELDS)),
            images: $images,
        );
    }
}
