<?php

namespace App\Features\BusinessInfo\Enums;

/**
 * The social platforms an admin can link. The frontend picks each platform's icon by this value,
 * so only these exact names are accepted.
 */
enum SocialPlatform: string
{
    case Facebook = 'facebook';
    case Instagram = 'instagram';
    case TikTok = 'tiktok';
    case WhatsApp = 'whatsapp';
    case YouTube = 'youtube';
    case X = 'x';
    case LinkedIn = 'linkedin';
    case Snapchat = 'snapchat';

    /**
     * For validation messages: "facebook, instagram, ...".
     */
    public static function list(): string
    {
        return implode(', ', array_column(self::cases(), 'value'));
    }
}
