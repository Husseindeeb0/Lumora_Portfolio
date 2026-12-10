<?php

/*
|--------------------------------------------------------------------------
| Image Limits
|--------------------------------------------------------------------------
|
| Every uploaded image is checked against these numbers, then converted to
| WebP and, when wider than its profile's max_width, scaled down to it
| (keeping its shape). Images are never enlarged: one narrower than its
| profile's min_width is rejected.
|
| max_file_size_kb: largest file accepted (1024 = 1 MB).
| max_upload_width / max_upload_height: anything bigger is rejected
| without being opened, because resizing it would need too much memory.
|
| Profiles:
| - full_width: desktop sliders, page banners, the extra services background.
| - standard: everything else, including all mobile images.
|
*/

return [

    'max_file_size_kb' => (int) env('IMAGE_MAX_FILE_SIZE_KB', 1024),

    'max_upload_width' => (int) env('IMAGE_MAX_UPLOAD_WIDTH', 6000),

    'max_upload_height' => (int) env('IMAGE_MAX_UPLOAD_HEIGHT', 6000),

    // 0-100. 80 keeps photos looking the same at a much smaller file size.
    'webp_quality' => (int) env('IMAGE_WEBP_QUALITY', 80),

    /*
    | The background job that deletes images from ImageKit (DeleteImageJob).
    | tries: attempts before it moves to the failed_jobs table.
    | backoff_seconds: wait before each retry (10 s, 1 min, 5 min, 15 min).
    */
    'delete_job' => [
        'tries' => (int) env('IMAGE_DELETE_TRIES', 5),
        'backoff_seconds' => array_map('intval', explode(',', (string) env('IMAGE_DELETE_BACKOFF_SECONDS', '10,60,300,900'))),
    ],

    'profiles' => [
        'full_width' => [
            'min_width' => (int) env('IMAGE_FULL_WIDTH_MIN_WIDTH', 1600),
            'max_width' => (int) env('IMAGE_FULL_WIDTH_MAX_WIDTH', 2560),
        ],
        'standard' => [
            'min_width' => (int) env('IMAGE_STANDARD_MIN_WIDTH', 600),
            'max_width' => (int) env('IMAGE_STANDARD_MAX_WIDTH', 1280),
        ],
    ],

];
