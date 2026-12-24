<?php

namespace App\Http\Controllers;

use App\Models\Stock;
use App\Models\Pharmacien;
use Illuminate\Http\Request;
use App\Models\Medicament;
use App\Models\Notification;
class StockController extends Controller
{
    public function indexForPatient(string $pharmacieId)
    {
        $stocks = Stock::with(['medicament'])
            ->where('pharmacie_id', $pharmacieId)
            ->where('quantite', '>', 0)
            ->get();

        return response()->json([
            'stocks' => $stocks,
        ]);
    }

    public function index(Request $request)
{
    $user = $request->user();

    $pharmacien = Pharmacien::where(
        'user_id',
        $user->id
    )->first();

    if (!$pharmacien) {
        return response()->json([
            'message' => 'Pharmacien introuvable'
        ], 404);
    }

    $stocks = Stock::with([
        'medicament'
    ])
    ->where(
        'pharmacie_id',
        $pharmacien->pharmacie_id
    )
    ->get();

    return response()->json($stocks);
}

   
public function store(Request $request)
{
    $user = $request->user();

    $pharmacien = Pharmacien::where(
        'user_id',
        $user->id
    )->first();

    if (!$pharmacien) {
        return response()->json([
            'message' => 'Pharmacien introuvable'
        ], 404);
    }

    $validated = $request->validate([
        'nom' => 'required|string|max:255',
        'dosage' => 'required|string|max:255',
        'forme' => 'required|string|max:255',
        'quantite' => 'required|integer|min:0',
        'seuil_minimum' => 'required|integer|min:0',
        'prix' => 'required|numeric|min:0',
    ]);

    // Chercher si le médicament existe déjà dans le catalogue global
    $medicament = Medicament::where('nom', $validated['nom'])
        ->where('dosage', $validated['dosage'])
        ->where('forme', $validated['forme'])
        ->first();

    // S'il n'existe pas, on le crée
    if (!$medicament) {
        $medicament = Medicament::create([
            'nom' => $validated['nom'],
            'dosage' => $validated['dosage'],
            'forme' => $validated['forme'],
        ]);
    }

    // Vérifier s'il existe déjà dans le stock de cette pharmacie
    $stockExiste = Stock::where(
        'pharmacie_id',
        $pharmacien->pharmacie_id
    )
    ->where(
        'medicament_id',
        $medicament->id
    )
    ->exists();

    if ($stockExiste) {
        return response()->json([
            'message' => 'Ce médicament existe déjà dans votre stock. Utilisez Modifier pour changer ses informations.'
        ], 422);
    }

    // Ajouter le médicament au stock de cette pharmacie
    $stock = Stock::create([
        'pharmacie_id' => $pharmacien->pharmacie_id,
        'medicament_id' => $medicament->id,
        'quantite' => $validated['quantite'],
        'seuil_minimum' => $validated['seuil_minimum'],
        'prix' => $validated['prix'],
    ]);
if ($stock->quantite <= $stock->seuil_minimum) {

    Notification::create([
        'user_id' => $user->id,
        'titre' => 'Stock faible',
        'contenu' => 'Le médicament ' . $medicament->nom . ' a atteint le seuil de stock faible.',
        'type' => 'PHARMACIE',
        'lu' => false,
        'lien' => '/pharmacien/stock',
    ]);
}
    return response()->json([
        'message' => 'Stock ajouté avec succès',
        'stock' => $stock->load([
            'pharmacie',
            'medicament'
        ])
    ], 201);
}


    public function show(string $id)
    {
        $stock = Stock::with([
            'pharmacie',
            'medicament'
        ])->find($id);

        if (!$stock) {
            return response()->json([
                'message' => 'Stock introuvable'
            ], 404);
        }

        return response()->json($stock);
    }

    public function update(Request $request, string $id)
    {
        $user = $request->user();

        $pharmacien = Pharmacien::where(
            'user_id',
            $user->id
        )->first();

        if (!$pharmacien) {
            return response()->json([
                'message' => 'Pharmacien introuvable'
            ], 404);
        }

        $stock = Stock::where('id', $id)
            ->where('pharmacie_id', $pharmacien->pharmacie_id)
            ->first();

        if (!$stock) {
            return response()->json([
                'message' => 'Stock introuvable'
            ], 404);
        }

  $validated = $request->validate([
    'quantite' => 'sometimes|integer|min:0',
    'seuil_minimum' => 'sometimes|integer|min:0',
    'prix' => 'sometimes|numeric|min:0',
]);

       $stock->update($validated);

$stock->refresh();
$stock->load('medicament');

if ($stock->quantite <= $stock->seuil_minimum) {

    Notification::create([
        'user_id' => $user->id,
        'titre' => 'Stock faible',
        'contenu' => 'Le médicament ' . $stock->medicament->nom . ' a atteint le seuil de stock faible.',
        'type' => 'PHARMACIE',
        'lu' => false,
        'lien' => '/pharmacien/stock',
    ]);
}

return response()->json([
            'message' => 'Stock modifié avec succès',
            'stock' => $stock->load([
                'pharmacie',
                'medicament'
            ])
        ]);
    }

    public function destroy(Request $request, string $id)
    {
        $user = $request->user();

        $pharmacien = Pharmacien::where(
            'user_id',
            $user->id
        )->first();

        if (!$pharmacien) {
            return response()->json([
                'message' => 'Pharmacien introuvable'
            ], 404);
        }

        $stock = Stock::where('id', $id)
            ->where('pharmacie_id', $pharmacien->pharmacie_id)
            ->first();

        if (!$stock) {
            return response()->json([
                'message' => 'Stock introuvable'
            ], 404);
        }

        $stock->delete();

        return response()->json([
            'message' => 'Stock supprimé avec succès'
        ]);
    }
}