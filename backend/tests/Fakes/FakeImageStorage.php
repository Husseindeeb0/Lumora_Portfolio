<?php

namespace Tests\Fakes;

use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Storage\IImageStorage;
use Illuminate\Support\Str;
use PHPUnit\Framework\Assert;

/**
 * Test only: replaces ImageKit in every test (see Tests\TestCase), keeping "uploaded" images in memory,
 * so tests never upload to the real ImageKit account.
 */
class FakeImageStorage implements IImageStorage
{
    public const URL = 'https://images.test';

    /**
     * @var array<string, array{path: string, contents: string}> File ID => image.
     */
    private array $images = [];

    public function upload(string $contents, string $fileName, string $folder): StoredImage
    {
        $stored = new StoredImage(
            path: "/lumora-images/{$folder}/{$fileName}",
            fileId: 'file-'.Str::random(12),
        );

        $this->images[$stored->fileId] = ['path' => $stored->path, 'contents' => $contents];

        return $stored;
    }

    public function delete(string $fileId): void
    {
        unset($this->images[$fileId]);
    }

    public function url(string $path): string
    {
        return self::URL.$path;
    }

    /**
     * An image that already exists before the test runs.
     */
    public function existing(string $folder): StoredImage
    {
        return $this->upload('existing image', Str::ulid().'.webp', $folder);
    }

    /**
     * The bytes that were uploaded, to check the conversion.
     */
    public function contents(string $fileId): string
    {
        $this->assertExists($fileId);

        return $this->images[$fileId]['contents'];
    }

    public function count(): int
    {
        return count($this->images);
    }

    public function assertExists(?string $fileId): void
    {
        Assert::assertArrayHasKey((string) $fileId, $this->images, "Image {$fileId} was not found.");
    }

    public function assertMissing(?string $fileId): void
    {
        Assert::assertArrayNotHasKey((string) $fileId, $this->images, "Image {$fileId} should have been deleted.");
    }
}
