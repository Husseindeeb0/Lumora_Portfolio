<?php

namespace App\Features\Team\Models;

use Illuminate\Database\Eloquent\Model;

class TeamMember extends Model
{
    protected $table = 'team_members';

    protected $primaryKey = 'team_member_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'role',
        'image_path',
        'image_file_id',
    ];
}
