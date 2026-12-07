<?php

namespace App\Features\BusinessInfo\Services;

use App\Features\BusinessInfo\DTOs\ContactDetails\ContactDetailData;
use App\Features\BusinessInfo\Models\ContactDetail;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Emails and locations, in one ordered list.
 */
class ContactDetailService
{
    public function __construct(
        private readonly BusinessInfoService $businessInfo,
    ) {}

    /**
     * @return Collection<int, ContactDetail>
     */
    public function getContactDetails(): Collection
    {
        return ContactDetail::query()->orderBy('sort_order')->get();
    }

    /**
     * The new contact detail is added at the end of the list.
     */
    public function createContactDetail(ContactDetailData $data): ContactDetail
    {
        $contactDetail = ContactDetail::create([
            'type' => $data->type,
            'value' => $data->value,
            'sort_order' => (int) ContactDetail::query()->max('sort_order') + 1,
        ]);

        $this->businessInfo->clearCache();

        return $contactDetail;
    }

    public function updateContactDetail(ContactDetail $contactDetail, ContactDetailData $data): ContactDetail
    {
        $contactDetail->update([
            'type' => $data->type,
            'value' => $data->value,
        ]);

        $this->businessInfo->clearCache();

        return $contactDetail;
    }

    public function deleteContactDetail(ContactDetail $contactDetail): void
    {
        $contactDetail->delete();

        $this->businessInfo->clearCache();
    }

    /**
     * @param  list<int>  $ids  Every contact detail ID, in the new order.
     * @return Collection<int, ContactDetail>
     */
    public function reorderContactDetails(array $ids): Collection
    {
        DB::transaction(function () use ($ids) {
            foreach ($ids as $index => $id) {
                ContactDetail::query()->whereKey($id)->update(['sort_order' => $index + 1]);
            }

            $this->businessInfo->clearCache();
        });

        return $this->getContactDetails();
    }
}
