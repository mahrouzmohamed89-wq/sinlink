<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use App\Models\RendezVous;
use App\Models\Notification;

#[Signature('app:annuler-rendez-vous-expires')]
#[Description('Annuler les rendez-vous proposés sans réponse après deux heures')]
class AnnulerRendezVousExpires extends Command
{
    public function handle()
    {
        $rendezVousExpires = RendezVous::with('patient.user')
            ->where('statut', 'PROPOSE')
            ->whereNotNull('proposed_at')
            ->where('proposed_at', '<=', now()->subHours(2))
            ->get();

        foreach ($rendezVousExpires as $rdv) {

            // Annuler le rendez-vous
            $rdv->update([
                'statut' => 'ANNULE',
            ]);

            // Récupérer le nom du patient
            $nomPatient = $rdv->patient?->user?->name ?? 'Le patient';

            // Notification pour le médecin
            Notification::create([
                'user_id' => $rdv->medecin_id,
                'titre' => 'Rendez-vous annulé automatiquement',
                'contenu' => $nomPatient . ' n’a pas répondu à votre proposition dans les deux heures. Le rendez-vous a été annulé automatiquement.',
                'type' => 'RENDEZ_VOUS',
                'lu' => false,
            ]);

            $this->info("Rendez-vous #{$rdv->id} annulé.");
        }

        $this->info($rendezVousExpires->count() . ' rendez-vous annulé(s).');

        return self::SUCCESS;
    }
}
