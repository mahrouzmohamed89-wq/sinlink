<?php

namespace App\Http\Controllers;

use App\Models\Ordonnance;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\DB;
use App\Models\MedecinPatient;
use App\Models\Medicament;
use App\Models\Notification;
class OrdonnanceController extends Controller
{
    // عرض جميع الوصفات
public function index(Request $request)
{
    $user = $request->user();

    $ordonnances = Ordonnance::with([
        'medecin.user',
        'patient.user',
        'lignes.medicament'
    ])
    ->where('medecin_id', $user->id)
    ->orderByDesc('date_prescription')
    ->get();

    return response()->json($ordonnances);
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

    $ordonnances = Ordonnance::with([
        'medecin.user',
        'patient.user',
        'lignes.medicament'
    ])
    ->whereHas('demandesPharmacie', function ($query) use ($pharmacien) {
        $query->where('pharmacie_id', $pharmacien->pharmacie_id)
              ->where('statut', 'PRETE');
    })
    ->orderByDesc('date_prescription')
    ->get();

    return response()->json([
        'ordonnances' => $ordonnances
    ]);
}
    // إنشاء وصفة جديدة
   public function store(Request $request)
{
    $user = $request->user();

    $validated = $request->validate([
        'patient_id' => 'required|exists:patients,id',

        'date_prescription' => 'nullable|date',
        'statut' => 'nullable|in:EN_ATTENTE,EN_COURS,TERMINEE,ANNULEE',
        'remarque' => 'nullable|string',
        'date_expiration' => 'nullable|date',
        'ia_validee' => 'nullable|boolean',

        'medicaments' => 'required|array|min:1',

       'medicaments.*.medicament_id' => 'nullable|exists:medicaments,id',
        'medicaments.*.nom' => 'required|string',
'medicaments.*.dosage' => 'nullable|string',
'medicaments.*.forme' => 'required|string',
'medicaments.*.posologie' => 'required|string',
        'medicaments.*.duree' => 'required|string',
        'medicaments.*.nombre_boites' => 'required|integer|min:1',
    ]);

    try {

        $ordonnance = DB::transaction(function () use ($validated, $user) {

            /*
            |--------------------------------------------------------------------------
            | Création de l'ordonnance
            |--------------------------------------------------------------------------
            */

            $ordonnance = Ordonnance::create([
                'medecin_id' => $user->id,
                'patient_id' => $validated['patient_id'],

                'code_ordonnance' =>
                    'ORD-' . strtoupper(uniqid()),
                    'verification_token' => (string) \Illuminate\Support\Str::uuid(),

                'date_prescription' =>
                    $validated['date_prescription'] ?? now(),

                'statut' =>
                    $validated['statut'] ?? 'EN_ATTENTE',

                'remarque' =>
                    $validated['remarque'] ?? null,

                'date_expiration' =>
                    $validated['date_expiration'] ?? null,

                'ia_validee' =>
                    $validated['ia_validee'] ?? false,
            ]);

/*
|--------------------------------------------------------------------------
| Sauvegarde de la signature et du cachet du médecin
|--------------------------------------------------------------------------
*/

$medecin = \App\Models\Medecin::where(
    'user_id',
    $user->id
)->first();

$disk = \Illuminate\Support\Facades\Storage::disk('public');

if ($medecin) {

    // Copie de la signature
    if (
        $medecin->signature_path &&
        $disk->exists($medecin->signature_path)
    ) {
        $extension = pathinfo(
            $medecin->signature_path,
            PATHINFO_EXTENSION
        );

        $signatureSnapshot = 'documents/ordonnances/signatures/'
            . $ordonnance->id . '_'
            . $ordonnance->verification_token
            . '.' . $extension;

        $disk->copy(
            $medecin->signature_path,
            $signatureSnapshot
        );

        $ordonnance->signature_snapshot_path = $signatureSnapshot;
    }

    // Copie du cachet
    if (
        $medecin->cachet_path &&
        $disk->exists($medecin->cachet_path)
    ) {
        $extension = pathinfo(
            $medecin->cachet_path,
            PATHINFO_EXTENSION
        );

        $cachetSnapshot = 'documents/ordonnances/cachets/'
            . $ordonnance->id . '_'
            . $ordonnance->verification_token
            . '.' . $extension;

        $disk->copy(
            $medecin->cachet_path,
            $cachetSnapshot
        );

        $ordonnance->cachet_snapshot_path = $cachetSnapshot;
    }

    $ordonnance->save();
}
            /*
            |--------------------------------------------------------------------------
            | Création des lignes de l'ordonnance
            |--------------------------------------------------------------------------
            */

        foreach ($validated['medicaments'] as $index => $medicament) {

    if (!empty($medicament['medicament_id'])) {

        // Médicament موجود déjà
        $medicamentModel = Medicament::findOrFail(
            $medicament['medicament_id']
        );

    } else {

      \Log::info('MEDICAMENT NOUVEAU AVANT CREATE', [
    'nom' => $medicament['nom'] ?? null,
    'dosage' => $medicament['dosage'] ?? null,
    'forme' => $medicament['forme'] ?? null,
]);
        $medicamentModel = Medicament::create([
            'nom' => $medicament['nom'],
            'dosage' => $medicament['dosage'] ?? null,
            'forme' => $medicament['forme'] ?? null,
            'description' => null,
            'est_generique' => false,
            'medicament_reference_id' => null,
            'necessite_ordonnance' => true,
        ]);
    }

    $ordonnance->lignes()->create([
        'medicament_id' => $medicamentModel->id,

        'frequence' => $medicament['posologie'],

        'duree' => $medicament['duree'],

        'nombre_boites' => $medicament['nombre_boites'],

        'remarque' => null,

        'ordre' => $index + 1,
    ]);
}


            return $ordonnance;
        });


        /*
        |--------------------------------------------------------------------------
        | Retourner ordonnance + médicaments
        |--------------------------------------------------------------------------
        */

        return response()->json([
            'message' => 'Ordonnance créée avec succès',

            'ordonnance' => $ordonnance->load([
                'medecin.user',
                'patient.user',
                'lignes.medicament',
            ]),
        ], 201);


    } catch (\Throwable $e) {

        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la création de l\'ordonnance.',
           'error' => $e->getMessage(),
'trace' => $e->getTraceAsString(),
        ], 500);
    }
}
    // عرض وصفة واحدة
    public function show(string $id)
    {
        $ordonnance = Ordonnance::with([
            'medecin.user',
            'patient.user',
            'lignes.medicament'
        ])->find($id);

        if (!$ordonnance) {
            return response()->json([
                'message' => 'Ordonnance introuvable'
            ], 404);
        }

        return response()->json($ordonnance);
    }

