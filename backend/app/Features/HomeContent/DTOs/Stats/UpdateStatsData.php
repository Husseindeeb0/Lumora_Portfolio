<?php

namespace App\Features\HomeContent\DTOs\Stats;

use App\Features\HomeContent\Enums\StatKey;
use App\Features\HomeContent\Requests\Stats\UpdateStatsRequest;

final readonly class UpdateStatsData
{
    /**
     * @param  array<string, int>  $values  One value per StatKey, keyed by the key's string value.
     */
    public function __construct(
        public array $values,
    ) {}

    public static function fromRequest(UpdateStatsRequest $request): self
    {
        $values = [];

        foreach (StatKey::cases() as $key) {
            $values[$key->value] = (int) $request->validated($key->value);
        }

        return new self($values);
    }
}
