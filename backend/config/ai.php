<?php

return [

    // Free key from https://aistudio.google.com/apikey. It stays in .env, never in GitHub.
    'key' => env('GEMINI_API_KEY'),

    // Tried in this order: if one is busy, the next one answers
    'models' => explode(',', env('GEMINI_MODELS', 'gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.6-flash')),

];
