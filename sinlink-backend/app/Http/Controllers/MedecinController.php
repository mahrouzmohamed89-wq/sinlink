<?php

namespace App\Http\Controllers;

use App\Models\Medecin;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use App\Models\Notification;

class MedecinController extends Controller
{
    // =========================================================
    // AFFICHER TOUS LES MEDECINS
    // =========================================================

    public function index()
    {
        $medecins = Medecin::with('user')->get();

        return response()->json([
            'success' => true,
            'medecins' => $medecins
        ]);
    }

    // =========================================================
    // AFFICHER UN MEDECIN
    // =========================================================

    public function show($id)
    {
        $medecin = Medecin::with('user')
            ->where('user_id', $id)
            ->first();

        if (!$medecin) {
            return response()->json([
                'success' => false,
                'message' => 'Médecin introuvable'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'medecin' => $medecin
        ]);
    }

    // =========================================================
    // CREER USER + PROFIL MEDECIN
    // =========================================================

    public function store(Request $request)
    {
        $validated = $request->validate([

            'nom' => ['required', 'string', 'max:255'],
            'prenom' => ['required', 'string', 'max:255'],
            'date_naissance' => ['required', 'date'],
            'sexe' => ['required', Rule::in(['Homme', 'Femme'])],

            'telephone' => [
                'required', 'string', 'max:20', 'unique:users,telephone'
            ],

            'email' => [
                'required', 'email', 'max:255', 'unique:users,email'
            ],

            'adresse' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:8'],
            'password_confirmation' => ['required', 'same:password'],

            'numero_ordre' => [
                'required', 'string', 'max:50', 'unique:medecins,numero_ordre'
            ],

            'specialite' => ['required', 'string', 'max:100'],
            'nom_clinique' => ['nullable', 'string', 'max:150'],
            'adresse_clinique' => ['nullable', 'string', 'max:255'],
            'telephone_professionnel' => ['nullable', 'string', 'max:20'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],

            'document_professionnel' => [
                'nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'
            ],
        ]);

        try {

            $result = DB::transaction(function () use ($request, $validated) {

                $user = User::create([
                    'nom' => $validated['nom'],
                    'prenom' => $validated['prenom'],
                    'email' => $validated['email'],
                    'password' => Hash::make($validated['password']),
                    'date_naissance' => $validated['date_naissance'],
                    'sexe' => $validated['sexe'],
                    'telephone' => $validated['telephone'],
                    'adresse' => $validated['adresse'],
                    'role' => 'MEDECIN',
                    'statut' => 'EN_ATTENTE',
                ]);

                $documentPath = null;

                if ($request->hasFile('document_professionnel')) {
                    $documentPath = $request
                        ->file('document_professionnel')
                        ->store('documents/medecins', 'public');
                }

                $medecin = Medecin::create([
                    'user_id' => $user->id,
                    'numero_ordre' => $validated['numero_ordre'],
                    'specialite' => $validated['specialite'],
                    'nom_clinique' => $validated['nom_clinique'] ?? null,
                    'adresse_clinique' => $validated['adresse_clinique'] ?? null,
                    'document_professionnel' => $documentPath,
                    'telephone_professionnel' => $validated['telephone_professionnel'] ?? null,
                    'latitude' => $validated['latitude'] ?? null,
                    'longitude' => $validated['longitude'] ?? null,
                ]);
                // -------------------------
// NOTIFICATION ADMIN
// -------------------------

$admin = User::where('role', 'ADMIN')->first();

if ($admin) {
    Notification::create([
        'user_id' => $admin->id,

        'titre' => 'Nouvelle demande médecin',

        'contenu' =>
            $user->prenom . ' ' .
            $user->nom .
            ' vient de soumettre une demande d’inscription médecin.',

        'type' => 'SYSTEME',

        'lu' => false,

        'lien' => '/admin/medecins',
    ]);
}

                return [
                    'user' => $user,
                    'medecin' => $medecin,
                ];
            });

            return response()->json([
                'success' => true,
                'message' => 'Votre compte médecin a été créé avec succès.',
                'user' => $result['user'],
                'medecin' => $result['medecin']->load('user'),
            ], 201);

        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Une erreur est survenue lors de la création du compte médecin.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    // =========================================================
// PROFIL DU MEDECIN CONNECTÉ
// =========================================================

private function removeLightBackground($file, string $folder): string
{
    $imageData = file_get_contents($file->getRealPath());
    $source = imagecreatefromstring($imageData);

    if (!$source) {
        throw new \RuntimeException('Impossible de lire l’image.');
    }

    $width = imagesx($source);
    $height = imagesy($source);

    $result = imagecreatetruecolor($width, $height);

    imagealphablending($result, false);
    imagesavealpha($result, true);

    for ($y = 0; $y < $height; $y++) {
        for ($x = 0; $x < $width; $x++) {
            $color = imagecolorat($source, $x, $y);

            $red = ($color >> 16) & 0xFF;
            $green = ($color >> 8) & 0xFF;
            $blue = $color & 0xFF;

            $max = max($red, $green, $blue);
            $min = min($red, $green, $blue);

            $saturation = $max - $min;

            $luminance = (
                0.299 * $red +
                0.587 * $green +
                0.114 * $blue
            );

            // الحفاظ على الحبر الملون مثل الأحمر والأزرق
            $colorAlpha = ($saturation - 12) * 4;

            // الحفاظ على الحبر الداكن مثل الكتابة السوداء
            $darkAlpha = (135 - $luminance) * 5;

            $alpha = max(
                0,
                min(255, max($colorAlpha, $darkAlpha))
            );

            $gdAlpha = 127 - (int) round($alpha * 127 / 255);

            $newColor = imagecolorallocatealpha(
                $result,
                $red,
                $green,
                $blue,
                $gdAlpha
            );

            imagesetpixel($result, $x, $y, $newColor);
        }
    }

    $filename = $folder . '/' . uniqid('processed_', true) . '.png';

    ob_start();
    imagepng($result);
    $pngData = ob_get_clean();

    imagedestroy($source);
    imagedestroy($result);

    if (!$pngData) {
        throw new \RuntimeException('Erreur lors de la création PNG.');
    }

    Storage::disk('public')->put($filename, $pngData);

    return $filename;
}

public function profile(Request $request)
{
    $user = $request->user();

    $medecin = Medecin::with('user')
        ->where('user_id', $user->id)
        ->first();

    if (!$medecin) {
        return response()->json([
            'success' => false,
            'message' => 'Profil médecin introuvable'
        ], 404);
    }

    return response()->json([
        'success' => true,
        'medecin' => $medecin
    ]);
}

public function updateProfile(Request $request)
{
    $user = $request->user();

    $medecin = Medecin::with('user')
        ->where('user_id', $user->id)
        ->first();

    if (!$medecin) {
        return response()->json([
            'success' => false,
            'message' => 'Profil médecin introuvable'
        ], 404);
    }

    $validated = $request->validate([
        'nom' => 'sometimes|string|max:255',
        'prenom' => 'sometimes|string|max:255',

        'email' => [
            'sometimes',
            'email',
            'max:255',
            'unique:users,email,' . $user->id,
        ],

        'telephone' => [
            'sometimes',
            'string',
            'max:30',
            'unique:users,telephone,' . $user->id,
        ],

        'specialite' => 'sometimes|string|max:255',

        'photo' => 'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:5120',

        'signature' => 'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:5120',

'cachet' => 'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
   
        ]);


    try {
        DB::beginTransaction();

        // =========================
        // USER
        // =========================

        if ($request->has('nom')) {
            $user->nom = $request->nom;
        }

        if ($request->has('prenom')) {
            $user->prenom = $request->prenom;
        }

        if ($request->has('email')) {
            $user->email = $request->email;
        }

        if ($request->has('telephone')) {
            $user->telephone = $request->telephone;
        }

        // =========================
        // PHOTO
        // =========================

        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')
                ->store('documents/medecins', 'public');

            $user->photo = $photoPath;
        }
        // =========================

// =========================
// SIGNATURE
// =========================

if ($request->hasFile('signature')) {

    // الاحتفاظ بالصورة الأصلية
    $request->file('signature')->store(
        'documents/medecins/signatures/originals',
        'public'
    );

    // إنشاء نسخة PNG بخلفية شفافة
    $signaturePath = $this->removeLightBackground(
        $request->file('signature'),
        'documents/medecins/signatures'
    );

    $medecin->signature_path = $signaturePath;
}

// =========================
// CACHET
// =========================

if ($request->hasFile('cachet')) {

    // الاحتفاظ بالصورة الأصلية
    $request->file('cachet')->store(
        'documents/medecins/cachets/originals',
        'public'
    );

    // إنشاء نسخة PNG بخلفية شفافة
    $cachetPath = $this->removeLightBackground(
        $request->file('cachet'),
        'documents/medecins/cachets'
    );

    $medecin->cachet_path = $cachetPath;
}



        $user->save();

        // =========================
        // MEDECIN
        // =========================

        if ($request->has('specialite')) {
            $medecin->specialite = $request->specialite;
        }

        $medecin->save();

        DB::commit();

        // Recharger les relations
        $medecin->load('user');

        return response()->json([
            'success' => true,
            'message' => 'Profil médecin mis à jour avec succès.',
            'medecin' => $medecin
        ]);

    } catch (\Throwable $e) {

        DB::rollBack();

        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la modification du profil.',
            'error' => $e->getMessage()
        ], 500);
    }
}
public function updatePassword(Request $request)
{
    $user = $request->user();

    $request->validate([
        'current_password' => 'required|string',
        'new_password' => 'required|string|min:8|confirmed',
    ]);

    // نتأكد من كلمة السر القديمة
    if (!Hash::check($request->current_password, $user->password)) {
        return response()->json([
            'success' => false,
            'message' => 'Mot de passe actuel incorrect.'
        ], 422);
    }

    // نبدل كلمة السر
    $user->password = Hash::make($request->new_password);
    $user->save();

    return response()->json([
        'success' => true,
        'message' => 'Mot de passe modifié avec succès.'
    ]);
}


