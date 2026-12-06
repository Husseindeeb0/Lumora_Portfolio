<?php

namespace App\Integrations\Images\Storage;

use App\Integrations\Images\DTOs\StoredImage;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpKernel\Exception\HttpException;

/**
 * Stores images on ImageKit, through its REST API with Laravel's built-in HTTP client.
 * The private key authenticates every call, so it is used only here, on the server.
 */
class ImageKitStorage implements IImageStorage
{
    private const UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload';

    private const FILES_URL = 'https://api.imagekit.io/v1/files';

    /**
     * Every image of the project is inside this folder, one subfolder per feature.
     */
    private const ROOT_FOLDER = 'lumora-images';

    /**
     * @throws HttpException 503 when ImageKit fails or does not answer in time.
     */
    public function upload(string $contents, string $fileName, string $folder): StoredImage
    {
        try {
            $response = $this->client()
                ->attach('file', $contents, $fileName)
                ->post(self::UPLOAD_URL, [
                    'fileName' => $fileName,
                    'folder' => '/'.self::ROOT_FOLDER.'/'.$folder,
                    // Our file names are already unique, so ImageKit must not add a suffix.
                    'useUniqueFileName' => 'false',
                ])
                ->throw();
        } catch (ConnectionException|RequestException $exception) {
            // Logged with its details; the admin gets a short message only.
            report($exception);

            abort(503, 'The image could not be uploaded. Please try again.');
        }

        return new StoredImage(
            path: $response->json('filePath'),
            fileId: $response->json('fileId'),
        );
    }

    /**
     * @throws ConnectionException|RequestException When ImageKit fails; the caller decides what to do.
     */
    public function delete(string $fileId): void
    {
        $response = $this->client()->delete(self::FILES_URL.'/'.rawurlencode($fileId));

        if ($response->notFound()) {
            return;
        }

        $response->throw();
    }

    public function url(string $path): string
    {
        return rtrim(config('services.imagekit.url_endpoint'), '/').'/'.ltrim($path, '/');
    }

    /**
     * ImageKit uses HTTP Basic auth: the private key as user name and an empty password.
     * Without a timeout a hanging ImageKit would keep the request waiting with no answer.
     */
    private function client(): PendingRequest
    {
        return Http::withBasicAuth(config('services.imagekit.private_key'), '')
            ->acceptJson()
            ->connectTimeout(config('services.imagekit.connect_timeout_seconds'))
            ->timeout(config('services.imagekit.timeout_seconds'));
    }
}
