<?php

namespace App\Features\Team\Resources;

use App\Features\Team\Models\TeamMember;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin TeamMember
 */
class TeamMemberResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'team_member_id' => $this->team_member_id,
            'name' => $this->name,
            'role' => $this->role,
            'image_url' => resolve(ImageService::class)->url($this->image_path),
        ];
    }
}
