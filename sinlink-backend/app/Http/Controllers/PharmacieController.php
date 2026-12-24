<?php

namespace App\Http\Controllers;

use App\Models\Pharmacie;
use App\Models\Pharmacien;
use Illuminate\Http\Request;

class PharmacieController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | INDEX
    |--------------------------------------------------------------------------
    | يرجع:
    | 1. الصيدليات الموجودة فعلياً في table pharmacies
    | 2. الصيدليات التي طلبها الصيادلة ولم يتم ربطها بعد
    |--------------------------------------------------------------------------
    */

    public function index()
    {
        /*
        |--------------------------------------------------------------------------
        | Pharmacies existantes
        |--------------------------------------------------------------------------
        */

        $pharmacies = Pharmacie::with([
            'pharmaciens.user'
        ])->get();

        /*
        |--------------------------------------------------------------------------
        | Pharmacies demandées par les pharmaciens
        |--------------------------------------------------------------------------
        |
        | pharmacie_id = NULL
        |
        */

        $demandes = Pharmacien::with([
            'user'
        ])
        ->whereNull('pharmacie_id')
        ->whereNotNull('nom_pharmacie_demande')
        ->get();

        /*
        |--------------------------------------------------------------------------
        | Ajouter les pharmacies demandées à la liste
        |--------------------------------------------------------------------------
        */

        $pharmaciesDemandees = $demandes->map(function ($pharmacien) {

            return [
                'id' => 'demande_' . $pharmacien->user_id,

                'nom' => $pharmacien->nom_pharmacie_demande,

                'adresse' => $pharmacien->adresse_pharmacie_demande,

                'telephone' => $pharmacien->telephone_pharmacie_demande,

                'email' => null,

                'latitude' => null,

                'longitude' => null,

                'horaires' => null,

                'photo' => null,

                'est_garde' => false,

                'created_at' => $pharmacien->created_at,

                'updated_at' => $pharmacien->updated_at,

                /*
                |--------------------------------------------------------------------------
                | Information importante
                |--------------------------------------------------------------------------
                */

                'pharmacie_demandee' => true,

                'pharmacien_demandeur' => [
                    'user_id' => $pharmacien->user_id,

                    'nom' => $pharmacien->user?->nom,

                    'prenom' => $pharmacien->user?->prenom,

                    'telephone' => $pharmacien->user?->telephone,

                    'email' => $pharmacien->user?->email,
                ],
            ];
        });

        /*
        |--------------------------------------------------------------------------
        | Convertir les pharmacies normales
        |--------------------------------------------------------------------------
        */

        $pharmaciesExistantes = $pharmacies->map(function ($pharmacie) {

            return [
                'id' => $pharmacie->id,

                'nom' => $pharmacie->nom,

                'adresse' => $pharmacie->adresse,

                'telephone' => $pharmacie->telephone,

                'email' => $pharmacie->email,

                'latitude' => $pharmacie->latitude,

                'longitude' => $pharmacie->longitude,

                'horaires' => $pharmacie->horaires,

                'photo' => $pharmacie->photo,

                'est_garde' => $pharmacie->est_garde,

                'created_at' => $pharmacie->created_at,

                'updated_at' => $pharmacie->updated_at,

                'pharmacie_demandee' => false,

                'pharmaciens' => $pharmacie->pharmaciens,
            ];
        });

        /*
        |--------------------------------------------------------------------------
        | Fusion
        |--------------------------------------------------------------------------
        */

        $resultat = $pharmaciesExistantes
            ->concat($pharmaciesDemandees)
            ->values();

        return response()->json($resultat);
    }


    /*
    |--------------------------------------------------------------------------
    | STORE
    |--------------------------------------------------------------------------
    */

    public function store(Request $request)
    {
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

        $pharmacie = Pharmacie::create($validated);

        return response()->json([
            'message' => 'Pharmacie créée avec succès',

            'pharmacie' => $pharmacie,
        ], 201);
    }


    /*
    |--------------------------------------------------------------------------
    | SHOW
    |--------------------------------------------------------------------------
    */

    public function show(string $id)
    {
        $pharmacie = Pharmacie::with([
            'pharmaciens.user'
        ])->find($id);

        if (!$pharmacie) {

            return response()->json([
                'message' => 'Pharmacie introuvable'
            ], 404);
        }

        return response()->json($pharmacie);
    }


    /*
    |--------------------------------------------------------------------------
    | UPDATE
    |--------------------------------------------------------------------------
    */

    public function update(Request $request, string $id)
    {
        $pharmacie = Pharmacie::find($id);

        if (!$pharmacie) {

            return response()->json([
                'message' => 'Pharmacie introuvable'
            ], 404);
        }

        $validated = $request->validate([

            'nom' =>
                'sometimes|string|max:255',

            'adresse' =>
                'sometimes|string|max:255',

            'telephone' =>
                'sometimes|string|max:255|unique:pharmacies,telephone,' . $id,

            'email' =>
                'nullable|email|max:255|unique:pharmacies,email,' . $id,

            'latitude' =>
                'nullable|numeric',

            'longitude' =>
                'nullable|numeric',

            'horaires' =>
                'nullable|string|max:255',

            'photo' =>
                'nullable|string|max:255',

            'est_garde' =>
                'sometimes|boolean',
        ]);

        $pharmacie->update($validated);

        return response()->json([

            'message' =>
                'Pharmacie modifiée avec succès',

            'pharmacie' =>
                $pharmacie,

        ]);
    }

    public function updateLocation(Request $request)
{
    $user = $request->user();

    $pharmacien = Pharmacien::where(
        'user_id',
        $user->id
    )->first();

    if (!$pharmacien || !$pharmacien->pharmacie_id) {
        return response()->json([
            'message' => 'Pharmacie du pharmacien introuvable.'
        ], 404);
    }

    $validated = $request->validate([
        'latitude' => 'required|numeric|between:-90,90',
        'longitude' => 'required|numeric|between:-180,180',
    ]);

    $pharmacie = Pharmacie::find($pharmacien->pharmacie_id);

    if (!$pharmacie) {
        return response()->json([
            'message' => 'Pharmacie introuvable.'
        ], 404);
    }

    $pharmacie->update([
        'latitude' => $validated['latitude'],
        'longitude' => $validated['longitude'],
    ]);

    return response()->json([
        'message' => 'Localisation de la pharmacie enregistrée.',
        'pharmacie' => $pharmacie,
    ]);
}

    /*
    |--------------------------------------------------------------------------
    | DESTROY
    |--------------------------------------------------------------------------
    */

    public function destroy(string $id)
    {
        $pharmacie = Pharmacie::find($id);

        if (!$pharmacie) {

            return response()->json([
                'message' => 'Pharmacie introuvable'
            ], 404);
        }

        $pharmacie->delete();

        return response()->json([

            'message' =>
                'Pharmacie supprimée avec succès'

        ]);
    }
}