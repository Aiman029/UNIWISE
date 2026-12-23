<?php

namespace App\Http\Controllers;

use App\Services\OllamaChatService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ChatbotController extends Controller
{
    public function __construct(private readonly OllamaChatService $chatbot)
    {
    }

    /**
     * Report local Ollama readiness without leaking credentials or stack traces.
     */
    public function status(): JsonResponse
    {
        $status = $this->chatbot->status();

        return response()->json([
            'available' => $status['available'],
            'model' => $status['model'],
            'enabled' => $status['enabled'],
        ]);
    }

    /**
     * Process an ephemeral chat message (no database chat history storage).
     */
    public function message(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'min:2', 'max:500'],
            'history' => ['nullable', 'array', 'max:10'],
            'history.*.role' => ['required_with:history', 'string', 'in:user,assistant'],
            'history.*.content' => ['required_with:history', 'string', 'max:1200'],
        ]);

        $result = $this->chatbot->reply(
            $request->user(),
            trim($validated['message']),
            $validated['history'] ?? []
        );

        return response()->json($result);
    }
}
