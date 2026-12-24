<?php

namespace App\Http\Controllers;

use App\Models\LigneOrdonnance;
use Illuminate\Http\Request;

class LigneOrdonnanceController extends Controller
{
    // عرض جميع lignes
    public function index()
    {
        $lignes = LigneOrdonnance::with([
            'ordonnance',
            'medicament'
        ])->get();

        return response()->json($lignes);
    }

    // إضافة médicament إلى ordonnance
    public function store(Request $request)
    {
        $validated = $request->validate([
            'ordonnance_id' => 'required|exists:ordonnances,id',
            'medicament_id' => 'required|exists:medicaments,id',
            'frequence' => 'required|string',
            'duree' => 'required|string',
            'nombre_boites' => 'required|integer|min:1',
            'remarque' => 'nullable|string',
            'ordre' => 'nullable|integer|min:1',
        ]);

        $ligne = LigneOrdonnance::create($validated);

        return response()->json([
            'message' => 'Médicament ajouté à l\'ordonnance avec succès',
            'ligne' => $ligne->load([
                'ordonnance',
                'medicament'
            ])
        ], 201);
    }

    // عرض ligne واحدة
    public function show(string $id)
    {
        $ligne = LigneOrdonnance::with([
            'ordonnance',
            'medicament'
        ])->find($id);

        if (!$ligne) {
            return response()->json([
                'message' => 'Ligne ordonnance introuvable'
            ], 404);
        }

        return response()->json($ligne);
    }

    // تعديل ligne
    public function update(Request $request, string $id)
    {
        $ligne = LigneOrdonnance::find($id);

        if (!$ligne) {
            return response()->json([
                'message' => 'Ligne ordonnance introuvable'
            ], 404);
        }

        $validated = $request->validate([
            'ordonnance_id' => 'sometimes|exists:ordonnances,id',
            'medicament_id' => 'sometimes|exists:medicaments,id',
            'frequence' => 'sometimes|string',
            'duree' => 'sometimes|string',
            'nombre_boites' => 'sometimes|integer|min:1',
            'remarque' => 'nullable|string',
            'ordre' => 'sometimes|integer|min:1',
        ]);

        $ligne->update($validated);

        return response()->json([
            'message' => 'Ligne ordonnance modifiée avec succès',
            'ligne' => $ligne->load([
                'ordonnance',
                'medicament'
            ])
        ]);
    }

    // حذف ligne
    public function destroy(string $id)
    {
        $ligne = LigneOrdonnance::find($id);

        if (!$ligne) {
            return response()->json([
                'message' => 'Ligne ordonnance introuvable'
            ], 404);
        }

        $ligne->delete();

        return response()->json([
            'message' => 'Ligne ordonnance supprimée avec succès'
        ]);
    }
}