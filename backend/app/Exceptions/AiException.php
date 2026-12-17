<?php

namespace App\Exceptions;

use Exception;

// Thrown when the AI service is missing or not answering
class AiException extends Exception
{
    public function render()
    {
        return response()->json(['message' => $this->getMessage()], 503);
    }

    // true = already handled, do not write it in the log
    public function report(): bool
    {
        return true;
    }
}
