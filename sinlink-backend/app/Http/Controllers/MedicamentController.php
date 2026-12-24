<?php

namespace App\Http\Controllers;

use App\Models\Medicament;
use Illuminate\Http\Request;

class MedicamentController extends Controller
{
    // عرض جميع الأدوية
   public function index(Request $request)
{
    $query = Medicament::with('medicamentReference');

    // Recherche par nom du médicament
    if ($request->filled('search')) {
        $search = trim($request->search);

        $query->where('nom', 'LIKE', '%' . $search . '%');
    }

    // Limiter les résultats pour l'autocomplete
    $medicaments = $query
        ->orderBy('nom')
        ->limit(10)
        ->get();

    return response()->json($medicaments);
}

    // إنشاء دواء
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string',
            'dosage' => 'required|string',
            'forme' => 'required|string',
            'description' => 'nullable|string',
            'est_generique' => 'nullable|boolean',
            'medicament_reference_id' => 'nullable|exists:medicaments,id',
            'necessite_ordonnance' => 'nullable|boolean',
        ]);

        $medicament = Medicament::create($validated);

        return response()->json([
            'message' => 'Médicament créé avec succès',
            'medicament' => $medicament->load('medicamentReference')
        ], 201);
    }

    // عرض دواء واحد
    public function show(string $id)
    {
        $medicament = Medicament::with([
            'medicamentReference',
            'generiques'
        ])->find($id);

        if (!$medicament) {
            return response()->json([
                'message' => 'Médicament introuvable'
            ], 404);
        }

        return response()->json($medicament);
    }

    // تعديل دواء
    public function update(Request $request, string $id)
    {
        $medicament = Medicament::find($id);

        if (!$medicament) {
            return response()->json([
                'message' => 'Médicament introuvable'
            ], 404);
        }

        $validated = $request->validate([
            'nom' => 'sometimes|string',
            'dosage' => 'sometimes|string',
            'forme' => 'sometimes|string',
            'description' => 'nullable|string',
            'est_generique' => 'sometimes|boolean',
            'medicament_reference_id' => 'nullable|exists:medicaments,id',
            'necessite_ordonnance' => 'sometimes|boolean',
        ]);

        $medicament->update($validated);

        return response()->json([
            'message' => 'Médicament modifié avec succès',
            'medicament' => $medicament->load('medicamentReference')
        ]);
    }

    // حذف دواء
    public function destroy(string $id)
    {
        $medicament = Medicament::find($id);

        if (!$medicament) {
            return response()->json([
                'message' => 'Médicament introuvable'
            ], 404);
        }

        $medicament->delete();

        return response()->json([
            'message' => 'Médicament supprimé avec succès'
        ]);
    }
    public function pharmacies(string $id)
{
    $medicament = \App\Models\Medicament::find($id);

    if (!$medicament) {
        return response()->json([
            'message' => 'Médicament introuvable'
        ], 404);
    }

    $stocks = \App\Models\Stock::with('pharmacie')
        ->where('medicament_id', $id)
        ->where('quantite', '>', 0)
        ->get();

    return response()->json([
        'medicament' => $medicament,
        'pharmacies' => $stocks->map(function ($stock) {
            return [
                'pharmacie_id' => $stock->pharmacie_id,
                'nom' => $stock->pharmacie->nom,
                'adresse' => $stock->pharmacie->adresse,
                'telephone' => $stock->pharmacie->telephone,
                'quantite' => $stock->quantite,
                'latitude' => $stock->pharmacie->latitude,
                'longitude' => $stock->pharmacie->longitude,
            ];
        })
    ]);
}
}