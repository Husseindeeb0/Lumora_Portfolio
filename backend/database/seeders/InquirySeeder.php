<?php

namespace Database\Seeders;

use App\Features\Inquiries\Models\Inquiry;
use Illuminate\Database\Seeder;

class InquirySeeder extends Seeder
{
    /**
     * Sample contact messages for local development (invented names, .test emails, no service yet).
     * Not called by DatabaseSeeder, so production never gets them: run it with
     * php artisan db:seed --class=InquirySeeder
     * The table is filled only while it is empty, so it never mixes with real messages.
     */
    public function run(): void
    {
        if (Inquiry::query()->exists()) {
            return;
        }

        $inquiries = [
            ['Maya Haddad', '+961', '70 111 201', 'Hello, do you have availability for a full body massage this Saturday afternoon?', false],
            ['Lina Saad', '+961', '71 111 202', 'I would like to book a facial for next week. What are your prices?', false],
            ['Rania Khoury', '+961', '76 111 203', 'Can you do hair and makeup for a bridal party of five people?', false],
            ['Nour Fares', '+971', '50 111 204', 'Are your products from the Lumora Collection available for delivery?', false],
            ['Sara Mansour', '+961', '3 111 205', 'Do you offer gift cards? I want one for my sister.', false],
            ['Hala Nassar', '+961', '70 111 206', 'What time do you close on Saturdays?', true],
            ['Dana Aoun', '+33', '6 11 12 07 00', 'I am visiting Beirut next month and would like to book a spa day.', true],
            ['Yara Chahine', '+961', '71 111 208', 'Is it possible to book a manicure and pedicure at the same time?', true],
            ['Joelle Hayek', '+961', '76 111 209', 'Do you have a package for couples?', true],
            ['Rita Abboud', '+961', '3 111 210', 'I booked for tomorrow but need to move it to Friday. Is that possible?', false],
            ['Karim Daher', '+961', '70 111 211', 'Do you offer massages for men as well?', true],
            ['Tala Rizk', '+1', '555 111 212', 'Which hair treatment do you recommend for dry hair?', false],
            ['Mira Salem', '+961', '71 111 213', 'Can I pay by card at the spa?', true],
            ['Celine Azar', '+961', '76 111 214', 'Do you have parking near the spa?', true],
            ['Ghada Merhi', '+961', '3 111 215', 'I would like to know more about your eyelash extensions.', false],
        ];

        // One message per day going back, so "newest first" and the pagination show a real order.
        foreach ($inquiries as $daysAgo => [$name, $countryCode, $phone, $message, $isRead]) {
            $inquiry = new Inquiry([
                'name' => $name,
                'email' => strtolower(str_replace(' ', '.', $name)).'@example.test',
                'country_code' => $countryCode,
                'phone' => $phone,
                'message' => $message,
                'is_read' => $isRead,
            ]);
            $inquiry->created_at = now()->subDays($daysAgo);
            $inquiry->updated_at = $inquiry->created_at;
            $inquiry->save();
        }
    }
}
