<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | GET PROFILE
    |--------------------------------------------------------------------------
    */

    public function profile(Request $request)
    {
        $admin = $request->user();

        if (!$admin) {
            return response()->json([
                'success' => false,
                'message' => 'Administrateur non authentifié.'
            ], 401);
        }

        if ($admin->role !== 'ADMIN') {
            return response()->json([
                'success' => false,
                'message' => 'Accès réservé à l’administrateur.'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'admin' => $admin
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | UPDATE PROFILE
    |--------------------------------------------------------------------------
    */

    public function updateProfile(Request $request)
    {
        $admin = $request->user();

        if (!$admin) {
            return response()->json([
                'success' => false,
                'message' => 'Administrateur non authentifié.'
            ], 401);
        }

        if ($admin->role !== 'ADMIN') {
            return response()->json([
                'success' => false,
                'message' => 'Accès réservé à l’administrateur.'
            ], 403);
        }

        $validated = $request->validate([
            'nom' => 'required|string|max:255',

            'prenom' => 'nullable|string|max:255',

            'email' => [
                'required',
                'email',
                'max:255',
                'unique:users,email,' . $admin->id,
            ],

            'photo' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],
        ]);


        /*
        |--------------------------------------------------------------------------
        | NOM
        |--------------------------------------------------------------------------
        */

        $admin->nom = $validated['nom'];


        /*
        |--------------------------------------------------------------------------
        | PRENOM
        |--------------------------------------------------------------------------
        */

      $admin->prenom = $request->input('prenom', $admin->prenom);


        /*
        |--------------------------------------------------------------------------
        | EMAIL
        |--------------------------------------------------------------------------
        */

        $admin->email = $validated['email'];


        /*
        |--------------------------------------------------------------------------
        | PHOTO
        |--------------------------------------------------------------------------
        */

        if ($request->hasFile('photo')) {

            // Supprimer ancienne photo
            if (
                $admin->photo &&
                Storage::disk('public')->exists($admin->photo)
            ) {
                Storage::disk('public')->delete($admin->photo);
            }

            // Enregistrer nouvelle photo
            $path = $request
                ->file('photo')
                ->store('admins', 'public');

            $admin->photo = $path;
        }


        /*
        |--------------------------------------------------------------------------
        | SAVE
        |--------------------------------------------------------------------------
        */

        $admin->save();

        /*
        |--------------------------------------------------------------------------
        | REFRESH
        |--------------------------------------------------------------------------
        */

        $admin->refresh();


        return response()->json([
            'success' => true,
            'message' => 'Profil administrateur mis à jour avec succès.',
            'admin' => $admin
        ]);
    }
    public function updatePassword(Request $request)
{
    $admin = $request->user();

    if (!$admin) {
        return response()->json([
            'success' => false,
            'message' => 'Administrateur non authentifié.'
        ], 401);
    }

    if ($admin->role !== 'ADMIN') {
        return response()->json([
            'success' => false,
            'message' => 'Accès réservé à l’administrateur.'
        ], 403);
    }

    $request->validate([
        'current_password' => 'required',
        'password' => 'required|min:8|confirmed',
    ]);

    if (!Hash::check($request->current_password, $admin->password)) {
        return response()->json([
            'success' => false,
            'message' => 'Le mot de passe actuel est incorrect.'
        ], 422);
    }

    $admin->password = Hash::make($request->password);
    $admin->save();

    return response()->json([
        'success' => true,
        'message' => 'Mot de passe modifié avec succès.'
    ]);
}
}

