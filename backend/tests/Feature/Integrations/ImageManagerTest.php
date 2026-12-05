<?php

namespace Tests\Feature\Integrations;

use App\Integrations\Images\ImageManager;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Tests\TestCase;

class ImageManagerTest extends TestCase
{
    private ImageManager $images;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        $this->images = resolve(ImageManager::class);
    }

    public function test_replace_uploads_the_new_image_and_deletes_the_old_one(): void
    {
        Storage::disk('public')->put('home/old.png', 'old');

        $saved = null;
        $path = $this->images->replace($this->fakeImage(), 'home', 'home/old.png', function (string $path) use (&$saved) {
            $saved = $path;
        });

        $this->assertSame($path, $saved);
        Storage::disk('public')->assertExists($path);
        Storage::disk('public')->assertMissing('home/old.png');
    }

    public function test_when_saving_fails_the_new_image_is_removed_and_the_old_one_kept(): void
    {
        Storage::disk('public')->put('home/old.png', 'old');

        try {
            $this->images->replace($this->fakeImage(), 'home', 'home/old.png', function () {
                throw new RuntimeException('database down');
            });
            $this->fail('The exception should be thrown again.');
        } catch (RuntimeException) {
            //
        }

        $this->assertSame(['home/old.png'], Storage::disk('public')->allFiles());
    }

    public function test_an_image_is_not_deleted_when_the_transaction_rolls_back(): void
    {
        Storage::disk('public')->put('sliders/kept.png', 'image');

        DB::beginTransaction();
        $this->images->delete('sliders/kept.png');
        DB::rollBack();

        Storage::disk('public')->assertExists('sliders/kept.png');
    }
}
