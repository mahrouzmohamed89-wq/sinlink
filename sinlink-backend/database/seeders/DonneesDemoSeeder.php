<?php

namespace Database\Seeders;

use App\Models\AnalyseMedicale;
use App\Models\Conversation;
use App\Models\DemandeConversation;
use App\Models\DemandePharmacie;
use App\Models\LigneOrdonnance;
use App\Models\Medecin;
use App\Models\MedecinPatient;
use App\Models\Medicament;
use App\Models\Message;
use App\Models\Notification;
use App\Models\Ordonnance;
use App\Models\ParticipantConversation;
use App\Models\Patient;
use App\Models\Pharmacie;
use App\Models\Pharmacien;
use App\Models\RendezVous;
use App\Models\Stock;
use App\Models\Traitement;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DonneesDemoSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        /* =========================================================
           COMPTES DE TEST
        ========================================================= */

        $admin = User::updateOrCreate(
            ['email' => 'admin@sinlink.dz'],
            [
                'nom' => 'Admin',
                'prenom' => 'SinLink',
                'password' => 'Admin12345',
                'telephone' => '0500000000',
                'adresse' => 'Tiaret',
                'role' => 'ADMIN',
                'statut' => 'ACTIF',
            ]
        );

        $patientUser1 = User::updateOrCreate(
            ['email' => 'patient@sinlink.dz'],
            [
                'nom' => 'Benali',
                'prenom' => 'Amina',
                'password' => 'Test12345',
                'date_naissance' => '1994-05-12',
                'sexe' => 'Femme',
                'telephone' => '0550000011',
                'adresse' => 'Cité 5 Juillet, Tiaret',
                'role' => 'PATIENT',
                'statut' => 'ACTIF',
            ]
        );

        $patientUser2 = User::updateOrCreate(
            ['email' => 'patient2@sinlink.dz'],
            [
                'nom' => 'Bouzid',
                'prenom' => 'Yacine',
                'password' => 'Test12345',
                'date_naissance' => '1987-11-03',
                'sexe' => 'Homme',
                'telephone' => '0550000012',
                'adresse' => 'Rue des Palmiers, Tiaret',
                'role' => 'PATIENT',
                'statut' => 'ACTIF',
            ]
        );

        $patientUser3 = User::updateOrCreate(
            ['email' => 'patient3@sinlink.dz'],
            [
                'nom' => 'Khelifi',
                'prenom' => 'Nadia',
                'password' => 'Test12345',
                'date_naissance' => '1976-02-21',
                'sexe' => 'Femme',
                'telephone' => '0550000013',
                'adresse' => 'Quartier Industriel, Tiaret',
                'role' => 'PATIENT',
                'statut' => 'ACTIF',
            ]
        );

        $medecinUser1 = User::updateOrCreate(
            ['email' => 'medecin@sinlink.dz'],
            [
                'nom' => 'Bensaid',
                'prenom' => 'Karim',
                'password' => 'Test12345',
                'date_naissance' => '1980-04-18',
                'sexe' => 'Homme',
                'telephone' => '0550000022',
                'adresse' => 'Rue de la Liberté, Tiaret',
                'role' => 'MEDECIN',
                'statut' => 'ACTIF',
            ]
        );

        $medecinUser2 = User::updateOrCreate(
            ['email' => 'medecin2@sinlink.dz'],
            [
                'nom' => 'Mansouri',
                'prenom' => 'Leila',
                'password' => 'Test12345',
                'date_naissance' => '1985-09-07',
                'sexe' => 'Femme',
                'telephone' => '0550000023',
                'adresse' => 'Boulevard Emir Abdelkader, Tiaret',
                'role' => 'MEDECIN',
                'statut' => 'ACTIF',
            ]
        );

        $pharmacienUser = User::updateOrCreate(
            ['email' => 'pharmacien@sinlink.dz'],
            [
                'nom' => 'Meziane',
                'prenom' => 'Sofiane',
                'password' => 'Test12345',
                'date_naissance' => '1988-07-25',
                'sexe' => 'Homme',
                'telephone' => '0550000033',
                'adresse' => 'Centre-ville, Tiaret',
                'role' => 'PHARMACIEN',
                'statut' => 'ACTIF',
            ]
        );

        /* =========================================================
           PROFILS
        ========================================================= */

        $patient1 = Patient::updateOrCreate(
            ['user_id' => $patientUser1->id],
            [
                'groupe_sanguin' => 'O+',
                'allergies' => 'Aucune',
                'maladies_chroniques' => 'Aucune',
                'latitude' => 35.3711,
                'longitude' => 1.3170,
            ]
        );

        $patient2 = Patient::updateOrCreate(
            ['user_id' => $patientUser2->id],
            [
                'groupe_sanguin' => 'A+',
                'allergies' => 'Pénicilline',
                'maladies_chroniques' => 'Hypertension artérielle',
                'latitude' => 35.3689,
                'longitude' => 1.3235,
            ]
        );

        $patient3 = Patient::updateOrCreate(
            ['user_id' => $patientUser3->id],
            [
                'groupe_sanguin' => 'B+',
                'allergies' => 'Aucune',
                'maladies_chroniques' => 'Diabète type 2',
                'latitude' => 35.3742,
                'longitude' => 1.3112,
            ]
        );

        $medecin1 = Medecin::updateOrCreate(
            ['user_id' => $medecinUser1->id],
            [
                'numero_ordre' => 'ORD-0001',
                'specialite' => 'Médecine générale',
                'nom_clinique' => 'Clinique El Amel',
                'adresse_clinique' => 'Rue de la Liberté, Tiaret',
                'telephone_professionnel' => '046000002',
                'latitude' => 35.3700,
                'longitude' => 1.3200,
            ]
        );

        $medecin2 = Medecin::updateOrCreate(
            ['user_id' => $medecinUser2->id],
            [
                'numero_ordre' => 'ORD-0002',
                'specialite' => 'Cardiologie',
                'nom_clinique' => 'Cabinet Ibn Sina',
                'adresse_clinique' => 'Boulevard Emir Abdelkader, Tiaret',
                'telephone_professionnel' => '046000004',
                'latitude' => 35.3695,
                'longitude' => 1.3188,
            ]
        );

        $pharmacie1 = Pharmacie::updateOrCreate(
            ['telephone' => '046000003'],
            [
                'nom' => 'Pharmacie Centrale',
                'adresse' => '12 Rue de la République, Tiaret',
                'email' => 'centrale@sinlink.dz',
                'latitude' => 35.3711,
                'longitude' => 1.3170,
                'horaires' => '08:00 - 22:00',
                'est_garde' => true,
            ]
        );

        $pharmacie2 = Pharmacie::updateOrCreate(
            ['telephone' => '046000005'],
            [
                'nom' => 'Pharmacie de la Gare',
                'adresse' => 'Place de la Gare, Tiaret',
                'email' => 'gare@sinlink.dz',
                'latitude' => 35.3652,
                'longitude' => 1.3260,
                'horaires' => '08:30 - 20:30',
                'est_garde' => false,
            ]
        );

        $pharmacien = Pharmacien::updateOrCreate(
            ['user_id' => $pharmacienUser->id],
            [
                'pharmacie_id' => $pharmacie1->id,
                'numero_agrement' => 'AGR-0001',
            ]
        );

        /* =========================================================
           MEDICAMENTS
        ========================================================= */

        $paracetamol = Medicament::updateOrCreate(
            ['nom' => 'Paracétamol', 'dosage' => '500 mg', 'forme' => 'comprimé'],
            [
                'description' => 'Antalgique et antipyrétique.',
                'est_generique' => false,
                'necessite_ordonnance' => false,
            ]
        );

        $doliprane = Medicament::updateOrCreate(
            ['nom' => 'Doliprane', 'dosage' => '500 mg', 'forme' => 'comprimé'],
            [
                'description' => 'Antalgique et antipyrétique.',
                'est_generique' => true,
                'medicament_reference_id' => $paracetamol->id,
                'necessite_ordonnance' => false,
            ]
        );

        $amoxicilline = Medicament::updateOrCreate(
            ['nom' => 'Amoxicilline', 'dosage' => '500 mg', 'forme' => 'gélule'],
            [
                'description' => 'Antibiotique de la famille des pénicillines.',
                'est_generique' => false,
                'necessite_ordonnance' => true,
            ]
        );

        $augmentin = Medicament::updateOrCreate(
            ['nom' => 'Augmentin', 'dosage' => '1 g', 'forme' => 'comprimé'],
            [
                'description' => 'Antibiotique amoxicilline + acide clavulanique.',
                'est_generique' => false,
                'necessite_ordonnance' => true,
            ]
        );

        $ibuprofene = Medicament::updateOrCreate(
            ['nom' => 'Ibuprofène', 'dosage' => '400 mg', 'forme' => 'comprimé'],
            [
                'description' => 'Anti-inflammatoire non stéroïdien.',
                'est_generique' => false,
                'necessite_ordonnance' => false,
            ]
        );

        $omeprazole = Medicament::updateOrCreate(
            ['nom' => 'Oméprazole', 'dosage' => '20 mg', 'forme' => 'gélule'],
            [
                'description' => 'Traitement de l’ulcère et du reflux gastro-oesophagien.',
                'est_generique' => false,
                'necessite_ordonnance' => true,
            ]
        );

        $metformine = Medicament::updateOrCreate(
            ['nom' => 'Metformine', 'dosage' => '500 mg', 'forme' => 'comprimé'],
            [
                'description' => 'Antidiabétique oral.',
                'est_generique' => false,
                'necessite_ordonnance' => true,
            ]
        );

        $vitamineC = Medicament::updateOrCreate(
            ['nom' => 'Vitamine C', 'dosage' => '500 mg', 'forme' => 'comprimé'],
            [
                'description' => 'Supplément vitaminique.',
                'est_generique' => false,
                'necessite_ordonnance' => false,
            ]
        );

        $azithromycine = Medicament::updateOrCreate(
            ['nom' => 'Azithromycine', 'dosage' => '500 mg', 'forme' => 'comprimé'],
            [
                'description' => 'Antibiotique macrolide.',
                'est_generique' => false,
                'necessite_ordonnance' => true,
            ]
        );

        $salbutamol = Medicament::updateOrCreate(
            ['nom' => 'Salbutamol', 'dosage' => '100 mcg', 'forme' => 'spray'],
            [
                'description' => 'Bronchodilatateur.',
                'est_generique' => false,
                'necessite_ordonnance' => true,
            ]
        );

        /* =========================================================
           STOCKS
        ========================================================= */

        $stockPharmacie1 = [
            [$paracetamol, 120, 20, 80.00],
            [$doliprane, 80, 15, 150.00],
            [$amoxicilline, 60, 15, 220.00],
            [$augmentin, 35, 10, 480.00],
            [$ibuprofene, 40, 10, 120.00],
            [$omeprazole, 25, 10, 200.00],
            [$metformine, 18, 10, 160.00],
            [$vitamineC, 6, 10, 120.00],
            [$azithromycine, 0, 5, 380.00],
            [$salbutamol, 12, 5, 310.00],
        ];

        foreach ($stockPharmacie1 as [$medicament, $quantite, $seuil, $prix]) {
            Stock::updateOrCreate(
                [
                    'pharmacie_id' => $pharmacie1->id,
                    'medicament_id' => $medicament->id,
                ],
                [
                    'quantite' => $quantite,
                    'seuil_minimum' => $seuil,
                    'prix' => $prix,
                ]
            );
        }

        $stockPharmacie2 = [
            [$paracetamol, 70, 15, 85.00],
            [$amoxicilline, 45, 10, 230.00],
            [$ibuprofene, 30, 10, 125.00],
            [$omeprazole, 20, 8, 210.00],
            [$metformine, 22, 8, 165.00],
            [$salbutamol, 9, 5, 315.00],
        ];

        foreach ($stockPharmacie2 as [$medicament, $quantite, $seuil, $prix]) {
            Stock::updateOrCreate(
                [
                    'pharmacie_id' => $pharmacie2->id,
                    'medicament_id' => $medicament->id,
                ],
                [
                    'quantite' => $quantite,
                    'seuil_minimum' => $seuil,
                    'prix' => $prix,
                ]
            );
        }

        // Stock pour la pharmacie de test (compte testpharmacien)
        $pharmacieTest = Pharmacie::where('telephone', '0550999010')->first();
        if ($pharmacieTest) {
            foreach ($stockPharmacie1 as [$medicament, $quantite, $seuil, $prix]) {
                Stock::updateOrCreate(
                    [
                        'pharmacie_id' => $pharmacieTest->id,
                        'medicament_id' => $medicament->id,
                    ],
                    [
                        'quantite' => $quantite,
                        'seuil_minimum' => $seuil,
                        'prix' => $prix,
                    ]
                );
            }
        }

        /* =========================================================
           ORDONNANCES
        ========================================================= */

        $ordonnances = [
            [
                'code' => 'ORD-DEMO-0001',
                'medecin' => $medecin1->user_id,
                'patient' => $patient1,
                'date' => $now->copy()->subDays(20),
                'expiration' => $now->copy()->addDays(10)->toDateString(),
                'statut' => 'TERMINEE',
                'remarque' => 'Traitement terminé, patient revu en consultation.',
                'lue' => true,
                'ia' => true,
                'lignes' => [
                    [$paracetamol, '1 comprimé 3 fois par jour', '5 jours', 1],
                    [$amoxicilline, '1 gélule matin et soir', '7 jours', 1],
                    [$omeprazole, '1 gélule le matin à jeun', '7 jours', 1],
                ],
            ],
            [
                'code' => 'ORD-DEMO-0002',
                'medecin' => $medecin1->user_id,
                'patient' => $patient1,
                'date' => $now->copy()->subDays(3),
                'expiration' => $now->copy()->addDays(27)->toDateString(),
                'statut' => 'EN_COURS',
                'remarque' => 'Boire beaucoup d’eau pendant le traitement.',
                'lue' => false,
                'ia' => true,
                'lignes' => [
                    [$ibuprofene, '1 comprimé matin et soir', '5 jours', 1],
                    [$vitamineC, '1 comprimé par jour', '10 jours', 1],
                ],
            ],
            [
                'code' => 'ORD-DEMO-0003',
                'medecin' => $medecin1->user_id,
                'patient' => $patient2,
                'date' => $now->copy()->subDays(1),
                'expiration' => $now->copy()->addDays(29)->toDateString(),
                'statut' => 'EN_ATTENTE',
                'remarque' => 'Contrôle après une semaine.',
                'lue' => false,
                'ia' => true,
                'lignes' => [
                    [$paracetamol, '1 comprimé matin et soir', '5 jours', 1],
                    [$salbutamol, '2 bouffées si gêne respiratoire', '10 jours', 1],
                ],
            ],
            [
                'code' => 'ORD-DEMO-0004',
                'medecin' => $medecin1->user_id,
                'patient' => $patient3,
                'date' => $now->copy()->subDays(5),
                'expiration' => $now->copy()->addDays(25)->toDateString(),
                'statut' => 'EN_COURS',
                'remarque' => 'Contrôle de la glycémie dans 15 jours.',
                'lue' => true,
                'ia' => true,
                'lignes' => [
                    [$metformine, '1 comprimé matin et soir', '1 mois', 2],
                    [$azithromycine, '1 comprimé par jour', '3 jours', 1],
                ],
            ],
        ];

        $ordonnanceModels = [];

        foreach ($ordonnances as $data) {
            $ordonnance = Ordonnance::updateOrCreate(
                ['code_ordonnance' => $data['code']],
                [
                    'medecin_id' => $data['medecin'],
                    'patient_id' => $data['patient']->id,
                    'date_prescription' => $data['date'],
                    'statut' => $data['statut'],
                    'remarque' => $data['remarque'],
                    'date_expiration' => $data['expiration'],
                    'ia_validee' => $data['ia'],
                    'lue_par_patient' => $data['lue'],
                    'verification_token' => (string) Str::uuid(),
                ]
            );

            $ordonnance->lignes()->delete();

            foreach ($data['lignes'] as $index => [$medicament, $frequence, $duree, $boites]) {
                $ordonnance->lignes()->create([
                    'medicament_id' => $medicament->id,
                    'frequence' => $frequence,
                    'duree' => $duree,
                    'nombre_boites' => $boites,
                    'remarque' => null,
                    'ordre' => $index + 1,
                ]);
            }

            $ordonnanceModels[$data['code']] = $ordonnance;
        }

        /* =========================================================
           PATIENTS SUIVIS PAR LE MEDECIN
        ========================================================= */

        foreach ([$patient1, $patient2, $patient3] as $patient) {
            MedecinPatient::updateOrCreate([
                'medecin_id' => $medecin1->user_id,
                'patient_id' => $patient->id,
            ]);
        }

        MedecinPatient::updateOrCreate([
            'medecin_id' => $medecin2->user_id,
            'patient_id' => $patient1->id,
        ]);

        /* =========================================================
           RENDEZ-VOUS
        ========================================================= */

        $rendezVous = [
            [
                'patient_id' => $patient1->id,
                'medecin_id' => $medecin1->user_id,
                'motif' => 'Consultation de contrôle après traitement.',
                'date_rdv' => $now->copy()->addDays(3)->toDateString(),
                'heure_rdv' => '09:30',
                'proposed_at' => $now->copy()->subDay(),
                'statut' => 'CONFIRME',
            ],
            [
                'patient_id' => $patient1->id,
                'medecin_id' => $medecin1->user_id,
                'motif' => 'Douleurs abdominales depuis deux jours.',
                'date_rdv' => null,
                'heure_rdv' => null,
                'proposed_at' => null,
                'statut' => 'EN_ATTENTE',
            ],
            [
                'patient_id' => $patient2->id,
                'medecin_id' => $medecin1->user_id,
                'motif' => 'Renouvellement de traitement pour l’hypertension.',
                'date_rdv' => $now->copy()->addDays(5)->toDateString(),
                'heure_rdv' => '10:00',
                'proposed_at' => $now->copy()->subHours(5),
                'statut' => 'PROPOSE',
            ],
            [
                'patient_id' => $patient3->id,
                'medecin_id' => $medecin1->user_id,
                'motif' => 'Bilan de suivi du diabète.',
                'date_rdv' => $now->copy()->subDays(2)->toDateString(),
                'heure_rdv' => '08:30',
                'proposed_at' => $now->copy()->subDays(4),
                'statut' => 'ANNULE',
            ],
            [
                'patient_id' => $patient1->id,
                'medecin_id' => $medecin2->user_id,
                'motif' => 'Palpitations et essoufflement à l’effort.',
                'date_rdv' => $now->copy()->addDays(6)->toDateString(),
                'heure_rdv' => '11:00',
                'proposed_at' => $now->copy()->subHours(2),
                'statut' => 'PROPOSE',
            ],
        ];

        foreach ($rendezVous as $rdv) {
            RendezVous::updateOrCreate(
                [
                    'patient_id' => $rdv['patient_id'],
                    'medecin_id' => $rdv['medecin_id'],
                    'motif' => $rdv['motif'],
                ],
                [
                    'date_rdv' => $rdv['date_rdv'],
                    'heure_rdv' => $rdv['heure_rdv'],
                    'proposed_at' => $rdv['proposed_at'],
                    'statut' => $rdv['statut'],
                ]
            );
        }

        /* =========================================================
           TRAITEMENTS DU PATIENT
        ========================================================= */

        $traitements = [
            [
                'patient_id' => $patientUser1->id,
                'medicament' => 'Paracétamol',
                'dosage' => '500 mg',
                'heure' => '08:00',
                'frequence' => '3 fois par jour',
                'duree' => '5 jours',
                'note' => 'Après les repas',
                'pris' => true,
                'date_prise' => $now->toDateString(),
            ],
            [
                'patient_id' => $patientUser1->id,
                'medicament' => 'Amoxicilline',
                'dosage' => '500 mg',
                'heure' => '12:00',
                'frequence' => 'Matin et soir',
                'duree' => '7 jours',
                'note' => 'Terminer toute la boîte',
                'pris' => false,
                'date_prise' => null,
            ],
            [
                'patient_id' => $patientUser1->id,
                'medicament' => 'Oméprazole',
                'dosage' => '20 mg',
                'heure' => '20:00',
                'frequence' => '1 fois par jour',
                'duree' => '7 jours',
                'note' => 'Avant le dîner',
                'pris' => false,
                'date_prise' => null,
            ],
        ];

        foreach ($traitements as $traitement) {
            Traitement::updateOrCreate(
                [
                    'patient_id' => $traitement['patient_id'],
                    'medicament' => $traitement['medicament'],
                    'heure' => $traitement['heure'],
                ],
                $traitement
            );
        }

        /* =========================================================
           DEMANDES PHARMACIE
        ========================================================= */

        $demandes = [
            [
                'patient_id' => $patient1->id,
                'pharmacie_id' => $pharmacie1->id,
                'ordonnance_id' => $ordonnanceModels['ORD-DEMO-0001']->id,
                'statut' => 'PRETE',
                'montant_total' => 1150.00,
                'titulaire_ccp' => 'Meziane Sofiane',
                'compte_ccp' => '0012345678 clé 45',
                'instructions_paiement' => 'Paiement CCP puis présenter le reçu à la pharmacie.',
                'date_paiement_confirmee' => $now->copy()->subDays(2),
            ],
            [
                'patient_id' => $patient1->id,
                'pharmacie_id' => $pharmacie1->id,
                'ordonnance_id' => $ordonnanceModels['ORD-DEMO-0002']->id,
                'statut' => 'EN_ATTENTE',
                'montant_total' => 250.00,
                'titulaire_ccp' => null,
                'compte_ccp' => null,
                'instructions_paiement' => null,
                'date_paiement_confirmee' => null,
            ],
            [
                'patient_id' => $patient2->id,
                'pharmacie_id' => $pharmacie1->id,
                'ordonnance_id' => $ordonnanceModels['ORD-DEMO-0003']->id,
                'statut' => 'ACCEPTEE',
                'montant_total' => 390.00,
                'titulaire_ccp' => null,
                'compte_ccp' => null,
                'instructions_paiement' => null,
                'date_paiement_confirmee' => null,
            ],
        ];

        foreach ($demandes as $demande) {
            DemandePharmacie::updateOrCreate(
                [
                    'patient_id' => $demande['patient_id'],
                    'pharmacie_id' => $demande['pharmacie_id'],
                    'ordonnance_id' => $demande['ordonnance_id'],
                ],
                $demande
            );
        }

        /* =========================================================
           DEMANDES DE CONVERSATION + MESSAGES
        ========================================================= */

        $conversation = null;

        $messageExistant = Message::where(
            'contenu',
            'Bonjour docteur, j’ai une question sur mon traitement.'
        )->first();

        if ($messageExistant) {
            $conversation = Conversation::find($messageExistant->conversation_id);
        }

        if (!$conversation) {
            $conversation = Conversation::create(['ordonnance_id' => null]);

            ParticipantConversation::create([
                'conversation_id' => $conversation->id,
                'user_id' => $patientUser2->id,
            ]);

            ParticipantConversation::create([
                'conversation_id' => $conversation->id,
                'user_id' => $medecinUser1->id,
            ]);

            Message::create([
                'conversation_id' => $conversation->id,
                'expediteur_id' => $patientUser2->id,
                'type_message' => 'TEXTE',
                'contenu' => 'Bonjour docteur, j’ai une question sur mon traitement.',
                'lu' => false,
            ]);

            Message::create([
                'conversation_id' => $conversation->id,
                'expediteur_id' => $medecinUser1->id,
                'type_message' => 'TEXTE',
                'contenu' => 'Bonjour, posez votre question, je vous réponds rapidement.',
                'lu' => true,
                'date_lecture' => $now->copy()->subHours(3),
            ]);
        }

        DemandeConversation::updateOrCreate(
            [
                'demandeur_id' => $patientUser1->id,
                'destinataire_id' => $medecinUser1->id,
                'motif' => 'Question sur la posologie de mon médicament.',
            ],
            [
                'ordonnance_id' => null,
                'statut' => 'EN_ATTENTE',
                'conversation_id' => null,
            ]
        );

        DemandeConversation::updateOrCreate(
            [
                'demandeur_id' => $patientUser3->id,
                'destinataire_id' => $medecinUser1->id,
                'motif' => 'Demande de renouvellement d’ordonnance.',
            ],
            [
                'ordonnance_id' => null,
                'statut' => 'EN_ATTENTE',
                'conversation_id' => null,
            ]
        );

        DemandeConversation::updateOrCreate(
            [
                'demandeur_id' => $patientUser2->id,
                'destinataire_id' => $medecinUser1->id,
                'motif' => 'Question sur mon traitement contre l’hypertension.',
            ],
            [
                'ordonnance_id' => null,
                'statut' => 'ACCEPTEE',
                'conversation_id' => $conversation->id,
            ]
        );

        /* =========================================================
           ANALYSES MEDICALES
        ========================================================= */

        $analysePath = 'analyses/demo-bilan-sanguin.pdf';

        if (!Storage::disk('public')->exists($analysePath)) {
            Storage::disk('public')->put(
                $analysePath,
                "%PDF-1.4\n% Document de démonstration SinLink - bilan sanguin\n%%EOF"
            );
        }

        AnalyseMedicale::updateOrCreate(
            [
                'patient_id' => $patient1->id,
                'nom_fichier' => 'bilan-sanguin.pdf',
            ],
            [
                'medecin_id' => $medecinUser1->id,
                'chemin_fichier' => $analysePath,
                'type_fichier' => 'application/pdf',
                'date_envoi' => $now->copy()->subDays(2),
                'statut' => 'ENVOYEE',
            ]
        );

        /* =========================================================
           NOTIFICATIONS
        ========================================================= */

        $notifications = [
            [$patientUser1->id, 'Nouvelle ordonnance', 'Vous avez reçu une nouvelle ordonnance de votre médecin.', 'ORDONNANCE', false, '/patient/ordonnances'],
            [$patientUser1->id, 'Rendez-vous confirmé', 'Votre rendez-vous avec Dr. Ben Said Karim est confirmé.', 'RENDEZ_VOUS', false, '/patient/rendez-vous'],
            [$patientUser1->id, 'Médicaments prêts', 'Votre commande à la Pharmacie Centrale est prête.', 'PHARMACIE', true, '/patient/paiements'],
            [$medecinUser1->id, 'Nouvelle demande de rendez-vous', 'Un patient vous a envoyé une demande de rendez-vous.', 'RENDEZ_VOUS', false, '/medecin/rendez-vous'],
            [$medecinUser1->id, 'Nouvelle demande de conversation', 'Un patient souhaite discuter avec vous.', 'MESSAGE', false, '/medecin/messagerie'],
            [$medecinUser1->id, 'Nouvelle analyse reçue', 'Amina Benali a envoyé une analyse médicale.', 'SYSTEME', true, '/medecin/analyses'],
            [$medecinUser2->id, 'Nouvelle demande de rendez-vous', 'Un patient vous a envoyé une demande de rendez-vous.', 'RENDEZ_VOUS', false, '/medecin/rendez-vous'],
            [$pharmacienUser->id, 'Stock faible', 'Le médicament Metformine a atteint le seuil de stock faible.', 'PHARMACIE', false, '/pharmacien/stock'],
            [$pharmacienUser->id, 'Nouvelle demande', 'Vous avez reçu une nouvelle demande d’ordonnance d’un patient.', 'PHARMACIE', false, '/pharmacien/demandes-pharmacie'],
            [$pharmacienUser->id, 'Ordonnance prête', 'Une ordonnance est prête à être délivrée.', 'ORDONNANCE', true, '/pharmacien/ordonnances'],
            [$admin->id, 'Nouvelle inscription', 'Un nouveau compte est en attente de validation.', 'SYSTEME', false, '/admin'],
        ];

        foreach ($notifications as [$userId, $titre, $contenu, $type, $lu, $lien]) {
            Notification::updateOrCreate(
                [
                    'user_id' => $userId,
                    'titre' => $titre,
                    'contenu' => $contenu,
                ],
                [
                    'type' => $type,
                    'lu' => $lu,
                    'lien' => $lien,
                ]
            );
        }
    }
}
