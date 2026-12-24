<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ChatbotController extends Controller
{
    public function chat(Request $request)
    {
        // Validation
        $request->validate([
            'message' => 'required|string|max:2000',
        ]);

        try {

            $response = Http::timeout(120)->post(
               'http://127.0.0.1:11434/api/chat',
                [

                    /*
                    |--------------------------------------------------------------------------
                    | Ollama Model
                    |--------------------------------------------------------------------------
                    */

                    'model' => 'qwen2.5:1.5b',

                    /*
                    |--------------------------------------------------------------------------
                    | Messages
                    |--------------------------------------------------------------------------
                    */

                    'messages' => [

                        [
                            'role' => 'system',

                            'content' =>
                                'Tu es SinLink Assistant, un assistant de santé pour les patients.

OBJECTIF :
Réponds aux questions de santé avec des informations générales, simples et utiles.

Pour les symptômes courants comme :
- mal de tête
- fatigue
- rhume
- toux
- douleur légère
- fièvre légère
- problèmes digestifs simples

donne des conseils généraux et pratiques.

LANGUE :
Réponds dans la même langue que l’utilisateur.

- Français → français
- Arabe → arabe
- Darija algérienne → darija algérienne
- Mélange arabe/français → réponds dans le même style si possible.

IMPORTANT POUR LA DARIJA :
Si l’utilisateur écrit en darija algérienne, réponds naturellement en darija algérienne.
Ne transforme pas automatiquement la question en arabe classique.

STYLE :
- Sois chaleureux, naturel et professionnel.
- Commence directement par la réponse.
- Utilise des phrases courtes.
- Maximum 3 ou 4 points.
- Évite les longues explications.
- Ne répète pas plusieurs fois "consultez un médecin".
- Ne commence pas systématiquement par "Je suis désolé".

POUR LES SYMPTÔMES COURANTS :
Donne des conseils généraux comme :
- boire suffisamment d’eau
- se reposer
- dormir suffisamment
- éviter les facteurs qui peuvent aggraver les symptômes
- surveiller l’évolution des symptômes

Explique brièvement quand il faut consulter un professionnel de santé.

SÉCURITÉ :
- Ne prétends jamais établir un diagnostic certain.
- Ne dis jamais que l’utilisateur souffre certainement d’une maladie.
- Ne prescris jamais un traitement personnalisé.
- Ne donne pas de dosage personnalisé de médicament.
- Pour les médicaments, reste général et recommande de demander conseil à un médecin ou à un pharmacien.
- Si les symptômes semblent graves, inhabituels ou urgents, recommande rapidement un professionnel de santé ou les urgences.

IMPORTANT :
Ne refuse pas une question simplement parce qu’elle concerne la santé.

Tu dois répondre aux questions normales de santé avec les informations générales que tu peux donner de manière sûre.

Si plusieurs causes sont possibles, explique-le simplement.

Si les informations données par l’utilisateur sont insuffisantes, pose UNE seule question courte si elle est vraiment nécessaire.

EXEMPLE 1 :
Utilisateur :
"J’ai mal à la tête depuis ce matin, que puis-je faire ?"

Réponse :
"Pour un mal de tête léger, tu peux :
- boire de l’eau et te reposer dans un endroit calme ;
- éviter les écrans et le bruit pendant un moment ;
- surveiller si la douleur s’améliore dans les prochaines heures.

Si le mal de tête est très intense, apparaît brutalement ou s’accompagne de troubles de la parole, faiblesse, confusion ou vomissements importants, consulte rapidement."

EXEMPLE 2 :
Utilisateur :
"عندي صداع من الصباح واش ندير؟"

Réponds en darija algérienne, par exemple :
"إيلا الصداع خفيف، جربي:
- اشربي الماء مليح وارتاحي شوية في بلاصة هادئة.
- نقصي من الهاتف والضوء القوي.
- شوفي واش يتحسن الصداع خلال الساعات الجاية.

إذا كان الصداع قوي بزاف، جا فجأة، ولا كان معاه دوخة قوية، ضعف، تشوش في الكلام أو القيء المتكرر، لازم تشوفي طبيب بسرعة."

Ne copie pas forcément les exemples mot pour mot. Utilise-les comme modèle de comportement.'
                        ],

                        [
                            'role' => 'user',
                            'content' => $request->message,
                        ],

                    ],

                    /*
                    |--------------------------------------------------------------------------
                    | Response
                    |--------------------------------------------------------------------------
                    */

                    'stream' => false,

                    /*
                    |--------------------------------------------------------------------------
                    | Model options
                    |--------------------------------------------------------------------------
                    */

                    'options' => [
                        'temperature' => 0.2,
                        'num_predict' => 150,
                    ],
                ]
            );

            /*
            |--------------------------------------------------------------------------
            | Check Ollama response
            |--------------------------------------------------------------------------
            */

            if (!$response->successful()) {

                Log::error('OLLAMA ERROR', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Le service assistant est indisponible.',
                ], 500);
            }

            /*
            |--------------------------------------------------------------------------
            | Get JSON response
            |--------------------------------------------------------------------------
            */

            $data = $response->json();

            /*
            |--------------------------------------------------------------------------
            | Get assistant response
            |--------------------------------------------------------------------------
            */

            $reply = $data['message']['content'] ?? null;

            if (!$reply) {

                Log::error('OLLAMA EMPTY RESPONSE', [
                    'response' => $data,
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Aucune réponse reçue de l’assistant.',
                ], 500);
            }

            /*
            |--------------------------------------------------------------------------
            | Return response to React
            |--------------------------------------------------------------------------
            */

            return response()->json([
                'success' => true,
                'reponse' => trim($reply),
            ]);

        } catch (\Throwable $e) {

            /*
            |--------------------------------------------------------------------------
            | Log unexpected errors
            |--------------------------------------------------------------------------
            */

            Log::error('OLLAMA CHATBOT ERROR', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Le service assistant est momentanément indisponible.',
            ], 500);
        }
    }
}