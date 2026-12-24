<?php

namespace App\Http\Controllers;

use App\Models\RendezVous;
use App\Models\Notification;
use App\Models\MedecinPatient;
use Illuminate\Http\Request;

class RendezVousController extends Controller
{
    // =========================================
    // PATIENT : Envoyer une demande de rendez-vous
    // =========================================

    public function store(Request $request)
    {
        $patient = $request->user()->patient;

        if (!$patient) {
            return response()->json([
                'message' => 'Profil patient introuvable'
            ], 404);
        }

        $validated = $request->validate([
            'medecin_id' => 'required|exists:medecins,user_id',
            'motif' => 'required|string|max:2000',
        ]);
// Vérifier si une demande active existe déjà
$demandeExistante = RendezVous::where('patient_id', $patient->id)
    ->where('medecin_id', $validated['medecin_id'])
    ->whereIn('statut', ['EN_ATTENTE', 'PROPOSE'])
    ->exists();

if ($demandeExistante) {
    return response()->json([
        'message' => 'Vous avez déjà une demande de rendez-vous en attente avec ce médecin.'
    ], 422);
}
        $rendezVous = RendezVous::create([
            'patient_id' => $patient->id,
            'medecin_id' => $validated['medecin_id'],
            'motif' => $validated['motif'],
            'statut' => 'EN_ATTENTE',
        ]);

        // Notification pour le médecin
        Notification::create([
            'user_id' => $rendezVous->medecin_id,
            'titre' => 'Nouvelle demande de rendez-vous',
            'contenu' => 'Un patient vous a envoyé une demande de rendez-vous.',
            'type' => 'RENDEZ_VOUS',
            'lu' => false,
        ]);

        return response()->json([
            'message' => 'Demande de rendez-vous envoyée avec succès',
            'rendez_vous' => $rendezVous
        ], 201);
    }


    // =========================================
    // PATIENT : Consulter ses rendez-vous
    // =========================================

    public function indexForPatient(Request $request)
    {
        $patient = $request->user()->patient;

        if (!$patient) {
            return response()->json([
                'message' => 'Profil patient introuvable'
            ], 404);
        }

        $rendezVous = RendezVous::with([
            'medecin.user'
        ])
        ->where('patient_id', $patient->id)
        ->orderByDesc('created_at')
        ->get();

        return response()->json([
            'rendez_vous' => $rendezVous
        ]);
    }


    // =========================================
    // MEDECIN : Consulter les demandes reçues
    // =========================================

    public function indexForMedecin(Request $request)
    {
        $medecin = $request->user()->medecin;

        if (!$medecin) {
            return response()->json([
                'message' => 'Profil médecin introuvable'
            ], 404);
        }

        $rendezVous = RendezVous::with([
            'patient.user'
        ])
        ->where('medecin_id', $medecin->user_id)
        ->orderByDesc('created_at')
        ->get();

        return response()->json([
            'rendez_vous' => $rendezVous
        ]);
    }


    // =========================================
    // MEDECIN : Proposer une date et une heure
    // =========================================

    public function proposer(Request $request, $id)
    {
        $medecin = $request->user()->medecin;

        if (!$medecin) {
            return response()->json([
                'message' => 'Profil médecin introuvable'
            ], 404);
        }

        $validated = $request->validate([
            'date_rdv' => 'required|date|after_or_equal:today',
            'heure_rdv' => 'required|date_format:H:i',
        ]);

        $rendezVous = RendezVous::where('id', $id)
            ->where('medecin_id', $medecin->user_id)
            ->first();

        if (!$rendezVous) {
            return response()->json([
                'message' => 'Demande introuvable'
            ], 404);
        }

        if ($rendezVous->statut !== 'EN_ATTENTE') {
            return response()->json([
                'message' => 'Cette demande ne peut plus être proposée'
            ], 422);
        }

      $rendezVous->update([
    'date_rdv' => $validated['date_rdv'],
    'heure_rdv' => $validated['heure_rdv'],
    'statut' => 'PROPOSE',
    'proposed_at' => now(),
]);

        // Ajouter le patient à la liste du médecin dès l'acceptation
        MedecinPatient::firstOrCreate([
            'medecin_id' => $medecin->user_id,
            'patient_id' => $rendezVous->patient_id,
        ]);

        // Notification pour le patient
        $patient = $rendezVous->patient;

        Notification::create([
            'user_id' => $patient->user_id,
            'titre' => 'Proposition de rendez-vous',
            'contenu' => 'Votre médecin vous a proposé une date et une heure. Veuillez confirmer votre rendez-vous.',
            'type' => 'RENDEZ_VOUS',
            'lu' => false,
        ]);

        return response()->json([
            'message' => 'Proposition envoyée au patient',
            'rendez_vous' => $rendezVous
        ]);
    }