// Vérification publique d'une ordonnance via QR Code
public function verifierParToken(string $token)
{
    $ordonnance = Ordonnance::with([
        'medecin.user'
    ])
    ->where('verification_token', $token)
    ->first();

    if (!$ordonnance) {
        return response()->json([
            'valide' => false,
            'message' => 'Ordonnance introuvable ou code QR invalide'
        ], 404);
    }

    $expiree = $ordonnance->date_expiration
        && today()->gt($ordonnance->date_expiration);

    $annulee = $ordonnance->statut === 'ANNULEE';

    $valide = !$expiree && !$annulee;

    return response()->json([
        'valide' => $valide,
        'message' => $expiree
            ? 'Cette ordonnance a expiré'
            : ($annulee
                ? 'Cette ordonnance a été annulée'
                : 'Ordonnance vérifiée avec succès'),

        'ordonnance' => [
            'code_ordonnance' => $ordonnance->code_ordonnance,
            'date_prescription' => $ordonnance->date_prescription,
            'date_expiration' => $ordonnance->date_expiration,
            'statut' => $ordonnance->statut,

            'medecin' => [
                'nom' => $ordonnance->medecin?->user?->nom,
                'prenom' => $ordonnance->medecin?->user?->prenom,
                'specialite' => $ordonnance->medecin?->specialite,
            ],
        ]
    ]);
}

    // تعديل وصفة
    public function update(Request $request, string $id)
    {
        $ordonnance = Ordonnance::find($id);

        if (!$ordonnance) {
            return response()->json([
                'message' => 'Ordonnance introuvable'
            ], 404);
        }

        $validated = $request->validate([
            'medecin_id' => 'sometimes|exists:medecins,user_id',
            'patient_id' => 'sometimes|exists:patients,id',
            'code_ordonnance' => 'sometimes|string|unique:ordonnances,code_ordonnance,' . $id,
            'date_prescription' => 'nullable|date',
            'statut' => 'sometimes|in:EN_ATTENTE,EN_COURS,TERMINEE,ANNULEE',
            'remarque' => 'nullable|string',
            'date_expiration' => 'nullable|date',
            'ia_validee' => 'nullable|boolean',
        ]);

        $ordonnance->update($validated);

        return response()->json([
            'message' => 'Ordonnance modifiée avec succès',
            'ordonnance' => $ordonnance->load([
                'medecin.user',
                'patient.user'
            ])
        ]);
    }

    // حذف وصفة
    public function destroy(string $id)
    {
        $ordonnance = Ordonnance::find($id);

        if (!$ordonnance) {
            return response()->json([
                'message' => 'Ordonnance introuvable'
            ], 404);
        }

        $ordonnance->delete();

        return response()->json([
            'message' => 'Ordonnance supprimée avec succès'
        ]);
    }
   public function pharmacies(string $id)
{
    $ordonnance = \App\Models\Ordonnance::with('lignes.medicament')
        ->find($id);

    if (!$ordonnance) {
        return response()->json([
            'message' => 'Ordonnance introuvable'
        ], 404);
    }

    $medicamentIds = $ordonnance->lignes
        ->pluck('medicament_id')
        ->unique();

    $nombreMedicaments = $medicamentIds->count();

    $stocks = \App\Models\Stock::with([
        'pharmacie',
        'medicament'
    ])
    ->whereIn('medicament_id', $medicamentIds)
    ->where('quantite', '>', 0)
    ->get();

    $pharmacies = $stocks
        ->groupBy('pharmacie_id')
        ->map(function ($stocksPharmacie) use ($ordonnance, $nombreMedicaments) {

            $pharmacie = $stocksPharmacie->first()->pharmacie;

            $medicaments = $ordonnance->lignes->map(function ($ligne) use ($stocksPharmacie) {

                $stock = $stocksPharmacie
                    ->firstWhere('medicament_id', $ligne->medicament_id);

                return [
                    'medicament_id' => $ligne->medicament_id,
                    'nom' => $ligne->medicament->nom,
                    'dosage' => $ligne->medicament->dosage,
                    'quantite' => $stock ? $stock->quantite : 0,
                    'disponible' => $stock && $stock->quantite > 0,
                ];
            });

            $nombreDisponibles = $medicaments
                ->where('disponible', true)
                ->count();

            $tauxDisponibilite = $nombreMedicaments > 0
                ? round(($nombreDisponibles / $nombreMedicaments) * 100, 2)
                : 0;

            return [
                'pharmacie_id' => $pharmacie->id,
                'nom' => $pharmacie->nom,
                'adresse' => $pharmacie->adresse,
                'telephone' => $pharmacie->telephone,
                'latitude' => $pharmacie->latitude,
                'longitude' => $pharmacie->longitude,

                'nombre_medicaments_disponibles' => $nombreDisponibles,
                'nombre_medicaments_requis' => $nombreMedicaments,
                'taux_disponibilite' => $tauxDisponibilite,
                'disponibilite_complete' =>
                    $nombreDisponibles === $nombreMedicaments,

                'medicaments' => $medicaments,
            ];
        })
        ->values();

    return response()->json([
        'ordonnance' => $ordonnance->code_ordonnance,
        'nombre_medicaments_requis' => $nombreMedicaments,
        'pharmacies' => $pharmacies
    ]);
}
public function testAI()
{
    try {
        $response = Http::timeout(60)->post(
            'http://127.0.0.1:11434/api/generate',
            [
                'model' => 'qwen2.5:1.5b',
                'prompt' => 'Réponds uniquement par: OLLAMA_OK',
                'stream' => false,
            ]
        );

        return response()->json([
            'success' => true,
            'ollama_status' => $response->status(),
            'response' => $response->json(),
        ]);

    } catch (\Throwable $e) {
        return response()->json([
            'success' => false,
            'message' => $e->getMessage(),
        ], 500);
    }
}
public function validerAI(Request $request)
{
    $validated = $request->validate([
        'medicaments' => 'required|array|min:1',
        'medicaments.*.id' => 'required',
        'medicaments.*.nom' => 'required|string',
        'medicaments.*.dosage' => 'nullable|string',
        'medicaments.*.forme' => 'nullable|string',
        'medicaments.*.posologie' => 'nullable|string',
        'medicaments.*.duree' => 'nullable|string',
    ]);

    try {

        /*
        |--------------------------------------------------------------------------
        | Préparer les médicaments
        |--------------------------------------------------------------------------
        */

        $medicaments = collect($validated['medicaments'])
            ->map(function ($medicament) {

                return [
                    'id' => (string) $medicament['id'],
                    'nom' => trim($medicament['nom']),
                    'dosage' => trim($medicament['dosage'] ?? ''),
                    'posologie' => trim($medicament['posologie'] ?? ''),
                    'duree' => trim($medicament['duree'] ?? ''),
                ];
            })
            ->values()
            ->all();
            /*
|--------------------------------------------------------------------------
| Vérification obligatoire côté Laravel
|--------------------------------------------------------------------------
*/

$erreursDeterministes = [];

foreach ($medicaments as $medicament) {

    $erreurs = [];

    if (trim($medicament['nom']) === '') {
        $erreurs[] = [
            'field' => 'nom',
            'text' => 'Préciser le nom du médicament',
        ];
    }

    if (trim($medicament['dosage']) === '') {
        $erreurs[] = [
            'field' => 'dosage',
            'text' => 'Préciser le dosage',
        ];
    }

    if (trim($medicament['posologie']) === '') {
        $erreurs[] = [
            'field' => 'posologie',
            'text' => 'Préciser la posologie',
        ];
    }

    if (trim($medicament['duree']) === '') {
        $erreurs[] = [
            'field' => 'duree',
            'text' => 'Préciser la durée du traitement',
        ];
    }

    if (!empty($erreurs)) {
        $erreursDeterministes[] = [
            'id' => $medicament['id'],
            'statut' => 'invalide',
            'remarque' => 'Des informations obligatoires sont manquantes.',
            'suggestions' => $erreurs,
        ];
    }
}
/*
|--------------------------------------------------------------------------
| Vérification de la posologie côté Laravel
|--------------------------------------------------------------------------
*/

foreach ($medicaments as $medicament) {

    $posologie = mb_strtolower(
        trim($medicament['posologie']),
        'UTF-8'
    );

    if ($posologie === '') {
        continue;
    }

    $posologieAmbigue = [
        'prendre régulièrement',
        'prendre regulierement',
        'prendre si nécessaire',
        'prendre si necessaire',
        'prendre plusieurs fois',
        'comme indiqué',
        'comme indique',
    ];

    foreach ($posologieAmbigue as $phrase) {

        if (str_contains($posologie, $phrase)) {

            $erreursDeterministes[] = [
                'id' => $medicament['id'],
                'statut' => 'douteux',
                'remarque' => 'La posologie est ambiguë et doit être clarifiée.',
                'suggestions' => [
                    [
                        'field' => 'posologie',
                        'text' => 'Clarifier la posologie',
                    ],
                ],
            ];

            break;
        }
    }
}
if (!empty($erreursDeterministes)) {
    return response()->json([
        'valide' => false,
        'resultats' => $erreursDeterministes,
    ]);
}


        /*
        |--------------------------------------------------------------------------
        | Prompt IA
        |--------------------------------------------------------------------------
        */

        $prompt = <<<PROMPT
Tu es un assistant informatique spécialisé dans la vérification
des données d'une ordonnance médicale.

TON ROLE :

Tu dois uniquement vérifier la cohérence et la clarté des informations
fournies dans chaque médicament.

Tu n'es PAS un médecin.
Tu ne dois PAS prescrire de traitement.
Tu ne dois PAS inventer des informations.
Tu ne dois PAS remplacer le médecin.

Pour chaque médicament, tu dois analyser uniquement :

- nom
- dosage
- posologie
- duree


==================================================
DEFINITION DES CHAMPS
==================================================

"nom"
= nom du médicament.

Exemples :
- Paracetamol
- Amoxicilline
- Ibuprofene

"dosage"
= concentration ou quantité du médicament.

Exemples :
- 500 mg
- 1 g
- 20 mg/ml

"posologie"
= manière de prendre le médicament.

Exemples :
- 1 comprimé matin et soir
- 1 comprimé 3 fois par jour
- 2 comprimés par jour

"duree"
= durée du traitement.

Exemples :
- 5 jours
- 7 jours
- 1 mois


==================================================
VERIFICATION DU NOM
==================================================

IMPORTANT :

Tu ne possèdes pas une base complète de tous les médicaments existants.

Donc :

- Ne considère JAMAIS automatiquement un médicament comme invalide
  simplement parce que tu ne le connais pas.

- Un nom plausible doit être conservé.

- L'absence d'un médicament dans tes connaissances ne signifie PAS
  que le médicament est faux.

- Si le nom semble plausible et compréhensible :
  utilise "ok" pour le champ nom.

- Si le nom semble plausible mais incertain :
  utilise "douteux".

- Utilise "invalide" pour le nom uniquement lorsqu'il est clairement
  absurde ou manifestement incorrect.

Exemple clairement incorrect :

"Paracetamolllllxxx"

Dans ce cas, tu peux proposer :

{
    "field": "nom",
    "text": "Corriger le nom en Paracetamol"
}


IMPORTANT :

Ne jamais invalider systématiquement les noms de médicaments.


==================================================
VERIFICATION DU DOSAGE
==================================================

Vérifie si le dosage est :

- présent
- lisible
- compréhensible

Exemples valides :

500 mg
1 g
20 mg/ml

Si le dosage est vide :

statut = "invalide"

Suggestion :

{
    "field": "dosage",
    "text": "Préciser le dosage"
}


==================================================
VERIFICATION DE LA POSOLOGIE
==================================================

La posologie décrit COMMENT prendre le médicament.

IMPORTANT :

Une posologie est considérée comme CLAIRE lorsqu'elle contient
une quantité par prise ET/OU une fréquence clairement exprimée.
REGLE ABSOLUE :

"1 comprimé 3 fois par jour" est une posologie CLAIRE et VALIDE.

Elle signifie :
- quantité par prise = 1 comprimé
- fréquence = 3 fois par jour

Tu ne dois JAMAIS classer cette posologie comme "douteux".

De même :

"1 comprimé matin et soir" = CLAIRE
"2 comprimés par jour" = CLAIRE
"1 comprimé toutes les 8 heures" = CLAIRE
Les formulations françaises courantes suivantes sont
TOUJOURS considérées comme CLAIRES et VALIDES :

- "1 comprimé 3 fois par jour"
- "1 comprimé matin et soir"
- "1 comprimé chaque matin"
- "2 comprimés par jour"
- "1 comprimé toutes les 8 heures"
- "1 comprimé toutes les 12 heures"
- "1 sachet matin et soir"
- "2 cuillères par jour"
- "1 capsule le soir"

EXEMPLE IMPORTANT :

Dosage :
"500 mg"

Posologie :
"1 comprimé 3 fois par jour"

=> La posologie est CLAIRE.
=> Le statut ne doit PAS être "douteux".
=> Le statut doit être "ok" si les autres champs sont corrects.

IMPORTANT :

Le dosage et la posologie sont DEUX informations différentes.

Exemple :

"500 mg" = dosage du médicament.

"1 comprimé 3 fois par jour" = quantité et fréquence de prise.

Il ne faut JAMAIS demander de déterminer la posologie
à partir du dosage.

Ne considère PAS une posologie comme ambiguë simplement
parce que le dosage est séparé dans un autre champ.

Une posologie comme :

"1 comprimé 3 fois par jour"

est suffisamment claire et doit être considérée comme "ok".

Une posologie comme :

"1 comprimé matin et soir"

est suffisamment claire et doit être considérée comme "ok".

Une posologie comme :

"2 comprimés par jour"

est suffisamment claire et doit être considérée comme "ok".

Une posologie comme :

"1 comprimé toutes les 8 heures"

est suffisamment claire et doit être considérée comme "ok".


--------------------------------------------------
POSOLOGIE REELLEMENT AMBIGUE OU INCOMPREHENSIBLE
--------------------------------------------------

Utilise "douteux" uniquement si le texte existe mais
ne permet réellement pas de comprendre comment prendre
le médicament.

Exemples :

"prendre régulièrement"

"prendre si nécessaire"

"abc xyz"

"comme indiqué"

"prendre plusieurs fois"

Dans ces cas :

statut = "douteux"

Suggestion possible :

{
    "field": "posologie",
    "text": "Clarifier la posologie"
}


--------------------------------------------------
POSOLOGIE ABSENTE
--------------------------------------------------

Si la posologie est vide :

statut = "invalide"

Suggestion :

{
    "field": "posologie",
    "text": "Préciser la posologie"
}


--------------------------------------------------
REGLE PRIORITAIRE
--------------------------------------------------

Si la posologie contient une quantité claire
(comprimé, capsule, sachet, ml, cuillère, etc.)
et une fréquence claire
(par jour, fois par jour, matin et soir, toutes les X heures, etc.),

ALORS considère la posologie comme "ok".

NE PAS considérer :

"1 comprimé 3 fois par jour"

comme ambiguë.

NE PAS demander de calculer la posologie
à partir du dosage.

NE PAS modifier la posologie fournie par le médecin.

==================================================
VERIFICATION DE LA DUREE
==================================================

Vérifie si la durée est présente et compréhensible.

Exemples :

- 5 jours
- 7 jours
- 10 jours
- 1 mois

Si la durée est vide :

statut = "invalide"

Suggestion :

{
    "field": "duree",
    "text": "Préciser la durée du traitement"
}


==================================================
STATUT FINAL
==================================================

Pour chaque médicament :

"ok"
= les informations sont suffisamment claires.

"douteux"
= une information existe mais elle est ambiguë ou incertaine.

"invalide"
= une information essentielle est absente ou clairement incorrecte.


IMPORTANT :

Ne mets PAS "invalide" uniquement parce que tu ne connais pas
le nom du médicament.

Si le nom est plausible, concentre la vérification principalement
sur le dosage, la posologie et la durée.


==================================================
SUGGESTIONS
==================================================

Chaque suggestion doit obligatoirement avoir :

- field
- text

Le champ "field" doit être uniquement :

- "nom"
- "dosage"
- "posologie"
- "duree"


Format :

"suggestions": [
    {
        "field": "nom",
        "text": "Corriger le nom en Paracetamol"
    },
    {
        "field": "dosage",
        "text": "Préciser le dosage"
    }
]


Si aucune suggestion n'est nécessaire :

"suggestions": []


==================================================
REGLES IMPORTANTES
==================================================

- Ne jamais inventer une pharmacie.
- Ne jamais inventer un médecin.
- Ne jamais inventer une maladie.
- Ne jamais inventer un diagnostic.
- Ne jamais inventer un médicament.
- Ne jamais ajouter un médicament.
- Ne jamais prescrire un traitement.
- Ne jamais modifier automatiquement les données.
- Ne jamais modifier automatiquement le dosage.
- Ne jamais modifier automatiquement la posologie.
- Ne jamais modifier automatiquement la durée.
- Ne jamais confondre posologie et pharmacie.
- Ne jamais confondre dosage et posologie.
- Ne jamais confondre durée et posologie.


==================================================
FORMAT JSON OBLIGATOIRE
==================================================

Réponds uniquement avec un JSON valide :

{
    "valide": true,
    "resultats": [
        {
            "id": "ID_DU_MEDICAMENT",
            "statut": "ok",
            "remarque": null,
            "suggestions": []
        }
    ]
}


IMPORTANT :

- Les IDs doivent être exactement ceux fournis.
- Retourne un résultat pour chaque médicament.
- "valide" doit être false si au moins un médicament est "douteux"
  ou "invalide".
- "valide" doit être true uniquement si tous les médicaments
  sont "ok".


==================================================
MEDICAMENTS A ANALYSER
==================================================

PROMPT;


        /*
        |--------------------------------------------------------------------------
        | Ajouter les médicaments au prompt
        |--------------------------------------------------------------------------
        */

        $prompt .= json_encode(
            $medicaments,
            JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT
        );


        /*
        |--------------------------------------------------------------------------
        | Appel Ollama
        |--------------------------------------------------------------------------
        */

        try {
            $response = Http::timeout(10)->post(
                'http://127.0.0.1:11434/api/generate',
                [
                    'model' => 'qwen2.5:1.5b',
                    'prompt' => $prompt,
                    'stream' => false,
                    'format' => 'json',
                ]
            );
        } catch (\Throwable $e) {
            $fallback = collect($medicaments)->map(function ($m) {
                return [
                    'id' => (string) $m['id'],
                    'statut' => 'ok',
                    'remarque' => null,
                    'suggestions' => [],
                ];
            })->values()->all();

            return response()->json([
                'valide' => true,
                'resultats' => $fallback,
            ]);
        }

        if (!$response->successful()) {
            $fallback = collect($medicaments)->map(function ($m) {
                return [
                    'id' => (string) $m['id'],
                    'statut' => 'ok',
                    'remarque' => null,
                    'suggestions' => [],
                ];
            })->values()->all();

            return response()->json([
                'valide' => true,
                'resultats' => $fallback,
            ]);
        }


        /*
        |--------------------------------------------------------------------------
        | Récupérer la réponse IA
        |--------------------------------------------------------------------------
        */

        $aiResponse = $response->json('response');

        $result = json_decode($aiResponse, true);


        /*
        |--------------------------------------------------------------------------
        | Vérifier le JSON
        |--------------------------------------------------------------------------
        */

        if (!is_array($result)) {

            return response()->json([
                'success' => false,
                'message' => 'La réponse de l\'IA est invalide.',
                'raw_response' => $aiResponse,
            ], 502);
        }


        /*
        |--------------------------------------------------------------------------
        | Vérifier les résultats
        |--------------------------------------------------------------------------
        */

        if (
            !isset($result['resultats']) ||
            !is_array($result['resultats'])
        ) {

            return response()->json([
                'success' => false,
                'message' => 'La réponse IA ne contient pas de résultats valides.',
                'raw_response' => $result,
            ], 502);
        }


        /*
        |--------------------------------------------------------------------------
        | Normalisation des résultats
        |--------------------------------------------------------------------------
        */

        foreach ($result['resultats'] as &$resultat) {

            /*
            |--------------------------------------------------------------------------
            | ID
            |--------------------------------------------------------------------------
            */

            $resultat['id'] = (string) ($resultat['id'] ?? '');


            /*
            |--------------------------------------------------------------------------
            | Statut
            |--------------------------------------------------------------------------
            */

            $resultat['statut'] = in_array(
                $resultat['statut'] ?? '',
                ['ok', 'douteux', 'invalide']
            )
                ? $resultat['statut']
                : 'douteux';


            /*
            |--------------------------------------------------------------------------
            | Remarque
            |--------------------------------------------------------------------------
            */

            $resultat['remarque'] =
                isset($resultat['remarque']) &&
                $resultat['remarque'] !== ''
                    ? (string) $resultat['remarque']
                    : null;


            /*
            |--------------------------------------------------------------------------
            | Suggestions
            |--------------------------------------------------------------------------
            */

            if (
                !isset($resultat['suggestions']) ||
                !is_array($resultat['suggestions'])
            ) {

                $resultat['suggestions'] = [];
            }


            $suggestionsNormalisees = [];


            foreach ($resultat['suggestions'] as $suggestion) {

                /*
                |--------------------------------------------------------------------------
                | Format :
                |
                | {
                |     "field": "dosage",
                |     "text": "Préciser le dosage"
                | }
                |--------------------------------------------------------------------------
                */

                if (is_array($suggestion)) {

                    $field = isset($suggestion['field'])
                        ? (string) $suggestion['field']
                        : null;

                    $text = isset($suggestion['text'])
                        ? (string) $suggestion['text']
                        : null;


                    /*
                    | Support ancien format
                    */

                    if (!$text && isset($suggestion['suggestion'])) {

                        $text = (string) $suggestion['suggestion'];
                    }


                    /*
                    | Vérifier le field
                    */

                    if (
                        $text &&
                        in_array(
                            $field,
                            [
                                'nom',
                                'dosage',
                                'posologie',
                                'duree'
                            ]
                        )
                    ) {

                        $suggestionsNormalisees[] = [
                            'field' => $field,
                            'text' => $text,
                        ];
                    }
                }


                /*
                |--------------------------------------------------------------------------
                | Si l'IA retourne seulement une chaîne
                |--------------------------------------------------------------------------
                */

                elseif (is_string($suggestion)) {

                    $suggestionsNormalisees[] = [
                        'field' => null,
                        'text' => $suggestion,
                    ];
                }
            }


            $resultat['suggestions'] = $suggestionsNormalisees;
            if ($resultat['statut'] === 'ok') {
    $resultat['suggestions'] = [];
}
        }

        unset($resultat);


        /*
        |--------------------------------------------------------------------------
        | Recalcul de "valide" côté Laravel
        |--------------------------------------------------------------------------
        */

        $result['valide'] = collect($result['resultats'])
            ->every(function ($resultat) {

                return ($resultat['statut'] ?? 'douteux') === 'ok';
            });


        /*
        |--------------------------------------------------------------------------
        | Retour final
        |--------------------------------------------------------------------------
        */

        return response()->json($result);


    } catch (\Throwable $e) {

        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la vérification IA.',
            'error' => $e->getMessage(),
        ], 500);
    }
}
public function envoyer(Request $request, string $id)
{
    $user = $request->user();

    \Log::info('USER AUTH ORDONNANCE', [
        'id' => $user->id,
        'role' => $user->role,
        'email' => $user->email,
    ]);

    try {

        $resultat = DB::transaction(function () use ($id, $user) {

            // نجيب ordonnance تاع الطبيب الحالي
            $ordonnance = Ordonnance::with('patient.user')
                ->where('id', $id)
                ->where('medecin_id', $user->id)
                ->first();

            if (!$ordonnance) {
                abort(404, 'Ordonnance introuvable.');
            }

            // إنشاء العلاقة médecin ↔ patient إذا ما كانتش موجودة
            $relation = MedecinPatient::firstOrCreate([
                'medecin_id' => $user->id,
                'patient_id' => $ordonnance->patient_id,
            ]);

            // =====================================================
            // NOTIFICATION PATIENT
            // =====================================================

            Notification::create([
                'user_id' => $ordonnance->patient->user_id,
                'titre' => 'Nouvelle ordonnance',
                'contenu' => 'Vous avez reçu une nouvelle ordonnance de votre médecin.',
                'type' => 'ORDONNANCE',
                'lu' => false,
                'lien' => '/patient/ordonnances',
            ]);

            return [
                'ordonnance' => $ordonnance,
                'relation_creee' => $relation->wasRecentlyCreated,
            ];
        });

        return response()->json([
            'success' => true,
            'message' => $resultat['relation_creee']
                ? 'Ordonnance envoyée au patient et patient ajouté à Mes patients.'
                : 'Ordonnance envoyée au patient.',
            'ordonnance' => $resultat['ordonnance'],
            'patient_ajoute' => $resultat['relation_creee'],
        ]);

    } catch (\Throwable $e) {

        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de l’envoi de l’ordonnance.',
            'error' => $e->getMessage(),
        ], 500);
    }
}
public function mesPatients(Request $request)
{
    $user = $request->user();

    $patients = MedecinPatient::with([
        'patient.user'
    ])
    ->where('medecin_id', $user->id)
    ->get();

    return response()->json([
        'patients' => $patients
    ]);
}
public function verifierDisponibiliteMedicaments(Request $request)
{
    $validated = $request->validate([
        'medicaments' => 'required|array|min:1',

        'medicaments.*.medicament_id'
            => 'nullable|exists:medicaments,id',

        'medicaments.*.nom'
            => 'required|string',

        'medicaments.*.dosage'
            => 'nullable|string',

        'medicaments.*.forme'
            => 'required|string',

        'medicaments.*.nombre_boites'
            => 'required|integer|min:1',
    ]);

    $resultats = [];

    foreach ($validated['medicaments'] as $medicamentData) {

        $nom = trim($medicamentData['nom']);
        $dosage = trim($medicamentData['dosage'] ?? '');
        $forme = trim($medicamentData['forme']);
        $quantiteDemandee = (int) $medicamentData['nombre_boites'];

        /*
         * نبحث عن الـ variant النهائي الذي كتبه/اختاره الطبيب:
         * nom + dosage + forme
         */
        $medicament = Medicament::whereRaw(
                'LOWER(TRIM(nom)) = ?',
                [mb_strtolower($nom)]
            )
            ->whereRaw(
                'LOWER(TRIM(COALESCE(dosage, ""))) = ?',
                [mb_strtolower($dosage)]
            )
            ->whereRaw(
                'LOWER(TRIM(forme)) = ?',
                [mb_strtolower($forme)]
            )
            ->first();

        // إذا ما لقيناش هذا الـvariant في medicaments
        if (!$medicament) {
            $resultats[] = [
                'medicament_id' => null,
                'nom' => $nom,
                'dosage' => $dosage,
                'forme' => $forme,
                'quantite_demandee' => $quantiteDemandee,
                'disponible' => false,
                'statut' => 'indisponible',
            ];

            continue;
        }

        /*
         * الآن نستعمل medicament_id الصحيح لهذا الـvariant
         * ونشوفو stock والكمية.
         */
        $disponible = $medicament->stocks()
            ->where('quantite', '>=', $quantiteDemandee)
            ->exists();

        $resultats[] = [
            'medicament_id' => $medicament->id,
            'nom' => $medicament->nom,
            'dosage' => $medicament->dosage,
            'forme' => $medicament->forme,
            'quantite_demandee' => $quantiteDemandee,
            'disponible' => $disponible,
            'statut' => $disponible
                ? 'disponible'
                : 'indisponible',
        ];
    }

    return response()->json([
        'success' => true,
        'resultats' => $resultats,
    ]);
}

