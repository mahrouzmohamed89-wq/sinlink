<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        // =====================================================
        // VALIDATION
        // =====================================================

        $request->validate([
            'email' => [
                'required',
                'email',
            ],

            'password' => [
                'required',
                'string',
            ],
        ]);

        // =====================================================
        // SEARCH USER
        // =====================================================

        $user = User::where(
            'email',
            $request->email
        )->first();

        // =====================================================
        // CHECK EMAIL
        // =====================================================

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Email ou mot de passe incorrect.',
            ], 401);
        }

        // =====================================================
        // CHECK PASSWORD
        // =====================================================

        if (!Hash::check(
            $request->password,
            $user->password
        )) {
            return response()->json([
                'success' => false,
                'message' => 'Email ou mot de passe incorrect.',
            ], 401);
        }

        // =====================================================
        // CHECK ACCOUNT STATUS
        // =====================================================

        if ($user->statut !== 'ACTIF') {
            return response()->json([
                'success' => false,
                'message' => 'Votre compte n’est pas actif.',
                'statut' => $user->statut,
            ], 403);
        }

        // =====================================================
        // UPDATE LAST CONNECTION
        // =====================================================

        $user->update([
            'derniere_connexion' => now(),
        ]);

        // =====================================================
        // SUCCESS
        // =====================================================

        return response()->json([
            'success' => true,

            'message' => 'Connexion réussie.',

            'user' => [
                'id' => $user->id,
                'nom' => $user->nom,
                'prenom' => $user->prenom,
                'email' => $user->email,
                'telephone' => $user->telephone,
                'adresse' => $user->adresse,
                'role' => $user->role,
                'statut' => $user->statut,
                'photo' => $user->photo,
            ],
        ], 200);
    }
}

