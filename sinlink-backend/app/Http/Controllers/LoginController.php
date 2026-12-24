<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\PasswordResetCode;
use Illuminate\Support\Facades\Mail;

use Illuminate\Support\Facades\Auth;
class LoginController extends Controller
{
    /**
     * LOGIN
     */
    
public function login(Request $request)
{
    $validated = $request->validate([
        'email' => 'required|email',
        'password' => 'required|string',
    ]);

    $user = User::where('email', $validated['email'])->first();

    if (!$user || !Hash::check($validated['password'], $user->password)) {
        return response()->json([
            'success' => false,
            'message' => 'Email ou mot de passe incorrect.',
        ], 401);
    }

    if ($user->statut !== 'ACTIF') {
        return response()->json([
            'success' => false,
            'message' => 'Votre compte n’est pas actif.',
        ], 403);
    }

    $user->update([
        'derniere_connexion' => now(),
    ]);

    $origin = rtrim($request->header('Origin', ''), '/');

    $websiteOrigin = 'https://desktop-qh5s7o5.tail6e5bb2.ts.net';

    // Connexion du site web par session Cookie
    if ($origin === $websiteOrigin) {
        Auth::guard('web')->login($user);

        $request->session()->regenerate();

        return response()->json([
            'success' => true,
            'message' => 'Connexion réussie.',
            'user' => $user,
        ]);
    }

    // Connexion Flutter par Bearer Token
    $token = $user->createToken('sinlink-token')->plainTextToken;

    return response()->json([
        'success' => true,
        'message' => 'Connexion réussie.',
        'token' => $token,
        'user' => $user,
    ]);
}

    /**
 * SEND PASSWORD RESET CODE
 */
public function sendResetCode(Request $request)
{
    // Validation
    $request->validate([
        'email' => 'required|email',
    ]);

    // Recherche de l'utilisateur
    $user = User::where('email', $request->email)->first();

    // Vérifier que l'email existe
    if (!$user) {
        return response()->json([
            'success' => false,
            'message' => 'Aucun compte associé à cette adresse email.',
        ], 404);
    }

    // Supprimer les anciens codes
    PasswordResetCode::where(
        'email',
        $request->email
    )->delete();

    // Générer un code de 6 chiffres
    $code = (string) random_int(100000, 999999);

    // Enregistrer le code
    PasswordResetCode::create([
        'email' => $request->email,
        'code' => $code,
        'expires_at' => now()->addMinutes(10),
    ]);
    Mail::raw(
    "Bonjour,\n\nVotre code de réinitialisation SinLink est : {$code}\n\nCe code est valable pendant 10 minutes.\n\nSi vous n'avez pas demandé cette réinitialisation, ignorez cet email.",
    function ($message) use ($request) {
        $message
            ->to($request->email)
            ->subject('Code de réinitialisation - SinLink');
    }
);

    return response()->json([
        'success' => true,
        'message' => 'Code de réinitialisation généré avec succès.',
        'code' => $code,
    ], 200);
}
/**
 * VERIFY PASSWORD RESET CODE
 */
public function verifyResetCode(Request $request)
{
    $request->validate([
        'email' => 'required|email',
        'code' => 'required|string|size:6',
    ]);

    $resetCode = PasswordResetCode::where('email', $request->email)
        ->where('code', $request->code)
        ->first();

    if (!$resetCode) {
        return response()->json([
            'success' => false,
            'message' => 'Code de réinitialisation incorrect.',
        ], 400);
    }

    if ($resetCode->expires_at->isPast()) {
        $resetCode->delete();

        return response()->json([
            'success' => false,
            'message' => 'Le code de réinitialisation a expiré.',
        ], 400);
    }

    return response()->json([
        'success' => true,
        'message' => 'Code vérifié avec succès.',
    ], 200);
}
/**
 * RESET PASSWORD
 */
public function resetPassword(Request $request)
{
    $request->validate([
        'email' => 'required|email',
        'code' => 'required|string|size:6',
        'password' => 'required|string|min:8|confirmed',
    ]);

    // البحث عن الكود
    $resetCode = PasswordResetCode::where('email', $request->email)
        ->where('code', $request->code)
        ->first();

    // الكود غير صحيح
    if (!$resetCode) {
        return response()->json([
            'success' => false,
            'message' => 'Code de réinitialisation incorrect.',
        ], 400);
    }

    // الكود منتهي الصلاحية
    if ($resetCode->expires_at->isPast()) {
        $resetCode->delete();

        return response()->json([
            'success' => false,
            'message' => 'Le code de réinitialisation a expiré.',
        ], 400);
    }

    // البحث عن المستخدم
    $user = User::where('email', $request->email)->first();

    if (!$user) {
        return response()->json([
            'success' => false,
            'message' => 'Utilisateur introuvable.',
        ], 404);
    }

    // تغيير كلمة المرور
    $user->password = Hash::make($request->password);
    $user->save();

    // حذف الكود بعد استعماله
    $resetCode->delete();

    return response()->json([
        'success' => true,
        'message' => 'Mot de passe réinitialisé avec succès.',
    ], 200);
}

    /**
     * LOGOUT
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Déconnexion réussie.',
        ]);
    }
}

