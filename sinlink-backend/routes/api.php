<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\PatientController;
use App\Http\Controllers\PatientRegisterController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\MedecinController;
use App\Http\Controllers\OrdonnanceController;
use App\Http\Controllers\MedicamentController;
use App\Http\Controllers\LigneOrdonnanceController;
use App\Http\Controllers\PharmacieController;
use App\Http\Controllers\PharmacienController;
use App\Http\Controllers\StockController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\ChatbotController;
use App\Http\Controllers\DemandeConversationController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\DemandePharmacieController;
use App\Http\Controllers\PharmacieRecommendationController;
use App\Http\Controllers\TraitementController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\BonDelivranceController;
use App\Http\Controllers\RendezVousController;
// =========================================================
// ORDONNANCES
// =========================================================

Route::get(
    '/ordonnances/{id}/pharmacies',
    [OrdonnanceController::class, 'pharmacies']
);

Route::get(
    '/ordonnances/verifier/{token}',
    [OrdonnanceController::class, 'verifierParToken']
);

Route::apiResource(
    'ordonnances',
    OrdonnanceController::class
);


// =========================================================
// PATIENTS
// =========================================================

Route::get(
    '/patients',
    [PatientController::class, 'index']
);

Route::get(
    '/patients/{id}',
    [PatientController::class, 'show']
);

Route::post(
    '/patients',
    [PatientController::class, 'store']
);


// =========================================================
// USERS
// =========================================================

Route::post(
    '/users',
    [UserController::class, 'store']
);


// =========================================================
// MEDICAMENTS
// =========================================================

Route::get(
    '/medicaments/{id}/pharmacies',
    [MedicamentController::class, 'pharmacies']
);

Route::apiResource(
    'medicaments',
    MedicamentController::class
);


// =========================================================
// LIGNE ORDONNANCES
// =========================================================

Route::apiResource(
    'ligne-ordonnances',
    LigneOrdonnanceController::class
);


// =========================================================
// PHARMACIES
// =========================================================

Route::apiResource(
    'pharmacies',
    PharmacieController::class
);


// =========================================================
// PHARMACIENS
// =========================================================

// =========================================================
// PHARMACIENS
// =========================================================

Route::apiResource(
    'pharmaciens',
    PharmacienController::class
);

Route::put(
    '/pharmaciens/{id}/status',
    [PharmacienController::class, 'updateStatus']
);




// =========================================================
// REGISTER PATIENT
// =========================================================

Route::post(
    '/register/patient',
    [PatientRegisterController::class, 'register']
);

Route::get('/debug-cors', function (Illuminate\Http\Request $request) {
    return response()->json([
        'origins' => config('cors.allowed_origins'),
        'paths' => config('cors.paths'),
        'origin' => $request->header('Origin'),
        'host' => $request->getHost(),
        'bootstrap' => file_get_contents(base_path('bootstrap/app.php')),
        'middleware_file' => file_get_contents(base_path('app/Http/Middleware/DebugCorsMiddleware.php')),
        'global_middleware' => app(\Illuminate\Contracts\Http\Kernel::class)->getMiddleware(),
        'api_group' => app(\Illuminate\Contracts\Http\Kernel::class)->getMiddlewareGroups()['api'] ?? null,
    ]);
});


// =========================================================
// MEDECINS
// =========================================================

Route::apiResource(
    'medecins',
    MedecinController::class
);

Route::put(
    '/medecins/{id}/status',
    [MedecinController::class, 'updateStatus']
);


// =========================================================
// LOGIN
// =========================================================

Route::post(
    '/login',
    [LoginController::class, 'login']
);
   Route::post(
    '/forgot-password',
    [LoginController::class, 'sendResetCode']
);
Route::post(
    '/verify-reset-code',
    [LoginController::class, 'verifyResetCode']
);
Route::post(
    '/reset-password',
    [LoginController::class, 'resetPassword']
);
Route::get(
    '/medecin/test-ai',
    [OrdonnanceController::class, 'testAI']
);

Route::post(
    '/medecin/ordonnances/valider-ai',
    [OrdonnanceController::class, 'validerAI']
);
Route::post(
    '/pharmacies/recommendation',
    [PharmacieRecommendationController::class, 'recommend']
);

// =========================================================
// AUTHENTICATED USER
// =========================================================

