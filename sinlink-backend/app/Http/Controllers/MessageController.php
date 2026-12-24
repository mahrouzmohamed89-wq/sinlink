<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class MessageController extends Controller
{
    /**
     * جلب رسائل conversation
     */
    public function index(Request $request, $conversationId)
    {
        $user = $request->user();

        $conversation = Conversation::where('id', $conversationId)
            ->whereHas('participants', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->firstOrFail();

        $messages = Message::where('conversation_id', $conversation->id)
            ->where('supprime', false)
            ->orderBy('date_envoi', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'messages' => $messages,
        ]);
    }

    /**
     * إرسال message
     */
    public function store(Request $request, $conversationId)
    {
        $user = $request->user();

        $validated = $request->validate([
            'contenu' => 'required|string',
        ]);

        $contenu = $validated['contenu'];

        $conversation = Conversation::where('id', $conversationId)
            ->whereHas('participants', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->firstOrFail();

   
if ($user->role === 'PATIENT') {
    $insulteDetectee = $this->detecterInsulteAvecOllama($contenu);

    // إذا تعذّر التحقق بالذكاء الاصطناعي، ما نبعثوش الرسالة
    if ($insulteDetectee === null) {
        return response()->json([
            'success' => false,
            'code' => 'AI_CHECK_UNAVAILABLE',
            'message' => 'La vérification IA est indisponible. Message non envoyé.',
        ], 503);
    }

    // إذا الرسالة غير محترمة، نحبسوها قبل الحفظ
    if ($insulteDetectee === true) {
        return response()->json([
            'success' => false,
            'code' => 'MESSAGE_NON_RESPECTUEUX',
            'message' => 'Message bloqué : merci de rester respectueux.',
        ], 422);
    }
}

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'expediteur_id' => $user->id,
            'type_message' => 'TEXTE',
            'contenu' => $contenu,
            'piece_jointe' => null,
            'lu' => false,
            'supprime' => false,
            'date_envoi' => now(),
            'date_lecture' => null,
        ]);

        \Log::info('SINLINK MESSAGE SAVED', [
            'contenu' => $message->contenu,
        ]);

        // Notification nouveau message
        $destinataire = $conversation->participants()
            ->where('user_id', '!=', $user->id)
            ->first();

        if ($destinataire) {
            if ($user->role === 'PATIENT') {
                Notification::create([
                    'user_id' => $destinataire->user_id,
                    'titre' => 'Nouveau message',
                    'contenu' => 'Vous avez reçu un nouveau message de votre patient.',
                    'type' => 'MESSAGE',
                    'lu' => false,
                    'lien' => '/medecin/messagerie',
                ]);
            }

            if ($user->role === 'MEDECIN') {
                Notification::create([
                    'user_id' => $destinataire->user_id,
                    'titre' => 'Nouveau message',
                    'contenu' => 'Vous avez reçu un nouveau message de votre médecin.',
                    'type' => 'MESSAGE',
                    'lu' => false,
                    'lien' => '/patient/messenger',
                ]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => $message,
        ], 201);
    }

    /**
     * Marquer les messages comme lus
     */
    public function markAsRead(Request $request, $conversationId)
    {
        $user = $request->user();

        $conversation = Conversation::where('id', $conversationId)
            ->whereHas('participants', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->firstOrFail();

        Message::where('conversation_id', $conversation->id)
            ->where('expediteur_id', '!=', $user->id)
            ->where('lu', false)
            ->update([
                'lu' => true,
                'date_lecture' => now(),
            ]);

        return response()->json([
            'success' => true,
            'message' => 'Messages marqués comme lus.',
        ]);
    }

    /**
     * Détecter les insultes
     */



private function contientInsulte(string $message): bool
{
    return preg_match(
        '/\b(nul|nulle|incapable|incompétent|incompetent|idiot|idiote|stupide)\b|vous ne comprenez rien|vous travaillez mal|\b(tfhem\s+walou?|tefhem\s+walou?|ma\s+tfhem\s+walou?|nta\s+ma\s+tfhem\s+walou?)\b/i',
        $message
    ) === 1;
}

private function detecterInsulteAvecOllama(string $message): ?bool
{
    try {
        $response = Http::timeout(30)->post(
            'http://localhost:11434/api/chat',
            [
                'model' => 'qwen3:8b',
                'think' => false,
                'stream' => false,
                'format' => 'json',
                'options' => [
                    'temperature' => 0,
                ],
                'messages' => [
                    [
                        'role' => 'system',
                        'content' =>
                            'Classify messages written in any language or dialect, especially Algerian Darija in Arabizi. ' .
                            'Return insult=true only when the sender directly insults, humiliates, or calls another person a degrading name. ' .
                            'Understand the meaning and context of the whole message, not just individual words. ' .
                            'Examples of insults: "nta bghal", "nta hmar". ' .
                            'Examples of normal complaints: "dwa ma rahch ykhdem", "rani mazal mrid". ' .
                            'A complaint about treatment, symptoms, or service is NOT an insult unless it also contains an insult directed at a person. ' .
                            'Return only JSON: {"insult": true} or {"insult": false}.',
                    ],
                    [
                        'role' => 'user',
                        'content' => $message,
                    ],
                ],
            ]
        );

        if (!$response->successful()) {
            return null;
        }

        $content = $response->json('message.content');

        $data = is_string($content)
            ? json_decode($content, true)
            : null;

        if (
            !is_array($data) ||
            !array_key_exists('insult', $data) ||
            !is_bool($data['insult'])
        ) {
            return null;
        }

        return $data['insult'];

    } catch (\Throwable $e) {
        \Log::warning('SINLINK AI INSULT DETECTION ERROR', [
            'error' => $e->getMessage(),
        ]);

        return null;
    }
}

    /**
     * Reformuler le message avec Ollama
     */
    private function reformulerAvecOllama(string $message): string
    {
        try {
            $response = Http::timeout(60)->post(
                'http://localhost:11434/api/chat',
                [
                  'model' => 'qwen3:8b',
'think' => false,
                    'stream' => false,
                    'format' => 'json',
                    'options' => [
                        'temperature' => 0.1,
                    ],
                    'messages' => [
                        [
                            'role' => 'system',
                 

'content' =>
    'You are a strict, multilingual, minimal text editor. ' .
    'Your only task is to replace direct insults with respectful wording. ' .
    'LANGUAGE RULE: Always reply in exactly the same language, dialect, and writing style as the original message. ' .
    'If the input is Algerian Darija written in Arabizi, the output MUST remain Algerian Darija written in Arabizi. ' .
    'If the input is Arabic script, reply in Arabic script. ' .
    'If the input is French, reply in French. ' .
    'If the input is English, reply in English. ' .
    'Never translate or switch languages. ' .
    'Do not convert Arabizi into French or Arabic script. ' .
    'Replace only the insulting words with the closest respectful expression in the same language and dialect. ' .
    'Change as few words as possible. ' .
    'Preserve all original complaints, questions, facts, and meaning. ' .
    'Never invent, assume, explain, or add information. ' .
    'Never accuse the doctor of an error unless the original message explicitly says so. ' .
    'Do not add advice, requests, causes, emotions, or medical conclusions. ' .
    'If the original says the treatment does not work, preserve only that fact. ' .
    'Example in French: "vous êtes idiot mon traitement ne fonctionne pas" becomes "Je ne suis pas satisfait, mon traitement ne fonctionne pas." ' .
    'Example in Algerian Darija Arabizi: "nta ma tfhem walo dwa ma rahch ykhdem" becomes "ma tfhemch mli7, dwa ma rahch ykhdem." ' .
    
'Example in English: "you are an idiot my treatment is not working" becomes "I am not satisfied, my treatment is not working." ' .
    'Return only valid JSON with one string field named message.',

                                
                         
                        ],
                        [
                            'role' => 'user',
                            'content' =>
                                'Rewrite this patient message while preserving its meaning: ' . $message,
                        ],
                    ],
                ]
            );

            if (!$response->successful()) {
                \Log::error('SINLINK OLLAMA ERROR', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);

                return $message;
            }

            $content = $response->json('message.content');
            $data = is_string($content)
                ? json_decode($content, true)
                : null;

            if (
                !is_array($data) ||
                !isset($data['message']) ||
                !is_string($data['message'])
            ) {
                \Log::warning('SINLINK AI invalid response', [
                    'response' => $content,
                ]);

                return $message;
            }

            $resultat = trim($data['message']);

            if (
                $resultat === '' ||
                strlen($resultat) > strlen($message) * 2 + 100 ||
                $this->contientInsulte($resultat) ||
                stripos($resultat, 'attention, le message du patient') !== false ||
                stripos($resultat, 'il est recommandé') !== false
            ) {
                \Log::warning('SINLINK AI invalid reformulation', [
                    'response' => $resultat,
                ]);

                return $message;
            }

            \Log::info('SINLINK AI REFORMULATION', [
                'original' => $message,
                'resultat' => $resultat,
            ]);

            return $resultat;

        } catch (\Throwable $e) {
            \Log::error('Échec de reformulation Ollama', [
                'error' => $e->getMessage(),
            ]);

            return $message;
        }
    }
}