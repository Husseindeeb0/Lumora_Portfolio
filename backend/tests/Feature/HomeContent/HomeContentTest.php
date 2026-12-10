<?php

namespace Tests\Feature\HomeContent;

use App\Features\Admins\Models\Admin;
use App\Features\HomeContent\Models\HomeContent;
use Database\Seeders\HomeContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Fakes\FakeImageStorage;
use Tests\TestCase;

class HomeContentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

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
        $old = $this->imageStorage->existing('about');
        HomeContent::query()->update(['about_image_path' => $old->path, 'about_image_file_id' => $old->fileId]);
        $before = HomeContent::first();

        $response = $this->patchWithFiles(['about_text' => 'New about', 'about_image' => $this->fakeImage()])
            ->assertOk()
            ->assertJsonPath('data.about_text', 'New about')
            ->assertJsonPath('data.mission', $before->mission);

        $content = HomeContent::first();
        $this->imageStorage->assertExists($content->about_image_file_id);
        $this->imageStorage->assertMissing($old->fileId);
        $this->assertStringStartsWith('/lumora-images/about/', $content->about_image_path);
        $response->assertJsonPath('data.about_image_url', FakeImageStorage::URL.$content->about_image_path);
    }

    public function test_only_the_extra_services_background_can_be_sent(): void
    {
        $before = HomeContent::first();

        $this->patchWithFiles(['extra_services_background' => $this->fakeImage()])
            ->assertOk()
            ->assertJsonPath('data.about_text', $before->about_text);

        $content = HomeContent::first();
        $this->imageStorage->assertExists($content->extra_services_background_file_id);
        $this->assertStringStartsWith('/lumora-images/extra-services/', $content->extra_services_background_path);
        $this->assertNull($content->about_image_path);
    }

    public function test_both_images_at_once(): void
    {
        $this->patchWithFiles(['about_image' => $this->fakeImage(), 'extra_services_background' => $this->fakeImage()])
            ->assertOk();

        $content = HomeContent::first();
        $this->assertSame(2, $this->imageStorage->count());
        $this->imageStorage->assertExists($content->about_image_file_id);
        $this->imageStorage->assertExists($content->extra_services_background_file_id);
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
            'over 1 MB' => [fn (TestCase $test) => $test->fakeImage()->size(2000)],
            'narrower than the minimum' => [fn (TestCase $test) => $test->fakeImage(500, 400)],
            'too large to resize' => [fn (TestCase $test) => $test->fakeImage(6001, 10)],
        ];
    }

    #[DataProvider('badImages')]
    public function test_images_are_checked_by_content_type_size_and_dimensions(callable $makeFile): void
    {
        $this->patchWithFiles(['about_image' => $makeFile($this)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['about_image']);

        $this->assertSame(0, $this->imageStorage->count());
    }

    public function test_the_extra_services_background_must_be_full_width(): void
    {
        $this->patchWithFiles(['extra_services_background' => $this->fakeImage(1200, 800)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['extra_services_background' => 'at least 1600 pixels wide']);
    }
}
