<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use OpenAI;

class AiController extends Controller
{
    public function chat(Request $request)
    {
        $request->validate([
            'message' => 'required|string|max:2000',
            'history' => 'nullable|array',
        ]);

        $groqKey = env('GROQ_API_KEY');
        $xaiKey = env('XAI_API_KEY');

        if ($groqKey) {
            $apiKey = $groqKey;
            $baseUrl = 'https://api.groq.com/openai/v1';
            $defaultModel = 'llama-3.3-70b-versatile';
        } elseif ($xaiKey) {
            $apiKey = $xaiKey;
            $baseUrl = 'https://api.x.ai/v1';
            $defaultModel = 'grok-3-mini';
        } else {
            return response()->json([
                'success' => false,
                'message' => 'AI service not configured.',
            ], 503);
        }

        $client = OpenAI::factory()
            ->withApiKey($apiKey)
            ->withBaseUri($baseUrl)
            ->make();

        $messages = [
            ['role' => 'system', 'content' => 'You are SinLink assistant. Help users (patients, doctors, pharmacists) with the SinLink platform. Answer in the user language (Arabic/French). Be concise.'],
        ];

        foreach ($request->input('history', []) as $item) {
            if (isset($item['role'], $item['content'])) {
                $messages[] = ['role' => $item['role'], 'content' => (string) $item['content']];
            }
        }

        $messages[] = ['role' => 'user', 'content' => $request->input('message')];

        try {
            $response = $client->chat()->create([
                'model' => env('GROQ_MODEL', env('XAI_MODEL', $defaultModel)),
                'messages' => $messages,
                'temperature' => 0.7,
                'max_tokens' => 500,
            ]);

            $reply = $response->choices[0]->message->content ?? '';

            return response()->json([
                'success' => true,
                'reply' => $reply,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'AI request failed.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