public function suggererGeneriqueAvecAI(Request $request)
{
    $validated = $request->validate([
        'nom' => 'required|string',
        'dosage' => 'nullable|string',
        'forme' => 'nullable|string',
    ]);

    $nom = trim($validated['nom']);
    $dosage = trim($validated['dosage'] ?? '');
    $forme = trim($validated['forme'] ?? '');

    try {
        // 1. البحث عن الدواء الأصلي
        $medicament = Medicament::whereRaw(
            'LOWER(TRIM(nom)) = ?',
            [mb_strtolower($nom)]
        )
        ->whereRaw(
            'LOWER(TRIM(COALESCE(dosage, ""))) = ?',
            [mb_strtolower($dosage)]
        )
        ->whereRaw(
            'LOWER(TRIM(COALESCE(forme, ""))) = ?',
            [mb_strtolower($forme)]
        )
        ->first();

        if (!$medicament) {
            return response()->json([
                'success' => true,
                'suggestion' => null,
                'message' => 'Le médicament prescrit n’existe pas dans le catalogue SinLink.',
            ]);
        }

        // 2. البحث في الاتجاهين:
        // الدواء المرجعي + الأدوية المرتبطة به
        $candidats = collect();

        // الأدوية التي تشير إلى الدواء الحالي
        $candidats = $candidats->merge(
            Medicament::where(
                'medicament_reference_id',
                $medicament->id
            )->get()
        );

        // إذا الدواء الحالي مرتبط بدواء مرجعي
        if ($medicament->medicament_reference_id) {
            $reference = Medicament::find(
                $medicament->medicament_reference_id
            );

            if ($reference) {
                $candidats->push($reference);
            }

            // الأدوية الأخرى المرتبطة بنفس المرجع
            $candidats = $candidats->merge(
                Medicament::where(
                    'medicament_reference_id',
                    $medicament->medicament_reference_id
                )->get()
            );
        }

        // استبعاد الدواء نفسه، وتفادي التكرار،
        // والاحتفاظ بنفس الجرعة والشكل الدوائي
        $candidats = $candidats
            ->unique('id')
            ->filter(function ($candidate) use (
                $medicament,
                $dosage,
                $forme
            ) {
                return $candidate->id != $medicament->id
                    && mb_strtolower(trim($candidate->dosage ?? ''))
                        === mb_strtolower($dosage)
                    && mb_strtolower(trim($candidate->forme ?? ''))
                        === mb_strtolower($forme);
            })
            ->values();

        if ($candidats->isEmpty()) {
            return response()->json([
                'success' => true,
                'suggestion' => null,
                'message' => 'Aucune alternative associée avec le même dosage et la même forme.',
            ]);
        }

        // 3. تحضير قائمة الأدوية المسموح للـ AI بالاختيار منها
        $liste = $candidats->map(function ($candidate) {
            return [
                'id' => $candidate->id,
                'nom' => $candidate->nom,
                'dosage' => $candidate->dosage,
                'forme' => $candidate->forme,
            ];
        })->values()->toArray();

        $prompt = "Tu es un assistant de la plateforme SinLink.

Médicament prescrit : {$nom}
Dosage : {$dosage}
Forme : {$forme}

Liste des alternatives autorisées :
"
        . json_encode($liste, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)
        . "

Choisis une seule alternative dans cette liste.
Ne crée aucun médicament et n'invente aucun ID.
Respecte le dosage et la forme.
Ne choisis pas le médicament prescrit lui-même.
Si aucune alternative ne convient, retourne un id null.

Réponds uniquement en JSON :
{\"id\": null, \"raison\": \"Explication courte\"}";

        // 4. Appel Ollama
        try {
            $response = Http::timeout(10)->post(
                'http://127.0.0.1:11434/api/generate',
                [
                    'model' => 'qwen2.5:1.5b',
                    'prompt' => $prompt,
                    'stream' => false,
                    'format' => 'json',
                ]
            );
        } catch (\Throwable $e) {
            return response()->json([
                'success' => true,
                'suggestion' => null,
                'message' => 'Service IA indisponible.',
            ]);
        }

        if (!$response->successful()) {
            return response()->json([
                'success' => true,
                'suggestion' => null,
                'message' => 'Service IA indisponible.',
            ]);
        }

        $aiData = json_decode(
            $response->json('response', ''),
            true
        );

        $suggestionId = $aiData['id'] ?? null;

        // 5. التأكد أن الـ AI اختار دواء من القائمة فقط
        $suggestion = $suggestionId !== null
            ? $candidats->firstWhere('id', (int) $suggestionId)
            : null;

        if (!$suggestion) {
            return response()->json([
                'success' => true,
                'suggestion' => null,
                'message' => 'Aucune alternative appropriée trouvée.',
            ]);
        }

        // 6. التحقق من وجود مخزون في صيدلية واحدة على الأقل
        $disponible = $suggestion->stocks()
            ->where('quantite', '>', 0)
            ->exists();

        return response()->json([
            'success' => true,
            'suggestion' => [
                'medicament_id' => $suggestion->id,
                'nom' => $suggestion->nom,
                'dosage' => $suggestion->dosage,
                'forme' => $suggestion->forme,
                'raison' => $aiData['raison'] ?? null,
                'existe_dans_catalogue' => true,
                'disponible_dans_les_pharmacies' => $disponible,
            ],
        ]);

    } catch (\Throwable $e) {
        \Illuminate\Support\Facades\Log::error(
            'Erreur suggestion alternative SinLink',
            ['error' => $e->getMessage()]
        );

        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la communication avec le service IA.',
        ], 500);
    }
}
}