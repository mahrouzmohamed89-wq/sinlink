<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Patient;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class PatientRegisterController extends Controller
{
    public function register(Request $request)
    {
        // =========================
        // VALIDATION
        // =========================

        $validator = Validator::make($request->all(), [

            'nom' => [
                'required',
                'string',
                'max:255',
            ],

            'prenom' => [
                'required',
                'string',
                'max:255',
            ],

            'date_naissance' => [
                'required',
                'date',
            ],

            'sexe' => [
                'required',
                'in:Homme,Femme',
            ],

            'telephone' => [
                'required',
                'digits:10',
                'regex:/^[0-9]+$/',
                'unique:users,telephone',
            ],

            'email' => [
                'required',
                'email',
                'max:255',
                'unique:users,email',
            ],

            'adresse' => [
                'required',
                'string',
                'max:255',
            ],

            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
            ],

            'groupe_sanguin' => [
                'nullable',
                'in:A+,A-,B+,B-,AB+,AB-,O+,O-',
            ],

            'allergies' => [
                'nullable',
                'string',
            ],

            'maladies_chroniques' => [
                'nullable',
                'string',
            ],
        ]);

        // =========================
        // VALIDATION ERROR
        // =========================

        if ($validator->fails()) {

            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation.',
                'errors' => $validator->errors(),
            ], 422);
        }

        // =========================
        // CREATE USER + PATIENT
        // =========================

        try {

            $result = DB::transaction(function () use ($request) {

                // -------------------------
                // Conversion sexe
                // -------------------------

                $sexPatient = $request->sexe === 'Homme'
                    ? 'male'
                    : 'female';

                // -------------------------
                // CREATE USER
                // -------------------------

                $user = User::create([
                    'nom' => $request->nom,
                    'prenom' => $request->prenom,
                    'email' => $request->email,

                    'password' => $request->password,

                    'date_naissance' => $request->date_naissance,

                    'sexe' => $request->sexe,

                    'telephone' => $request->telephone,

                    'adresse' => $request->adresse,

                    'role' => 'PATIENT',

                    'statut' => 'ACTIF',

                    'photo' => null,

                    'derniere_connexion' => null,
                ]);

                // -------------------------
                // CREATE PATIENT
                // -------------------------

                $patient = Patient::create([
                    'user_id' => $user->id,

                    'groupe_sanguin' =>
                        $request->groupe_sanguin,

                    'allergies' =>
                        $request->allergies,

                    'maladies_chroniques' =>
                        $request->maladies_chroniques,

                    'sex' => $sexPatient,
                ]);

                // -------------------------
                // FIND ADMIN
                // -------------------------

                $admin = User::where('role', 'ADMIN')->first();

                // -------------------------
                // CREATE NOTIFICATION
                // -------------------------

                if ($admin) {

                    Notification::create([
                        'user_id' => $admin->id,

                        'titre' =>
                            'Nouveau patient inscrit',

                        'contenu' =>
                            $user->prenom . ' ' .
                            $user->nom .
                            ' vient de créer un nouveau compte patient.',

                        'type' =>
                            'SYSTEME',

                        'lu' => false,

                        'lien' =>
                            '/admin/patients',
                    ]);
                }

                return [
                    'user' => $user,
                    'patient' => $patient,
                ];
            });

            // =========================
            // SUCCESS
            // =========================

            return response()->json([
                'success' => true,

                'message' =>
                    'Compte patient créé avec succès.',

                'user' =>
                    $result['user'],

                'patient' =>
                    $result['patient'],

            ], 201);

        } catch (\Exception $e) {

            // =========================
            // ERROR
            // =========================

            return response()->json([
                'success' => false,

                'message' =>
                    'Une erreur est survenue lors de la création du compte.',

                'error' =>
                    $e->getMessage(),

            ], 500);
        }
    }
}