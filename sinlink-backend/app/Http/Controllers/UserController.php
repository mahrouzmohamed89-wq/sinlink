<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'date_naissance' => 'required|date',
            'sexe' => 'required|in:Homme,Femme',
            'telephone' => 'required|string|max:20|unique:users,telephone',
            'email' => 'required|email|max:255|unique:users,email',
            'adresse' => 'required|string|max:255',

            'password' => 'required|string|min:8',
            'password_confirmation' => 'required|same:password',

            'role' => 'required|string',
            'statut' => 'required|string',
        ]);

        $user = User::create([
            'nom' => $validated['nom'],
            'prenom' => $validated['prenom'],
            'date_naissance' => $validated['date_naissance'],
            'sexe' => $validated['sexe'],
            'telephone' => $validated['telephone'],
            'email' => $validated['email'],
            'adresse' => $validated['adresse'],
            'password' => $validated['password'],
            'role' => $validated['role'],
            'statut' => $validated['statut'],
        ]);

        return response()->json([
            'message' => 'Utilisateur créé avec succès',
            'user' => $user
        ], 201);
    }
}