<?php

namespace App\Http\Controllers;

use App\Models\AnalyseMedicale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AnalyseMedicaleController extends Controller
{
    // Envoyer une analyse médicale
    public function store(Request $request)
    {
        $user = $request->user();

        $patient = $user->patient;

        if (!$patient) {
            return response()->json([
                'message' => 'Compte patient introuvable.'
            ], 403);
        }

        $request->validate([
            'medecin_id' => 'required|integer|exists:users,id',
            'fichier' => 'required|file|mimes:jpg,jpeg,png,webp,pdf|max:10240',
        ]);

        $medecin = \App\Models\User::where('id', $request->medecin_id)
            ->where('role', 'MEDECIN')
            ->first();

        if (!$medecin || !$medecin->medecin) {
            return response()->json([
                'message' => 'Médecin introuvable.'
            ], 404);
        }

        $fichier = $request->file('fichier');
        $chemin = $fichier->store('analyses', 'public');

        $analyse = AnalyseMedicale::create([
            'patient_id' => $patient->id,
            'medecin_id' => $medecin->id,
            'nom_fichier' => $fichier->getClientOriginalName(),
            'chemin_fichier' => $chemin,
            'type_fichier' => $fichier->getMimeType(),
            'statut' => 'ENVOYEE',
        ]);

        return response()->json([
            'message' => 'Analyse envoyée avec succès.',
            'analyse' => $analyse,
            'url' => asset('storage/' . $chemin),
        ], 201);
    }

    // Historique des analyses du patient
    public function indexPatient(Request $request)
    {
        $patient = $request->user()->patient;

        if (!$patient) {
            return response()->json([
                'message' => 'Compte patient introuvable.'
            ], 403);
        }

      $analyses = AnalyseMedicale::where('patient_id', $patient->id)
    ->with('medecin')
    ->orderByDesc('date_envoi')
    ->get();

        return response()->json($analyses);
    }

    // Analyses reçues par le médecin
    public function indexMedecin(Request $request)
    {
        $user = $request->user();

        if (!$user->medecin) {
            return response()->json([
                'message' => 'Compte médecin introuvable.'
            ], 403);
        }

        $analyses = AnalyseMedicale::where('medecin_id', $user->id)
            ->with('patient.user')
            ->orderByDesc('date_envoi')
            ->get();

        return response()->json($analyses);
    }
}

