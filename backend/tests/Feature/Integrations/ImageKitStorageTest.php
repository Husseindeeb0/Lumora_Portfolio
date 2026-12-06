<?php

namespace Tests\Feature\Integrations;

use App\Integrations\Images\Storage\ImageKitStorage;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Tests\TestCase;

/**
 * ImageKit's API is faked with Http::fake(), so these tests check the requests we send and how we read
 * the answers, without calling the real ImageKit.
 */
class ImageKitStorageTest extends TestCase
{
    private const UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload';

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.imagekit.private_key' => 'private_test',
            'services.imagekit.url_endpoint' => 'https://ik.imagekit.io/demo/',
        ]);
    }

    public function test_upload_sends_the_file_to_the_feature_folder_with_the_private_key(): void
    {
        Http::fake([self::UPLOAD_URL => Http::response([
            'fileId' => 'abc123',
            'filePath' => '/lumora-images/sliders/image.webp',
        ])]);

        $stored = (new ImageKitStorage)->upload('webp bytes', 'image.webp', 'sliders');

        $this->assertSame('abc123', $stored->fileId);
        $this->assertSame('/lumora-images/sliders/image.webp', $stored->path);

        Http::assertSent(function (Request $request) {
            $fields = collect($request->data())->pluck('contents', 'name');

            return $request->url() === self::UPLOAD_URL
                && $request->hasHeader('Authorization', 'Basic '.base64_encode('private_test:'))
                && $fields['file'] === 'webp bytes'
                && $fields['fileName'] === 'image.webp'
                && $fields['folder'] === '/lumora-images/sliders'
                && $fields['useUniqueFileName'] === 'false';
        });
    }

    public function test_a_failed_upload_gives_a_short_503_and_logs_the_details(): void
    {
        Exceptions::fake();
        Http::fake([self::UPLOAD_URL => Http::response(['message' => 'Invalid key'], 401)]);

        try {
            (new ImageKitStorage)->upload('webp bytes', 'image.webp', 'sliders');
            $this->fail('A 503 should be thrown.');
        } catch (HttpException $exception) {
            $this->assertSame(503, $exception->getStatusCode());
            $this->assertSame('The image could not be uploaded. Please try again.', $exception->getMessage());
        }

        Exceptions::assertReported(RequestException::class);
    }

    public function test_an_upload_that_times_out_also_gives_a_503(): void
    {
        Exceptions::fake();
        Http::fake(fn () => throw new ConnectionException('Operation timed out'));

        try {
            (new ImageKitStorage)->upload('webp bytes', 'image.webp', 'sliders');
            $this->fail('A 503 should be thrown.');
        } catch (HttpException $exception) {
            $this->assertSame(503, $exception->getStatusCode());
        }
    }

    public function test_delete_uses_the_file_id_and_ignores_an_already_deleted_image(): void
    {
        Http::fake(['https://api.imagekit.io/v1/files/*' => Http::response(null, 404)]);

        (new ImageKitStorage)->delete('abc123');

        Http::assertSent(fn (Request $request) => $request->method() === 'DELETE'
            && $request->url() === 'https://api.imagekit.io/v1/files/abc123');
    }

    public function test_a_failed_delete_is_thrown_for_the_caller_to_handle(): void
    {
        Http::fake(['https://api.imagekit.io/v1/files/*' => Http::response(null, 500)]);

        $this->expectException(RequestException::class);

        (new ImageKitStorage)->delete('abc123');
    }

    public function test_url_joins_the_endpoint_and_the_path(): void
    {
        $this->assertSame(
            'https://ik.imagekit.io/demo/lumora-images/sliders/image.webp',
            (new ImageKitStorage)->url('/lumora-images/sliders/image.webp'),
        );
    }
}
