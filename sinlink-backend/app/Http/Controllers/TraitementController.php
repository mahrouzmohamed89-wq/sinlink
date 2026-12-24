<?php

namespace App\Http\Controllers;

use App\Models\Traitement;
use Illuminate\Http\Request;

class TraitementController extends Controller
{
    // عرض traitements تاع المريض الحالي
    public function index(Request $request)
    {
        $traitements = Traitement::where(
            'patient_id',
            $request->user()->id
        )->latest()->get();

        return response()->json([
            'success' => true,
            'traitements' => $traitements,
        ]);
    }

    // إضافة médicament
    public function store(Request $request)
    {
        $validated = $request->validate([
            'medicament' => 'required|string|max:255',
            'dosage' => 'nullable|string|max:100',
            'heure' => 'required|date_format:H:i',
            'frequence' => 'nullable|string|max:100',
            'duree' => 'nullable|string|max:100',
            'note' => 'nullable|string',
        ]);

        $traitement = Traitement::create([
            'patient_id' => $request->user()->id,
            ...$validated,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Médicament ajouté avec succès.',
            'traitement' => $traitement,
        ], 201);
    }

    // Modifier
    public function update(Request $request, $id)
    {
        $traitement = Traitement::where('id', $id)
            ->where('patient_id', $request->user()->id)
            ->firstOrFail();

        $validated = $request->validate([
            'medicament' => 'required|string|max:255',
            'dosage' => 'nullable|string|max:100',
            'heure' => 'required|date_format:H:i',
            'frequence' => 'nullable|string|max:100',
            'duree' => 'nullable|string|max:100',
            'note' => 'nullable|string',
        ]);

        $traitement->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Traitement modifié avec succès.',
            'traitement' => $traitement,
        ]);
    }

    // Supprimer
    public function destroy(Request $request, $id)
    {
        $traitement = Traitement::where('id', $id)
            ->where('patient_id', $request->user()->id)
            ->firstOrFail();

        $traitement->delete();

        return response()->json([
            'success' => true,
            'message' => 'Traitement supprimé avec succès.',
        ]);
    }
    public function togglePris(Request $request, $id)
{
    $traitement = Traitement::where('id', $id)
        ->where('patient_id', $request->user()->id)
        ->firstOrFail();

    $aujourdHui = now()->toDateString();

    if ($traitement->pris && $traitement->date_prise === $aujourdHui) {
        $traitement->update([
            'pris' => false,
            'date_prise' => null,
        ]);
    } else {
        $traitement->update([
            'pris' => true,
            'date_prise' => $aujourdHui,
        ]);
    }

    return response()->json([
        'success' => true,
        'traitement' => $traitement,
    ]);
}
}