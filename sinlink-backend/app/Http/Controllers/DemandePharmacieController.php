<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\DemandePharmacie;
use App\Models\Patient;
use App\Models\Pharmacie;
use App\Models\Ordonnance;
use App\Models\LigneOrdonnance;
use App\Models\Stock;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Models\Notification;

class DemandePharmacieController extends Controller
{
  public function store(Request $request)
{
    $user = $request->user();

    $patient = Patient::where(
        'user_id',
        $user->id
    )->first();

    if (!$patient) {
        return response()->json([
            'message' => 'Patient introuvable'
        ], 404);
    }

    $validated = $request->validate([
        'pharmacie_id' => 'required|exists:pharmacies,id',
        'ordonnance_id' => 'required|exists:ordonnances,id',
    ]);

    $ordonnance = Ordonnance::where(
        'id',
        $validated['ordonnance_id']
    )
    ->where(
        'patient_id',
        $patient->id
    )
    ->first();

    if (!$ordonnance) {
        return response()->json([
            'message' => 'Cette ordonnance ne vous appartient pas.'
        ], 403);
    }

    $demandeExiste = DemandePharmacie::where(
        'patient_id',
        $patient->id
    )
    ->where(
        'ordonnance_id',
        $ordonnance->id
    )
    ->where(
        'pharmacie_id',
        $validated['pharmacie_id']
    )
    ->whereIn('statut', [
        'EN_ATTENTE',
        'ACCEPTEE',
        'EN_PREPARATION',
    ])
    ->exists();

    if ($demandeExiste) {
        return response()->json([
            'message' => 'Une demande existe déjà pour cette ordonnance et cette pharmacie.'
        ], 422);
    }

    $demande = DemandePharmacie::create([
        'patient_id' => $patient->id,
        'pharmacie_id' => $validated['pharmacie_id'],
        'ordonnance_id' => $ordonnance->id,
        'statut' => 'EN_ATTENTE',
    ]);
    $pharmacienUserId = \App\Models\Pharmacien::where(
        'pharmacie_id',
        $validated['pharmacie_id']
    )->value('user_id');

    if ($pharmacienUserId) {
        Notification::create([
            'user_id' => $pharmacienUserId,
            'titre' => 'Nouvelle demande',
            'contenu' => 'Vous avez reçu une nouvelle demande d’ordonnance d’un patient.',
            'type' => 'PHARMACIE',
            'lu' => false,
            'lien' => '/pharmacien/demandes-pharmacie',
        ]);
    }

    return response()->json([
        'message' => 'Demande envoyée avec succès.',
        'demande' => $demande->load([
            'patient',
            'pharmacie',
            'ordonnance',
        ]),
    ], 201);
} 
public function pharmaciesDisponibles(Request $request)
{
    $user = $request->user();

    $patient = Patient::where(
        'user_id',
        $user->id
    )->first();

    if (!$patient) {
        return response()->json([
            'message' => 'Patient introuvable'
        ], 404);
    }

    $validated = $request->validate([
        'ordonnance_id' => 'required|exists:ordonnances,id',
    ]);

    $ordonnance = Ordonnance::where(
        'id',
        $validated['ordonnance_id']
    )
    ->where(
        'patient_id',
        $patient->id
    )
    ->with('lignes')
    ->first();

    if (!$ordonnance) {
        return response()->json([
            'message' => 'Cette ordonnance ne vous appartient pas.'
        ], 403);
    }

    $lignes = $ordonnance->lignes;

    if ($lignes->isEmpty()) {
        return response()->json([
            'message' => 'Cette ordonnance ne contient aucun médicament.',
            'pharmacies' => []
        ]);
    }

    $totalMedicaments = $lignes->count();

  $pharmacies = Pharmacie::with('stocks')
        ->get()
        ->map(function ($pharmacie)use ($lignes, $totalMedicaments, $patient, $ordonnance) {

            $medicamentsDisponibles = 0;
            
            $distanceKm = null;

if (
    $patient->latitude !== null &&
    $patient->longitude !== null &&
    $pharmacie->latitude !== null &&
    $pharmacie->longitude !== null
) {
    $earthRadius = 6371;

    $lat1 = deg2rad($patient->latitude);
    $lon1 = deg2rad($patient->longitude);

    $lat2 = deg2rad($pharmacie->latitude);
    $lon2 = deg2rad($pharmacie->longitude);

    $dLat = $lat2 - $lat1;
    $dLon = $lon2 - $lon1;

    $a =
        sin($dLat / 2) ** 2 +
        cos($lat1) *
        cos($lat2) *
        sin($dLon / 2) ** 2;

    $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

    $distanceKm = round($earthRadius * $c, 2);
}

            foreach ($lignes as $ligne) {

                $stock = $pharmacie->stocks
                    ->firstWhere(
                        'medicament_id',
                        $ligne->medicament_id
                    );

                if (
                    $stock &&
                    $stock->quantite >= $ligne->nombre_boites
                ) {
                    $medicamentsDisponibles++;
                }
            }
$demande = DemandePharmacie::where('patient_id', $patient->id)
    ->where('ordonnance_id', $ordonnance->id)
    ->where('pharmacie_id', $pharmacie->id)
    ->latest()
    ->first();
          return [
    'id' => $pharmacie->id,
    'nom' => $pharmacie->nom,
    'adresse' => $pharmacie->adresse,
    'telephone' => $pharmacie->telephone,
    'distance_km' => $distanceKm,

    'medicaments_disponibles' => $medicamentsDisponibles,
    'total_medicaments' => $totalMedicaments,

    'statut_demande' => $demande?->statut,
];
        })
        ->filter(function ($pharmacie) {

            // Si aucun médicament n'est disponible,
            // on ne montre pas cette pharmacie.
            return $pharmacie['medicaments_disponibles'] > 0;
        })
       
        ->values();
$pharmaciesOrig = $pharmacies;
$pharmaciesData = $pharmacies->map(function ($pharmacie) {
    return [
        'id' => $pharmacie['id'],
        'medicaments_disponibles' =>
            $pharmacie['medicaments_disponibles'],
        'total_medicaments' =>
            $pharmacie['total_medicaments'],
        'distance_km' =>
            $pharmacie['distance_km'],
    ];
})->values()->toArray();

try {

    $response = Http::timeout(120)->post(
        'http://localhost:11434/api/chat',
        [
            'model' => 'qwen2.5:1.5b',

            'messages' => [
                [
                    'role' => 'system',
                    'content' => "
Tu es le système de recommandation de SinLink.

Classe les pharmacies selon :
1. Le nombre de médicaments disponibles.
2. En cas d'égalité, la distance la plus courte.

Retourne uniquement les IDs des pharmacies dans l'ordre de recommandation.

IMPORTANT :
- Utilise uniquement les IDs fournis.
- Ne crée aucun ID.
- Classe toutes les pharmacies.

Données :
" . json_encode(
    $pharmaciesData,
    JSON_UNESCAPED_UNICODE
),
                ],
            ],

            'stream' => false,

            'options' => [
                'temperature' => 0.1,
                'num_predict' => 100,
            ],
        ]
    );

    $data = $response->json();

    $recommendation = $data['message']['content'] ?? '';

} catch (\Throwable $e) {

    Log::error(
        'AI PHARMACIE ERROR',
        ['message' => $e->getMessage()]
    );

    $recommendation = '';
}
$recommendedIds = collect(
    preg_split('/[\s,]+/', trim($recommendation))
)
    ->filter(fn ($id) => is_numeric($id))
    ->map(fn ($id) => (int) $id)
    ->unique()
    ->values();

if ($recommendedIds->isEmpty()) {
    // IA indisponible : on garde les pharmacies filtrées
    $pharmacies = $pharmaciesOrig
        ->sortByDesc('medicaments_disponibles')
        ->values();
} else {
    $pharmacies = $recommendedIds
        ->map(function ($id) use ($pharmaciesOrig) {
            return $pharmaciesOrig->firstWhere('id', $id);
        })
        ->filter()
        ->take(2)
        ->values();

    if ($pharmacies->isEmpty()) {
        $pharmacies = $pharmaciesOrig
            ->sortByDesc('medicaments_disponibles')
            ->values();
    }
}

