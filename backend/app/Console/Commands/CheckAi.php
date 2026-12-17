<?php

namespace App\Console\Commands;

use App\Exceptions\AiException;
use App\Services\GeminiService;
use Illuminate\Console\Command;

// php artisan ai:check tells you if the AI key works, before you open the site
class CheckAi extends Command
{
    protected $signature = 'ai:check';

    protected $description = 'Check that the AI key in .env works';

    public function handle(GeminiService $gemini): int
    {
        try {
            $gemini->json('You test a connection.', 'Answer with ok = true.', [
                'type' => 'OBJECT',
                'properties' => ['ok' => ['type' => 'BOOLEAN']],
                'required' => ['ok'],
            ]);
        } catch (AiException $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }

        $this->info('The AI works.');

        return self::SUCCESS;
    }
}
