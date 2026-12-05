<?php

namespace Tests\Feature\HomeContent;

use App\Features\Admins\Models\Admin;
use App\Features\HomeContent\Models\HomeContent;
use Database\Seeders\HomeContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class HomeContentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        $this->seed(HomeContentSeeder::class);
    }

    private function asAdmin(): self
    {
        return $this->actingAs(Admin::factory()->create(), 'web');
    }

    /**
     * @return array<string, array{string, string}>
     */
    public static function adminRoutes(): array
    {
        return [
            'home content' => ['get', '/api/home-content'],
            'update' => ['patch', '/api/home-content'],
            'sliders' => ['get', '/api/sliders'],
            'add slider' => ['post', '/api/sliders'],
            'work steps' => ['get', '/api/work-steps'],
            'stats' => ['put', '/api/stats'],
            'extra services' => ['post', '/api/extra-services'],
        ];
    }

    #[DataProvider('adminRoutes')]
    public function test_guests_cannot_use_admin_routes(string $method, string $url): void
    {
        $this->json($method, $url)->assertUnauthorized();
    }

    public function test_patch_changes_only_the_fields_sent(): void
    {
        $before = HomeContent::first();

        $this->asAdmin()
            ->patchJson('/api/home-content', ['vision' => 'New vision'])
            ->assertOk()
            ->assertJsonPath('data.vision', 'New vision')
            ->assertJsonPath('data.mission', $before->mission)
            ->assertJsonPath('data.about_text', $before->about_text);
    }

    public function test_patch_validates_what_is_sent(): void
    {
        $this->asAdmin()
            ->patchJson('/api/home-content', ['services_section_title' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['services_section_title']);
    }

    /**
     * How the frontend sends a PATCH with files: POST with _method=PATCH.
     *
     * @param  array<string, mixed>  $data
     */
    private function patchWithFiles(array $data): TestResponse
    {
        return $this->asAdmin()->post('/api/home-content', ['_method' => 'PATCH', ...$data], ['Accept' => 'application/json']);
    }

    public function test_about_text_and_image_are_saved_in_one_request(): void
    {
        Storage::disk('public')->put('home/old.png', 'old');
        HomeContent::query()->update(['about_image' => 'home/old.png']);
        $before = HomeContent::first();

        $response = $this->patchWithFiles(['about_text' => 'New about', 'about_image' => $this->fakeImage()])
            ->assertOk()
            ->assertJsonPath('data.about_text', 'New about')
            ->assertJsonPath('data.mission', $before->mission);

        $path = HomeContent::first()->about_image;
        Storage::disk('public')->assertExists($path);
        Storage::disk('public')->assertMissing('home/old.png');
        $response->assertJsonPath('data.about_image_url', Storage::disk('public')->url($path));
    }

    public function test_only_the_extra_services_background_can_be_sent(): void
    {
        $before = HomeContent::first();

        $this->patchWithFiles(['extra_services_background' => $this->fakeImage()])
            ->assertOk()
            ->assertJsonPath('data.about_text', $before->about_text);

        Storage::disk('public')->assertExists(HomeContent::first()->extra_services_background);
        $this->assertNull(HomeContent::first()->about_image);
    }

    public function test_both_images_at_once(): void
    {
        $this->patchWithFiles(['about_image' => $this->fakeImage(), 'extra_services_background' => $this->fakeImage()])
            ->assertOk();

        $content = HomeContent::first();
        $this->assertCount(2, Storage::disk('public')->allFiles());
        Storage::disk('public')->assertExists([$content->about_image, $content->extra_services_background]);
    }

    /**
     * A real uploaded file. Laravel's fake files report their type from the file name, but real uploads
     * are checked by their content, which is what these tests must prove.
     */
    private static function realUpload(string $name, string $content): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'upload');
        file_put_contents($path, $content);

        return new UploadedFile($path, $name, null, null, true);
    }

    /**
     * @return array<string, array{callable(TestCase): UploadedFile}>
     */
    public static function badImages(): array
    {
        return [
            'text renamed to .png' => [fn () => self::realUpload('fake.png', 'not an image')],
            'php renamed to .jpg' => [fn () => self::realUpload('shell.jpg', '<?php echo "hacked"; ?>')],
            'svg' => [fn () => self::realUpload('logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')],
            'over 5 MB' => [fn (TestCase $test) => $test->fakeImage()->size(6000)],
        ];
    }

    #[DataProvider('badImages')]
    public function test_images_are_checked_by_content_type_and_size(callable $makeFile): void
    {
        $this->patchWithFiles(['about_image' => $makeFile($this)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['about_image']);

        $this->assertSame([], Storage::disk('public')->allFiles());
    }
}
