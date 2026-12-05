<?php

namespace App\Integrations\Images;

use Illuminate\Validation\Rules\File;

/**
 * The validation rules every uploaded image must pass, in one place.
 */
class ImageRules
{
    /**
     * The same limit as the live dashboard.
     */
    private const MAX_KILOBYTES = 5 * 1024;

    /**
     * @return array<int, mixed>
     */
    public static function required(): array
    {
        return ['required', self::file()];
    }

    /**
     * For forms where the image may be left out to keep the current one.
     *
     * @return array<int, mixed>
     */
    public static function optional(): array
    {
        return ['sometimes', 'nullable', self::file()];
    }

    /**
     * File::image() checks the real content of the file, not only its extension, and refuses SVG
     * (an SVG can contain JavaScript).
     */
    private static function file(): File
    {
        return File::image()
            ->types(['jpg', 'jpeg', 'png', 'webp'])
            ->max(self::MAX_KILOBYTES);
    }
}
