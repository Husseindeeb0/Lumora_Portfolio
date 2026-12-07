<?php

namespace App\Features\BusinessInfo\Models;

use App\Features\BusinessInfo\Enums\ContactDetailType;
use Illuminate\Database\Eloquent\Model;

class ContactDetail extends Model
{
    protected $table = 'contact_details';

    protected $primaryKey = 'contact_detail_id';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'type',
        'value',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => ContactDetailType::class,
            'sort_order' => 'integer',
        ];
    }
}
