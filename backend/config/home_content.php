<?php

/*
|--------------------------------------------------------------------------
| Home Content Limits
|--------------------------------------------------------------------------
|
| max_sliders_per_type: how many desktop sliders, and separately how many
| mobile sliders, may exist at the same time.
|
*/

return [

    'max_sliders_per_type' => (int) env('HOME_MAX_SLIDERS_PER_TYPE', 10),

];
