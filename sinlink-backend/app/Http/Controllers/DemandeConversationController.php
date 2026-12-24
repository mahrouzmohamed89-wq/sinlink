<?php

namespace App\Http\Controllers;

use App\Models\DemandeConversation;
use Illuminate\Http\Request;
use App\Models\Conversation;
use App\Models\ParticipantConversation;
use Illuminate\Support\Facades\DB;
use App\Models\Notification;

class DemandeConversationController extends Controller
{
    /**
     * إرسال طلب من patient إلى médecin
     */
    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'medecin_id' => 'required|exists:medecins,user_id',
            'motif' => 'required|string|max:1000',
        ]);
$demandeExistante = DemandeConversation::where('demandeur_id', $user->id)
    ->where('destinataire_id', $validated['medecin_id'])
    ->latest('id')
    ->first();

if ($demandeExistante && in_array($demandeExistante->statut, ['EN_ATTENTE', 'ACCEPTEE'])) {
    return response()->json([
        'success' => false,
        'message' => 'Une demande est déjà en cours ou acceptée pour ce médecin.',
    ], 422);
}
        $demande = DemandeConversation::create([
            'ordonnance_id' => null,
            'demandeur_id' => $user->id,
            'destinataire_id' => $validated['medecin_id'],
            'motif' => $validated['motif'],
            'statut' => 'EN_ATTENTE',
        ]);
        Notification::create([
    'user_id' => $validated['medecin_id'],
    'titre' => 'Nouvelle demande de conversation',
    'contenu' => 'Vous avez reçu une nouvelle demande de conversation de la part d’un patient.',
    'type' => 'MESSAGE',
    'lu' => false,
    'lien' => '/medecin/messagerie',
]);

        return response()->json([
            'success' => true,
            'message' => 'Demande envoyée avec succès.',
            'demande' => $demande,
        ], 201);
    }

    /**
     * جلب طلبات المريض
     */
   public function index(Request $request)
{
    $user = $request->user();

    $demandes = DemandeConversation::where(
        'demandeur_id',
        $user->id
    )
    ->latest()
    ->get()
    ->map(function ($demande) {

        $conversation = \App\Models\Conversation::whereHas(
            'participants',
            function ($query) use ($demande) {
                $query->where('user_id', $demande->demandeur_id);
            }
        )
        ->whereHas(
            'participants',
            function ($query) use ($demande) {
                $query->where('user_id', $demande->destinataire_id);
            }
        )
        ->latest()
        ->first();

        $demande->conversation_id = $conversation?->id;

        return $demande;
    });

    return response()->json([
        'success' => true,
        'demandes' => $demandes,
    ]);
}

    /**
 * جلب الطلبات الواردة للطبيب
 */
public function medecinDemandes(Request $request)
{
    $user = $request->user();

    $demandes = DemandeConversation::with([
        'demandeur'
    ])
    ->where('destinataire_id', $user->id)
    ->latest()
    ->get()
    ->map(function ($demande) {

        $conversation = \App\Models\Conversation::whereHas(
            'participants',
            function ($query) use ($demande) {
                $query->where('user_id', $demande->demandeur_id);
            }
        )
        ->whereHas(
            'participants',
            function ($query) use ($demande) {
                $query->where('user_id', $demande->destinataire_id);
            }
        )
        ->latest()
        ->first();

        $demande->conversation_id = $conversation?->id;

        return $demande;
    });

    return response()->json([
        'success' => true,
        'demandes' => $demandes,
    ]);
}
/**
 * قبول أو رفض طلب الطبيب
 */
public function respondreDemande(Request $request, $id)
{
    $user = $request->user();

    $validated = $request->validate([
        'statut' => 'required|in:ACCEPTEE,REFUSEE',
    ]);

    $demande = DemandeConversation::where('id', $id)
        ->where('destinataire_id', $user->id)
        ->firstOrFail();

    DB::transaction(function () use ($demande, $validated) {

        $demande->update([
            'statut' => $validated['statut'],
        ]);

        // إذا الطبيب قبل الطلب، ننشئو conversation
     if ($validated['statut'] === 'ACCEPTEE') {

    $conversation = Conversation::create([
        'ordonnance_id' => $demande->ordonnance_id,
    ]);

    // ربط الـ demande بالـ conversation
  $demande->update([
    'conversation_id' => $conversation->id,
]);

\Log::info('CONVERSATION CREEE', [
    'demande_id' => $demande->id,
    'conversation_id' => $conversation->id,
]);

    // Patient
    ParticipantConversation::create([
        'conversation_id' => $conversation->id,
        'user_id' => $demande->demandeur_id,
    ]);

    // Médecin
    ParticipantConversation::create([
        'conversation_id' => $conversation->id,
        'user_id' => $demande->destinataire_id,
    ]);
// Notification acceptation
    Notification::create([
        'user_id' => $demande->demandeur_id,
        'titre' => 'Demande de conversation acceptée',
        'contenu' => 'Votre demande de conversation avec le médecin a été acceptée.',
        'type' => 'MESSAGE',
        'lu' => false,
        'lien' => '/patient/messenger',
    ]);

} else {

    // Notification refus
    Notification::create([
        'user_id' => $demande->demandeur_id,
        'titre' => 'Demande de conversation refusée',
        'contenu' => 'Votre demande de conversation avec le médecin a été refusée.',
        'type' => 'MESSAGE',
        'lu' => false,
        'lien' => '/patient/demandes-medecin',
    ]);
}
    });

    return response()->json([
        'success' => true,
        'message' => 'Réponse enregistrée avec succès.',
        'demande' => $demande->fresh(),
    ]);
}
}

