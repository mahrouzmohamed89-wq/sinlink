<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use App\Models\Ordonnance;
class PatientController extends Controller
{
    // =========================================================
    // AFFICHER TOUS LES PATIENTS
    // =========================================================

    public function index()
    {
        $patients = Patient::with('user')->get();

        return response()->json($patients);
    }

    // =========================================================
    // AFFICHER UN PATIENT
    // =========================================================

    public function show($id)
    {
        $patient = Patient::with('user')
            ->where('user_id', $id)
            ->first();

        if (!$patient) {
            return response()->json([
                'success' => false,
                'message' => 'Patient introuvable'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'patient' => $patient
        ]);
    }
    public function profile(Request $request)
{
    $user = $request->user();

    $patient = Patient::with('user')
        ->where('user_id', $user->id)
        ->first();

    if (!$patient) {
        return response()->json([
            'success' => false,
            'message' => 'Patient introuvable'
        ], 404);
    }

    return response()->json([
        'success' => true,
        'patient' => $patient
    ]);
}
public function updateLocation(Request $request)
{
    $user = $request->user();

    $patient = Patient::where('user_id', $user->id)->first();

    if (!$patient) {
        return response()->json([
            'message' => 'Patient introuvable'
        ], 404);
    }

    $validated = $request->validate([
        'latitude' => 'required|numeric|between:-90,90',
        'longitude' => 'required|numeric|between:-180,180',
    ]);

    $patient->update([
        'latitude' => $validated['latitude'],
        'longitude' => $validated['longitude'],
    ]);

    return response()->json([
        'message' => 'Position du patient enregistrée.',
        'patient' => $patient,
    ]);
}

    // =========================================================
    // CREER USER + PATIENT
    // =========================================================

    public function store(Request $request)
    {
        // =====================================================
        // VALIDATION
        // =====================================================

        $validated = $request->validate([
            'nom' => [
                'required',
                'string',
                'max:255'
            ],

            'prenom' => [
                'required',
                'string',
                'max:255'
            ],

            'date_naissance' => [
                'required',
                'date'
            ],

            'sexe' => [
                'required',
                Rule::in(['Homme', 'Femme'])
            ],

            'telephone' => [
                'required',
                'string',
                'digits:10',
                'unique:users,telephone'
            ],

            'email' => [
                'required',
                'email',
                'max:255',
                'unique:users,email'
            ],

            'adresse' => [
                'required',
                'string',
                'max:255'
            ],

            'password' => [
                'required',
                'string',
                'min:8'
            ],

            'password_confirmation' => [
                'required',
                'same:password'
            ],

            'groupe_sanguin' => [
                'nullable',
                'string',
                'max:5'
            ],

            'allergies' => [
                'nullable',
                'string'
            ],

            'maladies_chroniques' => [
                'nullable',
                'string'
            ],
        ]);

        // =====================================================
        // USER + PATIENT DANS UNE TRANSACTION
        // =====================================================

        try {

            $result = DB::transaction(function () use ($validated) {

                // =================================================
                // 1. CREER L'UTILISATEUR
                // =================================================

                $user = User::create([
                    'nom' => $validated['nom'],

                    'prenom' => $validated['prenom'],

                    'email' => $validated['email'],

                    'password' => Hash::make(
                        $validated['password']
                    ),

                    'date_naissance' =>
                        $validated['date_naissance'],

                    'sexe' =>
                        $validated['sexe'],

                    'telephone' =>
                        $validated['telephone'],

                    'adresse' =>
                        $validated['adresse'],

                    'role' => 'PATIENT',

                    'statut' => 'ACTIF',
                ]);

                // =================================================
                // 2. CREER LE PATIENT
                // =================================================
                // IMPORTANT :
                // La table patient utilise "utilisateur_id"
                // et non "user_id".

                $patient = Patient::create([
                   'user_id' => $user->id,

                    'groupe_sanguin' =>
                        $validated['groupe_sanguin'] ?? null,

                    'allergies' =>
                        $validated['allergies'] ?? null,

                    'maladies_chroniques' =>
                        $validated['maladies_chroniques'] ?? null,
                ]);

                // =================================================
                // 3. RETOURNER LES DEUX
                // =================================================

                return [
                    'user' => $user,
                    'patient' => $patient,
                ];
            });

            // =====================================================
            // SUCCESS
            // =====================================================

            return response()->json([
                'success' => true,

                'message' =>
                    'Votre compte a été créé avec succès.',

                'user' =>
                    $result['user'],

                'patient' =>
                    $result['patient'],

            ], 201);

        } catch (\Exception $e) {

            // =====================================================
            // ERREUR
            // =====================================================

            return response()->json([
                'success' => false,

                'message' =>
                    'Une erreur est survenue lors de la création du compte.',

                'error' =>
                    $e->getMessage(),

            ], 500);
        }
    }
    public function updateProfile(Request $request)
{
    $user = $request->user();

    $validated = $request->validate([
        'nom' => ['required', 'string', 'max:255'],
        'prenom' => ['required', 'string', 'max:255'],
        'email' => [
            'required',
            'email',
            'max:255',
            Rule::unique('users', 'email')->ignore($user->id),
        ],
        'telephone' => [
            'required',
            'string',
            'digits:10',
            Rule::unique('users', 'telephone')->ignore($user->id),
        ],
        'photo' => [
            'nullable',
            'image',
            'mimes:jpg,jpeg,png,webp',
            'max:5120',
        ],
    ]);

    try {
        DB::transaction(function () use ($request, $validated, $user) {

            $user->nom = $validated['nom'];
            $user->prenom = $validated['prenom'];
            $user->email = $validated['email'];
            $user->telephone = $validated['telephone'];

            if ($request->hasFile('photo')) {
                $path = $request->file('photo')->store(
                    'photos/patients',
                    'public'
                );

                $user->photo = $path;
            }

            $user->save();
        });

        $user->refresh();

        return response()->json([
            'success' => true,
            'message' => 'Profil modifié avec succès.',
            'user' => $user,
        ]);

    } catch (\Exception $e) {

        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la modification du profil.',
            'error' => $e->getMessage(),
        ], 500);
    }
}
public function updatePassword(Request $request)
{
    $user = $request->user();

    $validated = $request->validate([
        'current_password' => ['required', 'string'],
        'password' => ['required', 'string', 'min:8', 'confirmed'],
    ]);

    if (!Hash::check($validated['current_password'], $user->password)) {
        return response()->json([
            'success' => false,
            'message' => 'Le mot de passe actuel est incorrect.'
        ], 422);
    }

    $user->password = Hash::make($validated['password']);
    $user->save();

    return response()->json([
        'success' => true,
        'message' => 'Mot de passe modifié avec succès.'
    ]);
}
public function ordonnances(Request $request)
{
    $user = $request->user();

    $patient = Patient::where('user_id', $user->id)->first();

    if (!$patient) {
        return response()->json([
            'success' => false,
            'message' => 'Patient introuvable'
        ], 404);
    }

    $ordonnances = $patient->ordonnances()
        ->with([
            'medecin.user',
            'patient.user',
            'lignes.medicament'
        ])
        ->latest('date_prescription')
        ->get();

    return response()->json([
        'success' => true,
        'ordonnances' => $ordonnances
    ]);
}
public function lireOrdonnance(Request $request, $id)
{
    $user = $request->user();

    $patient = Patient::where('user_id', $user->id)->first();

    if (!$patient) {
        return response()->json([
            'success' => false,
            'message' => 'Patient introuvable'
        ], 404);
    }

    $ordonnance = Ordonnance::where('id', $id)
        ->where('patient_id', $patient->id)
        ->first();

    if (!$ordonnance) {
        return response()->json([
            'success' => false,
            'message' => 'Ordonnance introuvable'
        ], 404);
    }

    $ordonnance->update([
        'lue_par_patient' => true
    ]);

    return response()->json([
        'success' => true,
        'message' => 'Ordonnance marquée comme lue.',
    ]);
}


}