<?php

namespace App\Services;

use App\Exceptions\AiException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

// The only class that talks to the Gemini API
class GeminiService
{
    private const URL = 'https://generativelanguage.googleapis.com/v1beta/models/';

    // Answer as plain text. $history = [['role' => 'user' or 'model', 'text' => '...'], ...]
    public function text(string $instructions, string $message, array $history = []): string
    {
        $contents = array_map(
            fn (array $item): array => ['role' => $item['role'], 'parts' => [['text' => $item['text']]]],
            [...$history, ['role' => 'user', 'text' => $message]],
        );

        return $this->send($instructions, $contents);
    }

    // Answer as an array that follows the given schema
    public function json(string $instructions, string $message, array $schema): array
    {
        $contents = [['role' => 'user', 'parts' => [['text' => $message]]]];

        $answer = $this->send($instructions, $contents, [
            'responseMimeType' => 'application/json',
            'responseSchema' => $schema,
        ]);

        $data = json_decode($answer, true);

        if (! is_array($data)) {
            throw new AiException('The AI answer could not be read. Try again.');
        }

        return $data;
    }

    private function send(string $instructions, array $contents, array $config = []): string
    {
        $key = config('ai.key');

        if (! $key) {
            throw new AiException('AI is not connected yet. Add GEMINI_API_KEY to the backend .env file.');
        }

        $body = [
            'systemInstruction' => ['parts' => [['text' => $instructions]]],
            'contents' => $contents,
            'generationConfig' => (object) $config,
        ];

        // A busy model is normal on the free plan, so we try the next one
        foreach (config('ai.models') as $model) {
            $answer = $this->ask(trim($model), $key, $body);

            if ($answer !== null) {
                return $answer;
            }
        }

        throw new AiException('The AI is busy right now. Wait a minute and try again.');
    }

    // Returns the answer of one model, or null if this model is not available now
    private function ask(string $model, string $key, array $body): ?string
    {
        set_time_limit(120);

        try {
            $response = Http::withHeaders(['x-goog-api-key' => $key])
                ->connectTimeout(10)
                ->timeout(25)
                ->post(self::URL.$model.':generateContent', $body);
        } catch (Throwable $e) {
            Log::warning('Gemini connection error', ['model' => $model, 'error' => $e->getMessage()]);

            // Common on Windows: PHP does not know where the SSL certificates file is
            if (str_contains($e->getMessage(), 'cURL error 60')) {
                throw new AiException('PHP has no SSL certificates file. Set curl.cainfo in php.ini.');
            }

            return null;
        }

        // The answer can come in more than one part
        $parts = $response->json('candidates.0.content.parts') ?? [];
        $text = collect($parts)->reject(fn ($part) => $part['thought'] ?? false)->pluck('text')->implode('');

        if ($response->successful() && $text !== '') {
            return $text;
        }

        $error = (string) $response->json('error.message');
        Log::warning('Gemini error', ['model' => $model, 'status' => $response->status(), 'error' => $error]);

        // Another model will not help if the key itself is wrong
        if (in_array($response->status(), [401, 403]) || str_contains($error, 'API key')) {
            throw new AiException('Google did not accept the AI key. Check GEMINI_API_KEY in the backend .env file.');
        }

        return null;
    }
}
