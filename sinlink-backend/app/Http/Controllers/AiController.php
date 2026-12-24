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

        $apiKey = env('XAI_API_KEY');
        if (!$apiKey) {
            return response()->json([
                'success' => false,
                'message' => 'AI service not configured.',
            ], 503);
        }

        $client = OpenAI::factory()
            ->withApiKey($apiKey)
            ->withBaseUri('https://api.x.ai/v1')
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
                'model' => env('XAI_MODEL', 'grok-3-mini'),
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
