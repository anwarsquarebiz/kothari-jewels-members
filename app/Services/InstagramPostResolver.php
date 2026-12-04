<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class InstagramPostResolver
{
    private const USER_AGENT = 'Mozilla/5.0';

    /**
     * Extract shortcode from an Instagram post, reel, or TV URL.
     */
    public function extractShortcode(?string $url): ?string
    {
        if (! $url) {
            return null;
        }

        if (preg_match('#instagram\.com/(?:[^/]+/)?(?:p|reel|tv)/([A-Za-z0-9_-]+)#i', $url, $matches)) {
            return $matches[1];
        }

        return null;
    }

    /**
     * Fetch the post image (saved locally under public/media/uploads/instagram-glimpses)
     * and optional caption summary from an Instagram post/reel URL.
     *
     * @return array{image_url: string, caption: ?string}|null
     */
    public function resolveAndDownload(?string $instagramUrl): ?array
    {
        $shortcode = $this->extractShortcode($instagramUrl);
        if (! $shortcode) {
            return null;
        }

        $embedUrl = "https://www.instagram.com/p/{$shortcode}/embed/captioned/";

        $response = $this->fetchUrl($embedUrl, [
            'User-Agent' => self::USER_AGENT,
        ]);

        if (! $response || ! $response->successful()) {
            return null;
        }

        $html = $response->body();

        $remoteImageUrl = $this->extractImageUrlFromHtml($html);
        if (! $remoteImageUrl) {
            return null;
        }

        $localPath = $this->downloadImage($remoteImageUrl);
        if (! $localPath) {
            return null;
        }

        return [
            'image_url' => $localPath,
            'caption' => $this->extractCaptionFromHtml($html),
        ];
    }

    private function extractImageUrlFromHtml(string $html): ?string
    {
        $patterns = [
            '/<img[^>]*class="[^"]*EmbeddedMediaImage[^"]*"[^>]*src="([^"]+)"/i',
            '/<img[^>]*src="([^"]+)"[^>]*class="[^"]*EmbeddedMediaImage[^"]*"/i',
            '/<img[^>]*class="[^"]*VideoThumbnail[^"]*"[^>]*src="([^"]+)"/i',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $html, $matches)) {
                return html_entity_decode($matches[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
            }
        }

        return null;
    }

    private function extractCaptionFromHtml(string $html): ?string
    {
        if (! preg_match('/<div[^>]*class="[^"]*Caption[^"]*"[^>]*>(.*?)<\/div>/is', $html, $matches)) {
            return null;
        }

        $raw = $matches[1];
        // Remove username link and comments link from the embed caption block
        $raw = preg_replace('/<a[^>]*class="[^"]*CaptionUsername[^"]*"[^>]*>.*?<\/a>/is', '', $raw) ?? $raw;
        $raw = preg_replace('/<a[^>]*class="[^"]*CaptionComments[^"]*"[^>]*>.*?<\/a>/is', '', $raw) ?? $raw;

        $text = html_entity_decode(strip_tags($raw), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim(preg_replace('/\s+/', ' ', $text) ?? '');
        $text = preg_replace('/^kothari1937official\s*/i', '', $text) ?? $text;
        $text = preg_replace('/\s*View all comments\s*$/i', '', $text) ?? $text;
        $text = trim($text);

        if ($text === '') {
            return null;
        }

        return Str::limit($text, 120);
    }

    private function downloadImage(string $remoteImageUrl): ?string
    {
        $imgResponse = $this->fetchUrl($remoteImageUrl, [
            'User-Agent' => self::USER_AGENT,
        ]);

        if (! $imgResponse || ! $imgResponse->successful()) {
            return null;
        }

        $bytes = $imgResponse->body();
        if (strlen($bytes) < 512) {
            return null;
        }

        $contentType = strtolower((string) $imgResponse->header('Content-Type'));
        $ext = match (true) {
            str_contains($contentType, 'webp') => 'webp',
            str_contains($contentType, 'png') => 'png',
            default => 'jpg',
        };

        $directory = 'media/uploads/instagram-glimpses';
        $absoluteDir = public_path($directory);

        if (! is_dir($absoluteDir)) {
            mkdir($absoluteDir, 0755, true);
        }

        $filename = Str::uuid()->toString() . '.' . $ext;
        file_put_contents($absoluteDir . DIRECTORY_SEPARATOR . $filename, $bytes);

        return '/' . $directory . '/' . $filename;
    }

    /**
     * Perform an HTTP GET, falling back cleanly on local Windows setups missing a php.ini CA bundle.
     *
     * @param array<string, string> $headers
     */
    private function fetchUrl(string $url, array $headers): ?Response
    {
        try {
            return Http::withHeaders($headers)->timeout(15)->get($url);
        } catch (ConnectionException $e) {
            if (app()->environment('local') && str_contains($e->getMessage(), 'cURL error 60')) {
                return Http::withoutVerifying()->withHeaders($headers)->timeout(15)->get($url);
            }

            return null;
        }
    }
}
