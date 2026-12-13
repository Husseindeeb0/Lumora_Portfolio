<?php

namespace Database\Seeders;

use App\Features\Testimonials\Enums\TestimonialStatus;
use App\Features\Testimonials\Models\Testimonial;
use Illuminate\Database\Seeder;

class TestimonialSeeder extends Seeder
{
    /**
     * Sample testimonials for local development (invented names, no photos).
     * Not called by DatabaseSeeder, so production never gets them: run it with
     * php artisan db:seed --class=TestimonialSeeder
     * A testimonial with the same name and message is left unchanged.
     */
    public function run(): void
    {
        $testimonials = [
            ['Maya Haddad', 'Regular client', 'The massage was exactly what I needed after a long week. Calm place and very kind staff.', 5, TestimonialStatus::Pending],
            ['Lina Saad', 'First visit', 'Lovely atmosphere and a great facial. I will definitely come back.', 5, TestimonialStatus::Pending],
            ['Rania Khoury', 'Bride', 'They took care of my hair and nails for my wedding day. Everything was perfect.', 5, TestimonialStatus::Pending],
            ['Nour Fares', 'Regular client', 'Good service, but I had to wait about fifteen minutes past my booking time.', 3, TestimonialStatus::Pending],
            ['Sara Mansour', 'Client', 'The pedicure was relaxing and the products smelled amazing.', 4, TestimonialStatus::Approved],
            ['Hala Nassar', 'Regular client', 'My favourite place to unwind. The team always remembers what I like.', 5, TestimonialStatus::Approved],
            ['Dana Aoun', 'Client', 'Professional and clean. The hot stone massage is a must.', 5, TestimonialStatus::Approved],
            ['Yara Chahine', 'Gift card visitor', 'I received a gift card and loved every minute of the spa day.', 4, TestimonialStatus::Approved],
            ['Joelle Hayek', 'Client', 'Nice staff and a beautiful place, the hair colour came out just as I wanted.', 4, TestimonialStatus::Approved],
            ['Rita Abboud', 'First visit', 'The treatment was fine but a bit expensive for what it was.', 2, TestimonialStatus::Rejected],
            ['Karim Daher', 'Client', 'Great massage, very relaxing music and friendly reception.', 4, TestimonialStatus::Rejected],
            ['Tala Rizk', 'Regular client', 'I come every month for my nails and I am always happy with the result.', 5, TestimonialStatus::Pending],
            ['Mira Salem', 'Client', 'The aromatherapy session helped me sleep so much better that night.', 5, TestimonialStatus::Pending],
            ['Celine Azar', 'First visit', 'Warm welcome, clean rooms and a very skilled therapist.', 5, TestimonialStatus::Approved],
            ['Ghada Merhi', 'Regular client', 'I love the new nail colours they added this season.', 4, TestimonialStatus::Pending],
            ['Layal Tannous', 'Client', 'The eyebrow shaping was precise and quick. Very happy.', 5, TestimonialStatus::Approved],
            ['Zeina Hammoud', 'Mother of the bride', 'They made the whole family look beautiful for the big day.', 5, TestimonialStatus::Approved],
            ['Farah Itani', 'Client', 'The booking was easy, but the room was a little cold.', 3, TestimonialStatus::Pending],
            ['Nadine Sfeir', 'Regular client', 'Best facial in town, my skin feels fresh for days.', 5, TestimonialStatus::Approved],
            ['Ali Kassem', 'Gift card visitor', 'Bought a gift card for my wife and she came back glowing.', 5, TestimonialStatus::Pending],
            ['Reem Jaber', 'Client', 'Staff were friendly, though the music was a bit loud for me.', 3, TestimonialStatus::Rejected],
            ['Carla Boutros', 'First visit', 'I did not expect such a peaceful place in the middle of the city.', 5, TestimonialStatus::Approved],
            ['Hiba Zein', 'Regular client', 'My hair has never looked healthier since I started their treatments.', 5, TestimonialStatus::Pending],
            ['Sandra Najjar', 'Client', 'The foot massage during the pedicure was the best part.', 4, TestimonialStatus::Approved],
            ['Lea Matar', 'Client', 'Lovely products in the Lumora Collection, I bought two to take home.', 4, TestimonialStatus::Pending],
            ['Omar Sabbagh', 'Client', 'Came for a back massage and left completely relaxed.', 5, TestimonialStatus::Approved],
            ['Diala Karam', 'First visit', 'Everything was nice, but parking nearby was hard to find.', 3, TestimonialStatus::Rejected],
            ['Jana Moussa', 'Regular client', 'Consistent quality every single visit. Thank you, Lumora team.', 5, TestimonialStatus::Pending],
            ['Ruba Hijazi', 'Client', 'The manicure lasted more than two weeks without chipping.', 4, TestimonialStatus::Approved],
            ['Tamara Ghanem', 'Client', 'I appreciated the tea and the quiet waiting area.', 4, TestimonialStatus::Pending],
            ['Maher Younes', 'Client', 'Professional staff and very clean tools. Recommended.', 5, TestimonialStatus::Approved],
            ['Sahar Daou', 'Regular client', 'A small corner of calm. I book my visit every two weeks.', 5, TestimonialStatus::Pending],
        ];

        // Spread the dates over the last days so "newest first" and the pagination show a real order.
        foreach ($testimonials as $daysAgo => [$name, $role, $message, $rating, $status]) {
            $testimonial = Testimonial::firstOrNew(['name' => $name, 'message' => $message]);

            if ($testimonial->exists) {
                continue;
            }

            $testimonial->fill(['role' => $role, 'rating' => $rating, 'status' => $status]);
            $testimonial->created_at = now()->subDays($daysAgo);
            $testimonial->updated_at = $testimonial->created_at;
            $testimonial->save();
        }
    }
}
