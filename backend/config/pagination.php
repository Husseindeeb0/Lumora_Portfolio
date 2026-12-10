<?php

/*
|--------------------------------------------------------------------------
| Pagination
|--------------------------------------------------------------------------
|
| Page sizes of every paginated list, in one place (values from .env).
| The client asks for a page with ?page=N; the response's "meta" has
| current_page, last_page, per_page and total.
|
*/

return [

    'inquiries_per_page' => (int) env('PAGINATION_INQUIRIES_PER_PAGE', 10),

    'testimonials_per_page' => (int) env('PAGINATION_TESTIMONIALS_PER_PAGE', 10),

];
