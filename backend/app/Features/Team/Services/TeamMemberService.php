<?php

namespace App\Features\Team\Services;

use App\Features\Team\DTOs\CreateTeamMemberData;
use App\Features\Team\DTOs\UpdateTeamMemberData;
use App\Features\Team\Models\TeamMember;
use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Team members with a photo. Shown in the order they were added; no manual ordering.
 */
class TeamMemberService
{
    private const IMAGE_FOLDER = 'team';

    public function __construct(
        private readonly ImageService $images,
    ) {}

    /**
     * @return Collection<int, TeamMember>
     */
    public function getTeamMembers(): Collection
    {
        return TeamMember::query()->orderBy('team_member_id')->get();
    }

    public function createTeamMember(CreateTeamMemberData $data): TeamMember
    {
        $teamMember = new TeamMember(['name' => $data->name, 'role' => $data->role]);

        $this->images->replace($data->image, ImageProfile::Standard, self::IMAGE_FOLDER, null, function (StoredImage $stored) use ($teamMember) {
            $teamMember->image_path = $stored->path;
            $teamMember->image_file_id = $stored->fileId;
            $teamMember->save();
        });

        return $teamMember;
    }

    /**
     * Only what was sent changes: name, role, photo, or any of them, saved together.
     */
    public function updateTeamMember(TeamMember $teamMember, UpdateTeamMemberData $data): TeamMember
    {
        $teamMember->fill($data->fields);
        $image = $data->images['image'] ?? null;

        if ($image === null) {
            $teamMember->save();

            return $teamMember;
        }

        $this->images->replace($image, ImageProfile::Standard, self::IMAGE_FOLDER, $teamMember->image_file_id, function (StoredImage $stored) use ($teamMember) {
            $teamMember->image_path = $stored->path;
            $teamMember->image_file_id = $stored->fileId;
            $teamMember->save();
        });

        return $teamMember;
    }

    public function deleteTeamMember(TeamMember $teamMember): void
    {
        DB::transaction(function () use ($teamMember) {
            $teamMember->delete();
            $this->images->delete($teamMember->image_file_id);
        });
    }
}
