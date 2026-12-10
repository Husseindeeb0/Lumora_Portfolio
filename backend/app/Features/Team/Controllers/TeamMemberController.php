<?php

namespace App\Features\Team\Controllers;

use App\Features\Team\DTOs\CreateTeamMemberData;
use App\Features\Team\DTOs\UpdateTeamMemberData;
use App\Features\Team\Models\TeamMember;
use App\Features\Team\Requests\StoreTeamMemberRequest;
use App\Features\Team\Requests\UpdateTeamMemberRequest;
use App\Features\Team\Resources\TeamMemberResource;
use App\Features\Team\Services\TeamMemberService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Public: the whole team (no pagination). Admin: add, edit, delete.
 */
class TeamMemberController
{
    public function __construct(
        private readonly TeamMemberService $teamMemberService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return TeamMemberResource::collection($this->teamMemberService->getTeamMembers());
    }

    public function store(StoreTeamMemberRequest $request): JsonResponse
    {
        $teamMember = $this->teamMemberService->createTeamMember(CreateTeamMemberData::fromRequest($request));

        return (new TeamMemberResource($teamMember))->response()->setStatusCode(201);
    }

    /**
     * PATCH. With an image it is sent as POST with _method=PATCH.
     */
    public function update(UpdateTeamMemberRequest $request, TeamMember $teamMember): TeamMemberResource
    {
        return new TeamMemberResource($this->teamMemberService->updateTeamMember($teamMember, UpdateTeamMemberData::fromRequest($request)));
    }

    public function destroy(TeamMember $teamMember): Response
    {
        $this->teamMemberService->deleteTeamMember($teamMember);

        return response()->noContent();
    }
}