Route::middleware('auth:sanctum')->group(function () {

// =========================================
// RENDEZ-VOUS
// =========================================

// PATIENT
Route::post(
    '/patient/rendez-vous',
    [RendezVousController::class, 'store']
);

Route::get(
    '/patient/rendez-vous',
    [RendezVousController::class, 'indexForPatient']
);

Route::put(
    '/patient/rendez-vous/{id}/confirmer',
    [RendezVousController::class, 'confirmer']
);
Route::put(
    '/patient/rendez-vous/{id}/annuler',
    [RendezVousController::class, 'annuler']
);
// MEDECIN
Route::get(
    '/medecin/rendez-vous',
    [RendezVousController::class, 'indexForMedecin']
);

Route::put(
    '/medecin/rendez-vous/{id}/proposer',
    [RendezVousController::class, 'proposer']
);

Route::put(
    '/medecin/rendez-vous/{id}/refuser',
    [RendezVousController::class, 'refuser']
);

    // Logout
    Route::post(
        '/logout',
        [LoginController::class, 'logout']
    );
    Route::get('/test-auth-db', function (Illuminate\Http\Request $request) {
    return response()->json([
        'user' => $request->user(),
        'database' => config('database.default'),
    ]);
});
Route::post(
    '/demandes-pharmacie',
    [DemandePharmacieController::class, 'store']
);

Route::get(
    '/patient/demandes-pharmacie',
    [DemandePharmacieController::class, 'indexForPatient']
);

Route::put(
    '/pharmacien/demandes-pharmacie/{id}/paiement',
    [DemandePharmacieController::class, 'envoyerInfosPaiement']
);

Route::get(
    '/pharmacien/demandes-pharmacie/{id}/montant',
    [DemandePharmacieController::class, 'calculerMontantPaiement']
);

Route::get(
    '/pharmacien/demandes-pharmacie',
    [DemandePharmacieController::class, 'indexForPharmacien']
);
Route::put(
    '/pharmacien/demandes-pharmacie/{id}',
    [DemandePharmacieController::class, 'updateStatut']
);
Route::get(
    '/pharmacies-disponibles',
    [DemandePharmacieController::class, 'pharmaciesDisponibles']
);
Route::get(
    '/pharmacien/ordonnances',
    [OrdonnanceController::class, 'indexForPharmacien']
);


// =====================================================
// ANALYSES MEDICALES
// =====================================================

Route::post(
    '/patient/analyses',
    [\App\Http\Controllers\AnalyseMedicaleController::class, 'store']
);

Route::get(
    '/patient/analyses',
    [\App\Http\Controllers\AnalyseMedicaleController::class, 'indexPatient']
);

Route::get(
    '/medecin/analyses',
    [\App\Http\Controllers\AnalyseMedicaleController::class, 'indexMedecin']
);



Route::get('/patient/traitements', [TraitementController::class, 'index']);
    Route::post('/patient/traitements', [TraitementController::class, 'store']);
    Route::put('/patient/traitements/{id}', [TraitementController::class, 'update']);
    Route::delete('/patient/traitements/{id}', [TraitementController::class, 'destroy']);
    Route::put('/patient/traitements/{id}/toggle-pris', [TraitementController::class, 'togglePris']);
    // =====================================================
// STOCKS - PHARMACIEN
// =====================================================

Route::apiResource(
    'stocks',
    StockController::class
);

    // PHARMACIEN
Route::get(
    '/pharmacien/profile',
    [PharmacienController::class, 'profile']
);
Route::put(
    '/pharmacien/profile',
    [PharmacienController::class, 'updateProfile']
);
Route::put(
    '/pharmacien/password',
    [PharmacienController::class, 'updatePassword']
);

     // MEDECIN
    Route::get(
        '/medecin/profile',
        [MedecinController::class, 'profile']
    );

    Route::put(
    '/medecin/profile',
    [MedecinController::class, 'updateProfile']
);
Route::put(
    '/medecin/clinique/location',
    [MedecinController::class, 'updateClinicLocation']
);

Route::put(
    '/medecin/password',
    [MedecinController::class, 'updatePassword']
);


// Bons de délivrance
Route::post(
    '/pharmacien/bons-delivrance/{ordonnanceId}',
    [BonDelivranceController::class, 'store']
);

Route::get(
    '/pharmacien/bons-delivrance/{id}',
    [BonDelivranceController::class, 'show']
);

Route::get(
    '/pharmacien/ordonnances/{ordonnanceId}/bon-delivrance',
    [BonDelivranceController::class, 'byOrdonnance']
);

// =====================================================
// NOTIFICATIONS
// =====================================================

Route::get(
    '/patient/notifications',
    [NotificationController::class, 'index']
);

Route::put(
    '/patient/notifications/{id}/read',
    [NotificationController::class, 'markAsRead']
);

Route::put(
    '/patient/notifications/read-all',
    [NotificationController::class, 'markAllAsRead']
);

// =====================================================
// NOTIFICATIONS MEDECIN
// =====================================================

Route::get(
    '/medecin/notifications',
    [NotificationController::class, 'index']
);

Route::put(
    '/medecin/notifications/{id}/read',
    [NotificationController::class, 'markAsRead']
);

Route::put(
    '/medecin/notifications/read-all',
    [NotificationController::class, 'markAllAsRead']
);
// =====================================================
// NOTIFICATIONS PHARMACIEN
// =====================================================

Route::get(
    '/pharmacien/notifications',
    [NotificationController::class, 'index']
);

Route::put(
    '/pharmacien/notifications/{id}/read',
    [NotificationController::class, 'markAsRead']
);

Route::put(
    '/pharmacien/notifications/read-all',
    [NotificationController::class, 'markAllAsRead']
);
// =====================================================
// NOTIFICATIONS ADMIN
// =====================================================

Route::get(
    '/admin/notifications',
    [NotificationController::class, 'index']
);

Route::put(
    '/admin/notifications/{id}/read',
    [NotificationController::class, 'markAsRead']
);

Route::put(
    '/admin/notifications/read-all',
    [NotificationController::class, 'markAllAsRead']
);
// =====================================================
// ORDONNANCES MEDECIN
// =====================================================
Route::post(
    '/medecin/ordonnances/verifier-disponibilite',
    [OrdonnanceController::class, 'verifierDisponibiliteMedicaments']
);

Route::post(
    '/medecin/ordonnances/suggerer-generique-ai',
    [OrdonnanceController::class, 'suggererGeneriqueAvecAI']
);

Route::get(
    '/medecin/ordonnances',
    [OrdonnanceController::class, 'index']
);

Route::post(
    '/medecin/ordonnances',
    [OrdonnanceController::class, 'store']
);

Route::get(
    '/medecin/ordonnances/{id}',
    [OrdonnanceController::class, 'show']
);

Route::put(
    '/medecin/ordonnances/{id}',
    [OrdonnanceController::class, 'update']
);

Route::delete(
    '/medecin/ordonnances/{id}',
    [OrdonnanceController::class, 'destroy']
);

Route::post(
    '/medecin/ordonnances/{id}/envoyer',
    [OrdonnanceController::class, 'envoyer']
);
Route::get(
    '/medecin/mes-patients',
    [OrdonnanceController::class, 'mesPatients']
);

Route::put(
    '/patient/ordonnances/{id}/lire',
    [PatientController::class, 'lireOrdonnance']
);

// =========================================================
// DEMANDES DE CONVERSATION - MEDECIN
// =========================================================

Route::get(
    '/medecin/messages/demandes',
    [DemandeConversationController::class, 'medecinDemandes']
);

Route::put(
    '/medecin/messages/demandes/{id}',
    [DemandeConversationController::class, 'respondreDemande']
);

    // =====================================================
// PATIENT
// =====================================================
Route::post('/patient/chatbot', [ChatbotController::class, 'chat']);

Route::get(
    '/patient/profile',
    [PatientController::class, 'profile']
);
Route::put(
    '/patient/profile',
    [PatientController::class, 'updateProfile']
);
Route::put(
    '/patient/password',
    [PatientController::class, 'updatePassword']
);

Route::get(
    '/patient/ordonnances',
    [PatientController::class, 'ordonnances']
);

Route::post(
    '/patient/demandes-medecin',
    [DemandeConversationController::class, 'store']
);
Route::get(
    '/patient/demandes-medecin',
    [DemandeConversationController::class, 'index']
);
Route::put(
    '/patient/location',
    [PatientController::class, 'updateLocation']
);


    // =====================================================
    // ADMIN
    // =====================================================

 Route::middleware('auth:sanctum')->group(function () {

        Route::get(
            '/admin/profile',
            [AdminController::class, 'profile']
        );

        Route::put(
            '/admin/profile',
            [AdminController::class, 'updateProfile']
        );

        Route::put(
            '/admin/password',
            [AdminController::class, 'updatePassword']
        );

        Route::get(
    '/messages/{conversationId}',
    [MessageController::class, 'index']
);

Route::post(
    '/messages/{conversationId}',
    [MessageController::class, 'store']
);

Route::put(
    '/messages/{conversationId}/read',
    [MessageController::class, 'markAsRead']
);
Route::put(
    '/pharmacien/location',
    [PharmacieController::class, 'updateLocation']
);
     
    });

});