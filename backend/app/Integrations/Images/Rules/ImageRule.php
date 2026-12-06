<?php

namespace App\Integrations\Images\Rules;

use App\Integrations\Images\Enums\ImageProfile;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rules\File;

/**
 * The validation every uploaded image must pass, written once and used by every feature's Form Request:
 *
 *     'image' => ImageRule::required(ImageProfile::FullWidth),
 *     'image' => ImageRule::optional(ImageProfile::Standard),
 *
 * Checks: jpg/jpeg/png/webp by real content (never SVG, which can contain JavaScript), file size,
 * the profile's minimum width, and the largest width and height we agree to resize.
 * The numbers are in config/images.php.
 */
class ImageRule implements ValidationRule
{
    public function __construct(
        private readonly ImageProfile $profile,
    ) {}

    /**
     * @return array<int, mixed>
     */
    public static function required(ImageProfile $profile): array
    {
        return ['required', self::file(), new self($profile)];
    }

    /**
     * For forms where the image may be left out to keep the current one.
     *
     * @return array<int, mixed>
     */
    public static function optional(ImageProfile $profile): array
    {
        return ['sometimes', 'nullable', self::file(), new self($profile)];
    }

    /**
     * File::image() checks the real content of the file, not only its extension.
     */
    private static function file(): File
    {
        return File::image()
            ->types(['jpg', 'jpeg', 'png', 'webp'])
            ->max(config('images.max_file_size_kb'));
    }

    /**
     * Reads only the width and height from the file header, without opening the whole image.
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! $value instanceof UploadedFile || ! $value->isValid()) {
            return;
        }

        $size = @getimagesize($value->getRealPath());

        // Not an image: File::image() already reports it.
        if ($size === false) {
            return;
        }

        [$width, $height] = $size;
        $maxWidth = config('images.max_upload_width');
        $maxHeight = config('images.max_upload_height');

        if ($width > $maxWidth || $height > $maxHeight) {
            $fail("The :attribute must be at most {$maxWidth} × {$maxHeight} pixels.");
        } elseif ($width < $this->profile->minWidth()) {
            $fail("The :attribute must be at least {$this->profile->minWidth()} pixels wide.");
        }
    }
}
