<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PharmacieRecommendationController extends Controller
{
    public function recommend(Request $request)
    {
        $request->validate([
            'pharmacies' => 'required|array|min:1',
        ]);

        try {

            $pharmacies = $request->pharmacies;

            $prompt = "
Tu es le système de recommandation de SinLink.

Tu dois classer les pharmacies selon :
1. Le nombre de médicaments disponibles dans l'ordonnance.
2. En cas d'égalité, la distance la plus courte.

Retourne uniquement les IDs des pharmacies dans l'ordre de recommandation.

IMPORTANT :
- Ne crée aucun ID.
- Utilise uniquement les IDs fournis.
- Classe toutes les pharmacies reçues.
- Le premier ID = meilleure recommandation.

Données des pharmacies :

" . json_encode($pharmacies, JSON_UNESCAPED_UNICODE);

            $response = Http::timeout(120)->post(
                'http://localhost:11434/api/chat',
                [
                    'model' => 'qwen2.5:1.5b',

                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => $prompt,
                        ],
                    ],

                    'stream' => false,

                    'options' => [
                        'temperature' => 0.1,
                        'num_predict' => 100,
                    ],
                ]
            );

            if (!$response->successful()) {

                Log::error('OLLAMA RECOMMENDATION ERROR', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Le service de recommandation est indisponible.',
                ], 500);
            }

            $data = $response->json();

            $reply = $data['message']['content'] ?? null;

            if (!$reply) {

                return response()->json([
                    'success' => false,
                    'message' => 'Aucune recommandation reçue.',
                ], 500);
            }

            return response()->json([
                'success' => true,
                'recommendation' => trim($reply),
            ]);

        } catch (\Throwable $e) {

            Log::error('OLLAMA RECOMMENDATION ERROR', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur du service de recommandation.',
            ], 500);
        }
    }
}