    return response()->json([
        'ordonnance_id' => $ordonnance->id,
        'pharmacies' => $pharmacies
    ]);
} 
public function indexForPharmacien(Request $request)
{
    $user = $request->user();

    $pharmacien = \App\Models\Pharmacien::where(
        'user_id',
        $user->id
    )->first();

    if (!$pharmacien) {
        return response()->json([
            'message' => 'Pharmacien introuvable'
        ], 404);
    }

    $demandes = DemandePharmacie::where(
        'pharmacie_id',
        $pharmacien->pharmacie_id
    )
->with([
    'patient',
    'pharmacie',
    'ordonnance.patient.user',
    'ordonnance.medecin.user',
    'ordonnance.lignes.medicament',
])
    ->orderByDesc('created_at')
    ->get();

    return response()->json([
        'demandes' => $demandes
    ]);
}

public function indexForPatient(Request $request)
{
    $user = $request->user();

    $patient = \App\Models\Patient::where(
        'user_id',
        $user->id
    )->first();

    if (!$patient) {
        return response()->json([
            'message' => 'Patient introuvable'
        ], 404);
    }

    $demandes = DemandePharmacie::where(
        'patient_id',
        $patient->id
    )
        ->with([
            'pharmacie',
            'ordonnance',
        ])
        ->orderByDesc('created_at')
        ->get();

    return response()->json([
        'demandes' => $demandes
    ]);
}

