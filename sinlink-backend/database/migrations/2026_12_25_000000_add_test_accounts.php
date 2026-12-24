<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

return new class extends Migration
{
    public function up(): void
    {
        $password = Hash::make('Test12345');

        // Patient
        $patientUserId = DB::table('users')->where('email', 'testpatient@sinlink.dz')->value('id');
        if (!$patientUserId) {
            $patientUserId = DB::table('users')->insertGetId([
                'nom' => 'Test',
                'prenom' => 'Patient',
                'email' => 'testpatient@sinlink.dz',
                'password' => $password,
                'telephone' => '0550999001',
                'adresse' => 'Tiaret',
                'role' => 'PATIENT',
                'statut' => 'ACTIF',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            DB::table('patients')->insertOrIgnore([
                'user_id' => $patientUserId,
                'groupe_sanguin' => 'O+',
                'allergies' => 'Aucune',
                'maladies_chroniques' => 'Aucune',
                'latitude' => 35.3711,
                'longitude' => 1.317,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Medecin
        $medecinUserId = DB::table('users')->where('email', 'testmedecin@sinlink.dz')->value('id');
        if (!$medecinUserId) {
            $medecinUserId = DB::table('users')->insertGetId([
                'nom' => 'Test',
                'prenom' => 'Medecin',
                'email' => 'testmedecin@sinlink.dz',
                'password' => $password,
                'telephone' => '0550999002',
                'adresse' => 'Tiaret',
                'role' => 'MEDECIN',
                'statut' => 'ACTIF',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            DB::table('medecins')->insertOrIgnore([
                'user_id' => $medecinUserId,
                'numero_ordre' => 'ORD-TEST-001',
                'specialite' => 'Medecine generale',
                'nom_clinique' => 'Clinique Test',
                'adresse_clinique' => 'Tiaret',
                'latitude' => 35.3711,
                'longitude' => 1.317,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Pharmacien
        $pharmacienUserId = DB::table('users')->where('email', 'testpharmacien@sinlink.dz')->value('id');
        if (!$pharmacienUserId) {
            $pharmacienUserId = DB::table('users')->insertGetId([
                'nom' => 'Test',
                'prenom' => 'Pharmacien',
                'email' => 'testpharmacien@sinlink.dz',
                'password' => $password,
                'telephone' => '0550999003',
                'adresse' => 'Tiaret',
                'role' => 'PHARMACIEN',
                'statut' => 'ACTIF',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $pharmacieId = DB::table('pharmacies')->value('id');
            if (!$pharmacieId) {
                $pharmacieId = DB::table('pharmacies')->insertGetId([
                    'nom' => 'Pharmacie Test',
                    'adresse' => 'Tiaret',
                    'telephone' => '0550999010',
                    'email' => 'pharmacie.test@sinlink.dz',
                    'latitude' => 35.3711,
                    'longitude' => 1.317,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            DB::table('pharmaciens')->insertOrIgnore([
                'user_id' => $pharmacienUserId,
                'pharmacie_id' => $pharmacieId,
                'numero_agrement' => 'AGR-TEST-001',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        // no-op
    }
};
