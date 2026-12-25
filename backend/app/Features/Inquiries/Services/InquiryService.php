<?php

namespace App\Features\Inquiries\Services;

use App\Features\Inquiries\DTOs\CreateInquiryData;
use App\Features\Inquiries\Models\Inquiry;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

/**
 * Messages sent from the public contact form.
 */
class InquiryService
{
    /**
     * Newest first, a page at a time (size in config/pagination.php), optionally filtered.
     *
     * @return LengthAwarePaginator<int, Inquiry>
     */
    public function getInquiries(?bool $isRead, ?string $name): LengthAwarePaginator
    {
        return Inquiry::query()
            ->with('spaService:spa_service_id,name')
            ->when($isRead !== null, fn ($query) => $query->where('is_read', $isRead))
            // Case-insensitive on every database (LIKE on MySQL, ILIKE on PostgreSQL).
            // The value is a bound parameter, so it is safe from SQL injection.
            ->when($name !== null, fn ($query) => $query->whereLike('name', '%'.$name.'%'))
            ->latest('inquiry_id')
            ->paginate(config('pagination.inquiries_per_page'));
    }

    public function getInquiry(Inquiry $inquiry): Inquiry
    {
        return $inquiry->load('spaService:spa_service_id,name');
    }

    /**
     * A new message always starts unread.
     */
    public function createInquiry(CreateInquiryData $data): Inquiry
    {
        return Inquiry::create([
            'name' => $data->name,
            'email' => $data->email,
            'country_code' => $data->countryCode,
            'phone' => $data->phone,
            'spa_service_id' => $data->spaServiceId,
            'message' => $data->message,
            'is_read' => false,
        ]);
    }

    public function updateInquiry(Inquiry $inquiry, bool $isRead): Inquiry
    {
        $inquiry->update(['is_read' => $isRead]);

        return $this->getInquiry($inquiry);
    }

    public function deleteInquiry(Inquiry $inquiry): void
    {
        $inquiry->delete();
    }
}