public function calculerMontantPaiement(Request $request, $id)
{
    $user = $request->user();

    $pharmacien = \App\Models\Pharmacien::where(
        'user_id',
        $user->id
    )->first();

    if (!$pharmacien) {
        return response()->json([
            'message' => 'Pharmacien introuvable'
        ], 404);
    }

    $demande = DemandePharmacie::where('id', $id)
        ->where('pharmacie_id', $pharmacien->pharmacie_id)
        ->with('ordonnance.lignes')
        ->first();

    if (!$demande) {
        return response()->json([
            'message' => 'Demande introuvable'
        ], 404);
    }

    if ($demande->statut !== 'ACCEPTEE') {
        return response()->json([
            'message' => 'La demande doit être acceptée.'
        ], 422);
    }

    $lignes = $demande->ordonnance->lignes;

    if ($lignes->isEmpty()) {
        return response()->json([
            'message' => 'Cette ordonnance ne contient aucun médicament.'
        ], 422);
    }

    $quantites = $lignes->groupBy('medicament_id')->map(
        fn ($groupe) => $groupe->sum(
            fn ($ligne) => (int) $ligne->nombre_boites
        )
    );

    $montantTotal = 0;

    foreach ($quantites as $medicamentId => $quantiteRequise) {
        if ($quantiteRequise <= 0) {
            return response()->json([
                'message' => 'Une quantité de médicament est invalide.'
            ], 422);
        }

        $stock = Stock::where(
            'pharmacie_id',
            $demande->pharmacie_id
        )
        ->where('medicament_id', $medicamentId)
        ->first();

        if (!$stock || $stock->quantite < $quantiteRequise) {
            return response()->json([
                'message' => 'Stock insuffisant pour un ou plusieurs médicaments.'
            ], 422);
        }

        if ($stock->prix === null || (float) $stock->prix <= 0) {
            return response()->json([
                'message' => 'Le prix d’un médicament est manquant ou invalide.'
            ], 422);
        }

        $montantTotal += (float) $stock->prix * $quantiteRequise;
    }

    return response()->json([
        'montant_total' => round($montantTotal, 2)
    ]);
}

public function envoyerInfosPaiement(Request $request, $id)
{
    $user = $request->user();

    $pharmacien = \App\Models\Pharmacien::where(
        'user_id',
        $user->id
    )->first();

    if (!$pharmacien) {
        return response()->json([
            'message' => 'Pharmacien introuvable'
        ], 404);
    }

    $demande = DemandePharmacie::where('id', $id)
        ->where('pharmacie_id', $pharmacien->pharmacie_id)
        ->with('ordonnance.lignes')
        ->first();

    if (!$demande) {
        return response()->json([
            'message' => 'Demande introuvable'
        ], 404);
    }

    if ($demande->statut !== 'ACCEPTEE') {
        return response()->json([
            'message' => 'La demande doit être acceptée avant l’envoi des informations de paiement.'
        ], 422);
    }

    $validated = $request->validate([
        'titulaire_ccp' => 'required|string|max:255',
        'compte_ccp' => 'required|string|max:100',
        'instructions_paiement' => 'nullable|string|max:2000',
    ]);

    $lignes = $demande->ordonnance->lignes;

    if ($lignes->isEmpty()) {
        return response()->json([
            'message' => 'Cette ordonnance ne contient aucun médicament.'
        ], 422);
    }

    // Regrouper les quantités si un médicament apparaît
    // plusieurs fois dans la même ordonnance.
    $quantites = $lignes->groupBy('medicament_id')->map(
        fn ($groupe) => $groupe->sum(
            fn ($ligne) => (int) $ligne->nombre_boites
        )
    );

    $montantTotal = 0;

    foreach ($quantites as $medicamentId => $quantiteRequise) {
        if ($quantiteRequise <= 0) {
            return response()->json([
                'message' => 'Une quantité de médicament est invalide.'
            ], 422);
        }

        $stock = Stock::where(
            'pharmacie_id',
            $demande->pharmacie_id
        )
        ->where('medicament_id', $medicamentId)
        ->first();

        if (!$stock || $stock->quantite < $quantiteRequise) {
            return response()->json([
                'message' => 'Stock insuffisant pour un ou plusieurs médicaments de cette ordonnance.'
            ], 422);
        }

        if ($stock->prix === null || (float) $stock->prix <= 0) {
            return response()->json([
                'message' => 'Le prix d’un médicament est manquant ou invalide dans le stock de cette pharmacie.'
            ], 422);
        }

        $montantTotal += (float) $stock->prix * $quantiteRequise;
    }

    $demande->update([
        'montant_total' => round($montantTotal, 2),
        'titulaire_ccp' => $validated['titulaire_ccp'],
        'compte_ccp' => $validated['compte_ccp'],
        'instructions_paiement' =>
            $validated['instructions_paiement'] ?? null,
    ]);

    $demande->load('patient');

    Notification::create([
        'user_id' => $demande->patient->user_id,
        'titre' => 'Informations de paiement disponibles',
        'contenu' => 'La pharmacie vous a envoyé les informations de son compte CCP et le montant à payer. Consultez la section Informations de paiement dans SinLink.',
        'type' => 'PHARMACIE',
        'lu' => false,
        'lien' => '/patient/paiements',
    ]);

    return response()->json([
        'message' => 'Informations de paiement envoyées avec succès.',
        'demande' => $demande->fresh()->load([
            'patient.user',
            'pharmacie',
            'ordonnance.lignes.medicament',
        ]),
    ]);
}