    // =========================================================
    // MODIFIER MEDECIN
    // =========================================================

    public function update(Request $request, $id)
    {
        $medecin = Medecin::where('user_id', $id)->first();

        if (!$medecin) {
            return response()->json([
                'success' => false,
                'message' => 'Médecin introuvable'
            ], 404);
        }

        $validated = $request->validate([
            'numero_ordre' => [
                'sometimes', 'string', 'max:255',
                // fixed table name typo: was "medecin", must be "medecins"
                'unique:medecins,numero_ordre,' . $medecin->user_id . ',user_id'
            ],

            'specialite' => ['sometimes', 'string', 'max:255'],
            'nom_clinique' => ['nullable', 'string', 'max:255'],
            'adresse_clinique' => ['nullable', 'string', 'max:255'],
            'telephone_professionnel' => ['nullable', 'string', 'max:255'],

            'document_professionnel' => [
                'nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'
            ],
        ]);

        try {

            if ($request->hasFile('document_professionnel')) {
                $path = $request
                    ->file('document_professionnel')
                    ->store('documents/medecins', 'public');

                $validated['document_professionnel'] = $path;
            }

            $medecin->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Médecin modifié avec succès',
                'medecin' => $medecin->load('user'),
            ]);

        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la modification',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    // =========================================================
    // MODIFIER LE STATUT (accepter / refuser / suspendre)
    // Correspond à l'enum réel de la table users:
    // EN_ATTENTE, ACTIF, REFUSE, SUSPENDU
    // =========================================================

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'statut' => [
                'required',
                Rule::in(['EN_ATTENTE', 'ACTIF', 'REFUSE', 'SUSPENDU'])
            ],
        ]);

        $medecin = Medecin::where('user_id', $id)->first();

        if (!$medecin) {
            return response()->json([
                'success' => false,
                'message' => 'Médecin introuvable'
            ], 404);
        }

        $user = User::find($medecin->user_id);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Utilisateur introuvable'
            ], 404);
        }

        $user->update([
            'statut' => $request->statut
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Statut du médecin mis à jour avec succès',
            'medecin' => $medecin->load('user'),
        ]);
    }

    // =========================================================
    // SUPPRIMER MEDECIN
    // =========================================================

    public function destroy($id)
    {
        $medecin = Medecin::where('user_id', $id)->first();

        if (!$medecin) {
            return response()->json([
                'success' => false,
                'message' => 'Médecin introuvable'
            ], 404);
        }

        try {

            DB::transaction(function () use ($medecin) {
                $userId = $medecin->user_id;
                $medecin->delete();
                User::where('id', $userId)->delete();
            });

            return response()->json([
                'success' => true,
                'message' => 'Médecin supprimé avec succès'
            ]);

        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
    public function updateClinicLocation(Request $request)
{
    $validated = $request->validate([
        'latitude' => ['required', 'numeric', 'between:-90,90'],
        'longitude' => ['required', 'numeric', 'between:-180,180'],
    ]);

    $user = $request->user();

    $medecin = Medecin::where('user_id', $user->id)->first();

    if (!$medecin) {
        return response()->json([
            'success' => false,
            'message' => 'Profil médecin introuvable'
        ], 404);
    }

    $medecin->update([
        'latitude' => $validated['latitude'],
        'longitude' => $validated['longitude'],
    ]);

    return response()->json([
        'success' => true,
        'message' => 'Position de la clinique enregistrée avec succès.',
        'latitude' => $medecin->latitude,
        'longitude' => $medecin->longitude,
    ]);
}
}