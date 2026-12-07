<?php

namespace App\Features\BusinessInfo\Services;

use App\Features\BusinessInfo\DTOs\Phones\PhoneData;
use App\Features\BusinessInfo\Models\Phone;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Phone numbers. Whenever phones exist, exactly one is primary: the first one added becomes primary,
 * marking another one moves it, and deleting the primary passes it to the first remaining phone.
 */
class PhoneService
{
    public function __construct(
        private readonly BusinessInfoService $businessInfo,
    ) {}

    /**
     * @return Collection<int, Phone>
     */
    public function getPhones(): Collection
    {
        return Phone::query()->orderBy('sort_order')->get();
    }

    /**
     * The new phone is added at the end of the list.
     */
    public function createPhone(PhoneData $data): Phone
    {
        return DB::transaction(function () use ($data) {
            $isFirstPhone = ! Phone::query()->exists();

            $phone = Phone::create([
                'number' => $data->number,
                'is_primary' => false,
                'sort_order' => (int) Phone::query()->max('sort_order') + 1,
            ]);

            if ($isFirstPhone || $data->isPrimary) {
                $this->makePrimary($phone);
            }

            $this->businessInfo->clearCache();

            return $phone;
        });
    }

    /**
     * The primary phone cannot simply be unmarked, because one phone must always be primary:
     * the admin marks another phone instead.
     */
    public function updatePhone(Phone $phone, PhoneData $data): Phone
    {
        if ($data->isPrimary === false && $phone->is_primary) {
            abort(409, 'One phone must be primary. Mark another phone as primary instead.');
        }

        return DB::transaction(function () use ($phone, $data) {
            $phone->update(['number' => $data->number]);

            if ($data->isPrimary) {
                $this->makePrimary($phone);
            }

            $this->businessInfo->clearCache();

            return $phone;
        });
    }

    public function deletePhone(Phone $phone): void
    {
        DB::transaction(function () use ($phone) {
            $phone->delete();

            if ($phone->is_primary) {
                $next = Phone::query()->orderBy('sort_order')->first();

                if ($next !== null) {
                    $this->makePrimary($next);
                }
            }

            $this->businessInfo->clearCache();
        });
    }

    /**
     * @param  list<int>  $ids  Every phone ID, in the new order.
     * @return Collection<int, Phone>
     */
    public function reorderPhones(array $ids): Collection
    {
        DB::transaction(function () use ($ids) {
            foreach ($ids as $index => $id) {
                Phone::query()->whereKey($id)->update(['sort_order' => $index + 1]);
            }

            $this->businessInfo->clearCache();
        });

        return $this->getPhones();
    }

    private function makePrimary(Phone $phone): void
    {
        Phone::query()->whereKeyNot($phone->phone_id)->where('is_primary', true)->update(['is_primary' => false]);

        $phone->update(['is_primary' => true]);
    }
}
