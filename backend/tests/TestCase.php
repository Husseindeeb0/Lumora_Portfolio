<?php

namespace Tests;

use App\Integrations\Images\Storage\IImageStorage;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Tests\Fakes\FakeImageStorage;

abstract class TestCase extends BaseTestCase
{
    /**
     * Replaces ImageKit in every test.
     */
    protected FakeImageStorage $imageStorage;

    protected function setUp(): void
    {
        parent::setUp();

        $this->imageStorage = new FakeImageStorage;
        $this->app->instance(IImageStorage::class, $this->imageStorage);

        // A test that forgets to fake an HTTP call fails instead of calling the real service.
        Http::preventStrayRequests();
    }

    /**
     * A real PNG of the given size (made with PHP's GD extension). 1600 px wide passes every image profile.
     */
    protected function fakeImage(int $width = 1600, int $height = 900, string $name = 'photo.png'): UploadedFile
    {
        return UploadedFile::fake()->image($name, $width, $height);
    }
}
