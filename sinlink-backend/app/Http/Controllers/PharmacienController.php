<?php

namespace App\Http\Controllers;

use App\Models\Pharmacien;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Hash;
use App\Models\Notification;
class PharmacienController extends Controller
{
    public function profile(Request $request)
{
    $pharmacien = Pharmacien::with([
        'user',
        'pharmacie',
    ])->where('user_id', $request->user()->id)->first();

    if (!$pharmacien) {
        return response()->json([
            'message' => 'Pharmacien introuvable',
        ], 404);
    }

    return response()->json([
        'pharmacien' => $pharmacien,
    ]);
}
    /*
    |--------------------------------------------------------------------------
    | INDEX
    |--------------------------------------------------------------------------
    | Retourne tous les pharmaciens avec:
    | - user
    | - pharmacie
    | - informations de la pharmacie demandée
    |--------------------------------------------------------------------------
    */

    public function index()
    {
        $pharmaciens = Pharmacien::with([
            'user',
            'pharmacie',
        ])->get();

        return response()->json([
            'pharmaciens' => $pharmaciens,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | SHOW
    |--------------------------------------------------------------------------
    */

    public function show(string $userId)
    {
        $pharmacien = Pharmacien::with([
            'user',
            'pharmacie',
        ])->where('user_id', $userId)->first();

        if (!$pharmacien) {
            return response()->json([
                'message' => 'Pharmacien introuvable',
            ], 404);
        }

        return response()->json([
            'pharmacien' => $pharmacien,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | STORE
    |--------------------------------------------------------------------------
    | Création d'un pharmacien
    |--------------------------------------------------------------------------
    */

   public function store(Request $request)
{
    $validated = $request->validate([
        // =========================
        // INFORMATIONS UTILISATEUR
        // =========================
        'nom' => 'required|string|max:255',
        'prenom' => 'required|string|max:255',
        'date_naissance' => 'required|date',
        'sexe' => 'required|in:Homme,Femme',
        'telephone' => 'required|string|max:20|unique:users,telephone',
        'email' => 'required|email|max:255|unique:users,email',
        'adresse' => 'required|string|max:255',

        'password' => 'required|string|min:8',
        'password_confirmation' => 'required|same:password',

        // =========================
        // INFORMATIONS PHARMACIEN
        // =========================
        'numero_agrement' => [
            'required',
            'string',
            'max:255',
            'unique:pharmaciens,numero_agrement',
        ],

        'document_professionnel' => [
            'required',
            'file',
            'mimes:pdf',
            'max:5120',
        ],

        // =========================
        // INFORMATIONS PHARMACIE
        // =========================
        'nom_pharmacie_demande' => [
            'required',
            'string',
            'max:150',
        ],

        'adresse_pharmacie' => [
            'required',
            'string',
            'max:255',
        ],

        'telephone_pharmacie' => [
            'required',
            'string',
            'max:255',
        ],

        'latitude' => ['nullable', 'numeric', 'between:-90,90'],
        'longitude' => ['nullable', 'numeric', 'between:-180,180'],
    ]);

    // =========================
    // 1️⃣ CRÉER LE USER
    // =========================

    $user = User::create([
        'nom' => $validated['nom'],
        'prenom' => $validated['prenom'],
        'date_naissance' => $validated['date_naissance'],
        'sexe' => $validated['sexe'],
        'telephone' => $validated['telephone'],
        'email' => $validated['email'],
        'adresse' => $validated['adresse'],
        'password' => $validated['password'],

        'role' => 'PHARMACIEN',
        'statut' => 'EN_ATTENTE',
    ]);

    // =========================
    // 2️⃣ SAUVEGARDER LE DOCUMENT
    // =========================

    $documentPath = null;

    if ($request->hasFile('document_professionnel')) {
        $documentPath = $request
            ->file('document_professionnel')
            ->store('documents/pharmaciens', 'public');
    }

    // =========================
    // 3️⃣ CRÉER LA PHARMACIE
    // =========================

    $pharmacie = \App\Models\Pharmacie::create([
        'nom' => $validated['nom_pharmacie_demande'],
        'adresse' => $validated['adresse_pharmacie'],
        'telephone' => $validated['telephone_pharmacie'],
        'email' => $validated['email'],
        'latitude' => $validated['latitude'] ?? null,
        'longitude' => $validated['longitude'] ?? null,
    ]);

    // =========================
    // 4️⃣ CRÉER LE PHARMACIEN
    // =========================

    $pharmacien = Pharmacien::create([
        'user_id' => $user->id,
        'pharmacie_id' => $pharmacie->id,
        'numero_agrement' => $validated['numero_agrement'],
        'document_professionnel' => $documentPath,
    ]);
// =========================
// NOTIFICATION ADMIN
// =========================

$admin = User::where('role', 'ADMIN')->first();

if ($admin) {
    Notification::create([
        'user_id' => $admin->id,

        'titre' => 'Nouvelle demande pharmacien',

        'contenu' =>
            $user->prenom . ' ' .
            $user->nom .
            ' vient de soumettre une demande d’inscription pharmacien.',

        'type' => 'SYSTEME',

        'lu' => false,

        'lien' => '/admin/pharmaciens',
    ]);
}
    // =========================
    // 5️⃣ CHARGER LES RELATIONS
    // =========================

    $pharmacien->load([
        'user',
        'pharmacie',
    ]);

    // =========================
    // 6️⃣ RÉPONSE
    // =========================

    return response()->json([
        'message' => 'Pharmacien et pharmacie créés avec succès',
        'pharmacien' => $pharmacien,
    ], 201);
}
    /*
    |--------------------------------------------------------------------------
    | UPDATE
    |--------------------------------------------------------------------------
    */

    public function update(Request $request, string $userId)
    {
        $pharmacien = Pharmacien::where(
            'user_id',
            $userId
        )->first();

        if (!$pharmacien) {
            return response()->json([
                'message' => 'Pharmacien introuvable',
            ], 404);
        }

        $validated = $request->validate([
            'pharmacie_id' => [
                'nullable',
                'exists:pharmacies,id',
            ],

            'numero_agrement' => [
                'sometimes',
                'string',
                'max:255',
                'unique:pharmaciens,numero_agrement,' . $userId . ',user_id',
            ],

            'nom_pharmacie_demande' => [
                'nullable',
                'string',
                'max:150',
            ],

            'adresse_pharmacie_demande' => [
                'nullable',
                'string',
                'max:255',
            ],

            'telephone_pharmacie_demande' => [
                'nullable',
                'string',
                'max:255',
            ],

            'document_professionnel' => [
                'nullable',
                'file',
                'mimes:pdf',
                'max:5120',
            ],
        ]);

        /*
        |--------------------------------------------------------------------------
        | Nouveau document
        |--------------------------------------------------------------------------
        */

        if ($request->hasFile('document_professionnel')) {

            if (
                $pharmacien->document_professionnel &&
                Storage::disk('public')->exists(
                    $pharmacien->document_professionnel
                )
            ) {
                Storage::disk('public')->delete(
                    $pharmacien->document_professionnel
                );
            }

            $validated['document_professionnel'] =
                $request->file('document_professionnel')
                    ->store('documents/pharmaciens', 'public');
        }

        $pharmacien->update($validated);

        $pharmacien->load([
            'user',
            'pharmacie',
        ]);

        return response()->json([
            'message' => 'Pharmacien modifié avec succès',
            'pharmacien' => $pharmacien,
        ]);
    }
    public function updateProfile(Request $request)
{
    $user = $request->user();

    if (!$user) {
        return response()->json([
            'message' => 'Utilisateur non authentifié',
        ], 401);
    }

    $pharmacien = Pharmacien::with('pharmacie')
        ->where('user_id', $user->id)
        ->first();

    if (!$pharmacien) {
        return response()->json([
            'message' => 'Pharmacien introuvable',
        ], 404);
    }

    $validated = $request->validate([
        // User
        'nom' => 'sometimes|string|max:255',
        'prenom' => 'sometimes|string|max:255',
        'telephone' => 'sometimes|string|max:20|unique:users,telephone,' . $user->id,
        'email' => 'sometimes|email|max:255|unique:users,email,' . $user->id,
        'adresse' => 'sometimes|string|max:255',

        // Photo
        'photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',

        // Pharmacie
        'pharmacie_nom' => 'sometimes|string|max:255',
        'pharmacie_adresse' => 'sometimes|string|max:255',
        'pharmacie_telephone' => 'sometimes|string|max:255',
        'pharmacie_horaires' => 'nullable|string|max:255',
    ]);

    // =========================
    // 1️⃣ MODIFIER USER
    // =========================

    $user->update([
        'nom' => $validated['nom'] ?? $user->nom,
        'prenom' => $validated['prenom'] ?? $user->prenom,
        'telephone' => $validated['telephone'] ?? $user->telephone,
        'email' => $validated['email'] ?? $user->email,
        'adresse' => $validated['adresse'] ?? $user->adresse,
    ]);

    // =========================
    // 2️⃣ PHOTO
    // =========================

    if ($request->hasFile('photo')) {

        if (
            $user->photo &&
            Storage::disk('public')->exists($user->photo)
        ) {
            Storage::disk('public')->delete($user->photo);
        }

        $user->photo = $request
            ->file('photo')
            ->store('photos/users', 'public');

        $user->save();
    }

    // =========================
    // 3️⃣ MODIFIER PHARMACIE
    // =========================

    if ($pharmacien->pharmacie) {

        $pharmacien->pharmacie->update([
            'nom' => $validated['pharmacie_nom']
                ?? $pharmacien->pharmacie->nom,

            'adresse' => $validated['pharmacie_adresse']
                ?? $pharmacien->pharmacie->adresse,

            'telephone' => $validated['pharmacie_telephone']
                ?? $pharmacien->pharmacie->telephone,

            'horaires' => $validated['pharmacie_horaires']
                ?? $pharmacien->pharmacie->horaires,
        ]);
    }

    // =========================
    // 4️⃣ RECHARGER
    // =========================

    $pharmacien->load([
        'user',
        'pharmacie',
    ]);

    return response()->json([
        'message' => 'Profil pharmacien modifié avec succès',
        'pharmacien' => $pharmacien,
    ]);
}

    /*
    |--------------------------------------------------------------------------
    | UPDATE STATUS
    |--------------------------------------------------------------------------
    | Admin accepte/refuse le compte pharmacien
    |--------------------------------------------------------------------------
    */

    public function updateStatus(
        Request $request,
        string $userId
    ) {
        $request->validate([
            'statut' => [
                'required',
                'in:EN_ATTENTE,ACTIF,REFUSE,SUSPENDU',
            ],
        ]);

        $pharmacien = Pharmacien::with('user')
            ->where('user_id', $userId)
            ->first();

        if (!$pharmacien) {
            return response()->json([
                'message' => 'Pharmacien introuvable',
            ], 404);
        }

        if (!$pharmacien->user) {
            return response()->json([
                'message' => 'Utilisateur du pharmacien introuvable',
            ], 404);
        }

        /*
        |--------------------------------------------------------------------------
        | IMPORTANT
        |--------------------------------------------------------------------------
        | On change seulement le statut.
        |
        | pharmacie_id reste NULL tant que l'admin
        | n'a pas confirmé la pharmacie.
        |--------------------------------------------------------------------------
        */

        $pharmacien->user->statut = $request->statut;
        $pharmacien->user->save();

        $pharmacien->load([
            'user',
            'pharmacie',
        ]);

        return response()->json([
            'message' => 'Statut du pharmacien mis à jour avec succès',
            'pharmacien' => $pharmacien,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | CONFIRMER UNE PHARMACIE
    |--------------------------------------------------------------------------
    | Cette méthode sera utilisée après vérification Google Maps.
    |
    | Elle:
    | 1. crée la pharmacie
    | 2. lie pharmacie_id au pharmacien
    |
    | Le compte du pharmacien n'est PAS automatiquement activé.
    |--------------------------------------------------------------------------
    */

    public function confirmerPharmacie(
        Request $request,
        string $userId
    ) {
       $pharmacien = Pharmacien::with([
    'user',
    'pharmacie',
])->where(
    'user_id',
    $userId
)->first();

        if (!$pharmacien) {
            return response()->json([
                'message' => 'Pharmacien introuvable',
            ], 404);
        }

        if ($pharmacien->pharmacie_id) {
            return response()->json([
                'message' => 'Une pharmacie est déjà associée à ce pharmacien.',
            ], 422);
        }

        $validated = $request->validate([
            'nom' => 'required|string|max:255',

            'adresse' => 'required|string|max:255',

            'telephone' => 'required|string|max:255|unique:pharmacies,telephone',

            'email' => 'nullable|email|max:255|unique:pharmacies,email',

            'latitude' => 'nullable|numeric',

            'longitude' => 'nullable|numeric',

            'horaires' => 'nullable|string|max:255',

            'photo' => 'nullable|string|max:255',

            'est_garde' => 'nullable|boolean',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Création de la pharmacie
        |--------------------------------------------------------------------------
        */

        $pharmacie = \App\Models\Pharmacie::create(
            $validated
        );

        /*
        |--------------------------------------------------------------------------
        | Liaison avec le pharmacien
        |--------------------------------------------------------------------------
        */

        $pharmacien->pharmacie_id = $pharmacie->id;
        $pharmacien->save();

        /*
        |--------------------------------------------------------------------------
        | Retour
        |--------------------------------------------------------------------------
        */

        $pharmacien->load([
            'user',
            'pharmacie',
        ]);

        return response()->json([
            'message' => 'Pharmacie confirmée et associée au pharmacien avec succès',

            'pharmacie' => $pharmacie,

            'pharmacien' => $pharmacien,
        ], 200);
    }

    /*
    |--------------------------------------------------------------------------
    | DESTROY
    |--------------------------------------------------------------------------
    */

    public function destroy(string $userId)
    {
        $pharmacien = Pharmacien::where(
            'user_id',
            $userId
        )->first();

        if (!$pharmacien) {
            return response()->json([
                'message' => 'Pharmacien introuvable',
            ], 404);
        }

        /*
        |--------------------------------------------------------------------------
        | Supprimer le document
        |--------------------------------------------------------------------------
        */

        if (
            $pharmacien->document_professionnel &&
            Storage::disk('public')->exists(
                $pharmacien->document_professionnel
            )
        ) {
            Storage::disk('public')->delete(
                $pharmacien->document_professionnel
            );
        }

        $pharmacien->delete();

        return response()->json([
            'message' => 'Pharmacien supprimé avec succès',
        ]);
    }
    public function updatePassword(Request $request)
{
    $user = $request->user();

    if (!$user) {
        return response()->json([
            'message' => 'Utilisateur non authentifié',
        ], 401);
    }

    $validated = $request->validate([
        'current_password' => 'required|string',
        'new_password' => 'required|string|min:8|confirmed',
    ]);

    if (!Hash::check(
        $validated['current_password'],
        $user->password
    )) {
        return response()->json([
            'message' => 'Mot de passe actuel incorrect',
        ], 422);
    }

    $user->password = $validated['new_password'];
    $user->save();

    return response()->json([
        'message' => 'Mot de passe modifié avec succès',
    ]);
}
}