    // =========================================
    // PATIENT : Confirmer le rendez-vous
    // =========================================

    public function confirmer(Request $request, $id)
    {
        $patient = $request->user()->patient;

        if (!$patient) {
            return response()->json([
                'message' => 'Profil patient introuvable'
            ], 404);
        }

        $rendezVous = RendezVous::where('id', $id)
            ->where('patient_id', $patient->id)
            ->first();

        if (!$rendezVous) {
            return response()->json([
                'message' => 'Rendez-vous introuvable'
            ], 404);
        }

        if ($rendezVous->statut !== 'PROPOSE') {
            return response()->json([
                'message' => 'Aucune proposition à confirmer'
            ], 422);
        }

        $rendezVous->update([
            'statut' => 'CONFIRME',
        ]);

        // Ajouter le patient à la liste du médecin
        MedecinPatient::firstOrCreate([
            'medecin_id' => $rendezVous->medecin_id,
            'patient_id' => $patient->id,
        ]);

        // Notification pour le médecin
        Notification::create([
            'user_id' => $rendezVous->medecin_id,
            'titre' => 'Rendez-vous confirmé',
            'contenu' => 'Le patient a confirmé le rendez-vous proposé.',
            'type' => 'RENDEZ_VOUS',
            'lu' => false,
        ]);

        return response()->json([
            'message' => 'Rendez-vous confirmé avec succès',
            'rendez_vous' => $rendezVous
        ]);
    }
public function annuler(Request $request, $id)
{
    $patient = $request->user()->patient;

    if (!$patient) {
        return response()->json([
            'message' => 'Profil patient introuvable'
        ], 404);
    }

    $rendezVous = RendezVous::where('id', $id)
        ->where('patient_id', $patient->id)
        ->first();

    if (!$rendezVous) {
        return response()->json([
            'message' => 'Rendez-vous introuvable'
        ], 404);
    }

    if ($rendezVous->statut !== 'PROPOSE') {
        return response()->json([
            'message' => 'Ce rendez-vous ne peut pas être annulé'
        ], 422);
    }

    $rendezVous->update([
        'statut' => 'ANNULE',
    ]);

    // Notification pour le médecin
    $nomPatient = $request->user()->name ?? 'Le patient';

    Notification::create([
        'user_id' => $rendezVous->medecin_id,
        'titre' => 'Rendez-vous annulé par le patient',
        'contenu' => $nomPatient . ' a annulé le rendez-vous proposé.',
        'type' => 'RENDEZ_VOUS',
        'lu' => false,
    ]);

    return response()->json([
        'message' => 'Rendez-vous annulé avec succès',
        'rendez_vous' => $rendezVous
    ]);
}

    // =========================================
    // MEDECIN : Refuser une demande
    // =========================================

    public function refuser(Request $request, $id)
    {
        $medecin = $request->user()->medecin;

        if (!$medecin) {
            return response()->json([
                'message' => 'Profil médecin introuvable'
            ], 404);
        }

        $rendezVous = RendezVous::where('id', $id)
            ->where('medecin_id', $medecin->user_id)
            ->first();

        if (!$rendezVous) {
            return response()->json([
                'message' => 'Demande introuvable'
            ], 404);
        }

        if (!in_array($rendezVous->statut, ['EN_ATTENTE', 'PROPOSE'])) {
            return response()->json([
                'message' => 'Cette demande ne peut plus être refusée'
            ], 422);
        }

        $rendezVous->update([
            'statut' => 'REFUSE',
        ]);

        // Notification pour le patient
        $patient = $rendezVous->patient;

        Notification::create([
            'user_id' => $patient->user_id,
            'titre' => 'Demande de rendez-vous refusée',
            'contenu' => 'Le médecin a refusé votre demande de rendez-vous.',
            'type' => 'RENDEZ_VOUS',
            'lu' => false,
        ]);

        return response()->json([
            'message' => 'Demande refusée',
            'rendez_vous' => $rendezVous
        ]);
    }
}
