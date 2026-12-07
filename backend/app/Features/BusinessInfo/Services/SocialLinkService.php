<?php

namespace App\Features\BusinessInfo\Services;

use App\Features\BusinessInfo\DTOs\SocialLinks\SocialLinkData;
use App\Features\BusinessInfo\Models\SocialLink;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Links to the business's social media pages, one per platform.
 */
class SocialLinkService
{
    public function __construct(
        private readonly BusinessInfoService $businessInfo,
    ) {}

    /**
     * @return Collection<int, SocialLink>
     */
    public function getSocialLinks(): Collection
    {
        return SocialLink::query()->orderBy('sort_order')->get();
    }

    /**
     * The new link is added at the end of the list.
     */
    public function createSocialLink(SocialLinkData $data): SocialLink
    {
        $socialLink = SocialLink::create([
            'platform' => $data->platform,
            'url' => $data->url,
            'sort_order' => (int) SocialLink::query()->max('sort_order') + 1,
        ]);

        $this->businessInfo->clearCache();

        return $socialLink;
    }

    public function updateSocialLink(SocialLink $socialLink, SocialLinkData $data): SocialLink
    {
        $socialLink->update([
            'platform' => $data->platform,
            'url' => $data->url,
        ]);

        $this->businessInfo->clearCache();

        return $socialLink;
    }

    public function deleteSocialLink(SocialLink $socialLink): void
    {
        $socialLink->delete();

        $this->businessInfo->clearCache();
    }

    /**
     * @param  list<int>  $ids  Every social link ID, in the new order.
     * @return Collection<int, SocialLink>
     */
    public function reorderSocialLinks(array $ids): Collection
    {
        DB::transaction(function () use ($ids) {
            foreach ($ids as $index => $id) {
                SocialLink::query()->whereKey($id)->update(['sort_order' => $index + 1]);
            }

            $this->businessInfo->clearCache();
        });

        return $this->getSocialLinks();
    }
}
