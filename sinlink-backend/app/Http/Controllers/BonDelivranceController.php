<?php

namespace App\Http\Controllers;

use App\Models\BonDelivrance;
use App\Models\LigneBonDelivrance;
use App\Models\DemandePharmacie;
use App\Models\Pharmacien;
use App\Models\Stock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BonDelivranceController extends Controller
{
 

public function store(Request $request, $ordonnanceId)
{
    $user = $request->user();

    $pharmacien = Pharmacien::where('user_id', $user->id)->first();

    if (!$pharmacien) {
        return response()->json([
            'message' => 'Pharmacien introuvable.'
        ], 404);
    }

    $demande = DemandePharmacie::where('ordonnance_id', $ordonnanceId)
        ->where('pharmacie_id', $pharmacien->pharmacie_id)
        ->where('statut', 'EN_PREPARATION')
        ->first();

    if (!$demande) {
        return response()->json([
            'message' => 'La délivrance est disponible uniquement lorsque la préparation est en cours.'
        ], 422);
    }

    $bonExiste = BonDelivrance::where('ordonnance_id', $ordonnanceId)
        ->where('pharmacie_id', $pharmacien->pharmacie_id)
        ->first();

    if ($bonExiste) {
        return response()->json([
            'message' => 'Un bon de délivrance existe déjà pour cette ordonnance.',
            'bon' => $bonExiste->load([
                'lignes.medicament',
                'pharmacie',
                'patient.user',
                'ordonnance'
            ])
        ], 409);
    }

    $ordonnance = \App\Models\Ordonnance::with([
        'lignes.medicament',
        'patient'
    ])->find($ordonnanceId);

    if (!$ordonnance) {
        return response()->json([
            'message' => 'Ordonnance introuvable.'
        ], 404);
    }

    if ($ordonnance->lignes->isEmpty()) {
        return response()->json([
            'message' => 'Cette ordonnance ne contient aucun médicament.'
        ], 422);
    }

    $validated = $request->validate([
        'lignes' => 'required|array|min:1',
        'lignes.*.medicament_id' => 'required|integer',
        'lignes.*.quantite_delivree' => 'required|integer|min:1',
    ]);

    $resultat = DB::transaction(function () use (
        $ordonnance,
        $pharmacien,
        $validated
    ) {
        $lignesBon = [];
        $medicamentsManquants = [];
        $totalGeneral = 0;

        foreach ($ordonnance->lignes as $ligne) {
            $medicament = $ligne->medicament;
            $nomMedicament = $medicament->nom ?? 'Médicament inconnu';

            $ligneDemande = collect($validated['lignes'])
                ->first(function ($item) use ($ligne) {
                    return (int) $item['medicament_id']
                        === (int) $ligne->medicament_id;
                });

            $quantitePrescrite = (int) $ligne->nombre_boites;

           // إذا الصيدلي ما اختارش هذا الدواء، ما نسلّموهش
if (!$ligneDemande) {
    continue;
}

$quantiteDemandee = (int) $ligneDemande['quantite_delivree'];

            if ($quantiteDemandee > $quantitePrescrite) {
                throw new \RuntimeException(
                    'La quantité délivrée pour "' . $nomMedicament .
                    '" ne peut pas dépasser la quantité prescrite (' .
                    $quantitePrescrite . ').'
                );
            }

            // Chercher le médicament dans le stock de cette pharmacie
            $stock = Stock::where(
                'pharmacie_id',
                $pharmacien->pharmacie_id
            )
                ->whereHas('medicament', function ($query) use ($ligne) {
                    $query->where('nom', $ligne->medicament->nom)
                        ->where('dosage', $ligne->medicament->dosage)
                        ->where('forme', $ligne->medicament->forme);
                })
                ->lockForUpdate()
                ->first();

            // Médicament absent ou stock vide : on continue
            if (!$stock || (int) $stock->quantite <= 0) {
                $medicamentsManquants[] = [
                    'medicament_id' => $ligne->medicament_id,
                    'nom' => $nomMedicament,
                    'quantite_demandee' => $quantiteDemandee,
                    'quantite_delivree' => 0,
                    'quantite_manquante' => $quantiteDemandee,
                    'raison' => !$stock
                        ? 'Médicament absent du stock'
                        : 'Stock épuisé',
                ];

                continue;
            }

            // Délivrer uniquement la quantité réellement disponible
            $quantiteDisponible = (int) $stock->quantite;

            $quantiteDelivree = min(
                $quantiteDemandee,
                $quantiteDisponible
            );

            $prixUnitaire = (float) $stock->prix;
            $totalLigne = $prixUnitaire * $quantiteDelivree;

            // Déduire uniquement la quantité délivrée
            $stock->quantite -= $quantiteDelivree;
            $stock->save();

            $totalGeneral += $totalLigne;

            $lignesBon[] = [
                'medicament_id' => $ligne->medicament_id,
                'quantite_delivree' => $quantiteDelivree,
                'prix_unitaire' => $prixUnitaire,
                'total_ligne' => $totalLigne,
            ];

            // Signaler la quantité qui n'a pas pu être délivrée
            if ($quantiteDelivree < $quantiteDemandee) {
                $medicamentsManquants[] = [
                    'medicament_id' => $ligne->medicament_id,
                    'nom' => $nomMedicament,
                    'quantite_demandee' => $quantiteDemandee,
                    'quantite_delivree' => $quantiteDelivree,
                    'quantite_manquante' =>
                        $quantiteDemandee - $quantiteDelivree,
                    'raison' => 'Stock insuffisant',
                ];
            }
        }

        // Aucun médicament disponible : ne pas créer de bon vide
        if (empty($lignesBon)) {
            return [
                'bon' => null,
                'medicaments_manquants' => $medicamentsManquants,
            ];
        }

        // Créer le bon uniquement avec les médicaments délivrés
        $bon = BonDelivrance::create([
            'ordonnance_id' => $ordonnance->id,
            'pharmacie_id' => $pharmacien->pharmacie_id,
            'patient_id' => $ordonnance->patient_id,
            'total_general' => $totalGeneral,
            'date_delivrance' => now(),
        ]);

        foreach ($lignesBon as $ligneBon) {
            $bon->lignes()->create($ligneBon);
        }

        return [
            'bon' => $bon,
            'medicaments_manquants' => $medicamentsManquants,
        ];
    });

    // Aucun médicament n'a pu être délivré
    if (!$resultat['bon']) {
        return response()->json([
            'message' => 'Aucun médicament de cette ordonnance n’est disponible dans le stock.',
            'medicaments_manquants' => $resultat['medicaments_manquants'],
        ], 422);
    }

    $manquants = $resultat['medicaments_manquants'];

    $message = empty($manquants)
        ? 'Bon de délivrance créé avec succès.'
        : 'Délivrance partielle effectuée. Certains médicaments sont indisponibles ou en quantité insuffisante : '
            . implode(', ', array_column($manquants, 'nom'))
            . '. Consultez la liste des médicaments manquants.';

    return response()->json([
        'message' => $message,
        'partielle' => !empty($manquants),
        'medicaments_manquants' => $manquants,
        'bon' => $resultat['bon']->load([
            'lignes.medicament',
            'pharmacie',
            'patient.user',
            'ordonnance'
        ])
    ], 201);
}



    public function show(Request $request, $id)
    {
        $user = $request->user();

        $pharmacien = Pharmacien::where('user_id', $user->id)->first();

        if (!$pharmacien) {
            return response()->json([
                'message' => 'Pharmacien introuvable.'
            ], 404);
        }

        $bon = BonDelivrance::with([
            'lignes.medicament',
            'pharmacie',
           'patient.user',
            'ordonnance'
        ])
        ->where('id', $id)
        ->where('pharmacie_id', $pharmacien->pharmacie_id)
        ->first();

        if (!$bon) {
            return response()->json([
                'message' => 'Bon de délivrance introuvable.'
            ], 404);
        }

        return response()->json([
            'bon' => $bon
        ]);
    }

    public function byOrdonnance(Request $request, $ordonnanceId)
    {
        $user = $request->user();

        $pharmacien = Pharmacien::where('user_id', $user->id)->first();

        if (!$pharmacien) {
            return response()->json([
                'message' => 'Pharmacien introuvable.'
            ], 404);
        }

        $bon = BonDelivrance::with([
            'lignes.medicament',
            'pharmacie',
            'patient.user',
            'ordonnance'
        ])
        ->where('ordonnance_id', $ordonnanceId)
        ->where('pharmacie_id', $pharmacien->pharmacie_id)
        ->first();

        if (!$bon) {
            return response()->json([
                'message' => 'Aucun bon de délivrance trouvé.'
            ], 404);
        }

        return response()->json([
            'bon' => $bon
        ]);
    }
}