public function updateStatut(Request $request, $id)
{
    $user = $request->user();

    $pharmacien = \App\Models\Pharmacien::where(
        'user_id',
        $user->id
    )->first();

    if (!$pharmacien) {
        return response()->json([
            'message' => 'Pharmacien introuvable'
        ], 404);
    }

    $demande = DemandePharmacie::where('id', $id)
        ->where('pharmacie_id', $pharmacien->pharmacie_id)
        ->first();

    if (!$demande) {
        return response()->json([
            'message' => 'Demande introuvable'
        ], 404);
    }

    $validated = $request->validate([
        'statut' => 'required|in:ACCEPTEE,REFUSEE,PAYE,EN_PREPARATION,PRETE',
        'motif_refus' => 'nullable|string',
    ]);

    $nouveauStatut = $validated['statut'];

    $transitions = [
        'EN_ATTENTE' => ['ACCEPTEE', 'REFUSEE'],
        'ACCEPTEE' => ['PAYE'],
        'PAYE' => ['EN_PREPARATION'],
        'EN_PREPARATION' => ['PRETE'],
    ];

    $statutsAutorises = $transitions[$demande->statut] ?? [];

    if (!in_array($nouveauStatut, $statutsAutorises, true)) {
        return response()->json([
            'message' => 'Transition de statut non autorisée.'
        ], 422);
    }

    // Avant de confirmer le paiement, vérifier que
    // les coordonnées ont bien été envoyées au patient.
    if (
        $nouveauStatut === 'PAYE' &&
        (
            $demande->montant_total === null ||
            !$demande->titulaire_ccp ||
            !$demande->compte_ccp
        )
    ) {
        return response()->json([
            'message' => 'Envoyez d’abord les informations de paiement au patient.'
        ], 422);
    }

    $updates = [
        'statut' => $nouveauStatut,
    ];

    if ($nouveauStatut === 'REFUSEE') {
        $updates['motif_refus'] =
            $validated['motif_refus'] ?? null;
    }

    if ($nouveauStatut === 'PAYE') {
        $updates['date_paiement_confirmee'] = now();
    }

    if ($nouveauStatut === 'ACCEPTEE') {
        $updates['motif_refus'] = null;
    }

    $demande->update($updates);
    $demande->load('patient');

    $notifications = [
        'ACCEPTEE' => [
            'Ordonnance acceptée',
            'La pharmacie a accepté votre demande. Elle vous enverra séparément les informations de paiement.'
        ],
        'PAYE' => [
            'Paiement confirmé',
            'La pharmacie a confirmé votre paiement. Votre commande peut être préparée.'
        ],
        'EN_PREPARATION' => [
            'Préparation en cours',
            'La pharmacie prépare vos médicaments.'
        ],
        'PRETE' => [
            'Médicaments prêts',
            'Votre ordonnance est prête. Vous pouvez récupérer vos médicaments.'
        ],
        'REFUSEE' => [
            'Demande refusée',
            'Votre demande d’ordonnance a été refusée par la pharmacie.'
        ],
    ];

    if (isset($notifications[$nouveauStatut])) {
        [$titre, $contenu] = $notifications[$nouveauStatut];

        Notification::create([
            'user_id' => $demande->patient->user_id,
            'titre' => $titre,
            'contenu' => $contenu,
            'type' => 'PHARMACIE',
            'lu' => false,
            'lien' => '/patient/paiements',
        ]);
    }

    return response()->json([
        'message' => 'Statut de la demande mis à jour.',
        'demande' => $demande->fresh()->load([
            'patient.user',
            'pharmacie',
            'ordonnance.medecin.user',
            'ordonnance.lignes.medicament',
        ]),
    ]);
}



}
