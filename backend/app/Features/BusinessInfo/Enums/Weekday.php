<?php

namespace App\Features\BusinessInfo\Enums;

/**
 * Days of the week as stored in working_hours.day (ISO numbering: 1 = Monday ... 7 = Sunday).
 */
enum Weekday: int
{
    case Monday = 1;
    case Tuesday = 2;
    case Wednesday = 3;
    case Thursday = 4;
    case Friday = 5;
    case Saturday = 6;
    case Sunday = 7;
}
