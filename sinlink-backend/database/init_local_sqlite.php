<?php

/**
 * Reconstruit la base SQLite locale avec le schéma complet attendu par
 * l'application (migrations + tables/colonnes présentes uniquement en prod).
 *
 * Usage : php database/init_local_sqlite.php
 */

$dbPath = __DIR__ . '/database.sqlite';

if (file_exists($dbPath)) {
    unlink($dbPath);
}

$pdo = new PDO('sqlite:' . $dbPath);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->exec('PRAGMA foreign_keys = ON');

$tables = [
    "CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nom varchar NOT NULL,
        prenom varchar NOT NULL,
        email varchar NOT NULL UNIQUE,
        email_verified_at datetime NULL,
        password varchar NOT NULL,
        remember_token varchar NULL,
        created_at datetime NULL,
        updated_at datetime NULL,
        date_naissance date NULL,
        sexe varchar NULL,
        telephone varchar NULL UNIQUE,
        photo varchar NULL,
        adresse varchar NULL,
        role varchar NOT NULL DEFAULT 'PATIENT',
        statut varchar NOT NULL DEFAULT 'EN_ATTENTE',
        derniere_connexion datetime NULL
    )",
    "CREATE TABLE password_reset_tokens (
        email varchar PRIMARY KEY,
        token varchar NOT NULL,
        created_at datetime NULL
    )",
    "CREATE TABLE sessions (
        id varchar PRIMARY KEY,
        user_id integer NULL,
        ip_address varchar NULL,
        user_agent text NULL,
        payload text NOT NULL,
        last_activity integer NOT NULL
    )",
    "CREATE TABLE cache (
        key varchar PRIMARY KEY,
        value text NOT NULL,
        expiration integer NOT NULL
    )",
    "CREATE TABLE cache_locks (
        key varchar PRIMARY KEY,
        owner varchar NOT NULL,
        expiration integer NOT NULL
    )",
    "CREATE TABLE jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        queue varchar NOT NULL,
        payload text NOT NULL,
        attempts integer NOT NULL,
        reserved_at integer NULL,
        available_at integer NOT NULL,
        created_at integer NOT NULL
    )",
    "CREATE TABLE job_batches (
        id varchar PRIMARY KEY,
        name varchar NOT NULL,
        total_jobs integer NOT NULL,
        pending_jobs integer NOT NULL,
        failed_jobs integer NOT NULL,
        failed_job_ids text NOT NULL,
        options text NULL,
        cancelled_at integer NULL,
        created_at integer NOT NULL,
        finished_at integer NULL
    )",
    "CREATE TABLE failed_jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        uuid varchar NOT NULL UNIQUE,
        connection varchar NOT NULL,
        queue varchar NOT NULL,
        payload text NOT NULL,
        exception text NOT NULL,
        failed_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
    )",
    "CREATE TABLE patients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id integer NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
        groupe_sanguin varchar NULL,
        allergies text NULL,
        maladies_chroniques text NULL,
        created_at datetime NULL,
        updated_at datetime NULL,
        latitude decimal NULL,
        longitude decimal NULL
    )",
    "CREATE TABLE medecins (
        user_id integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        numero_ordre varchar NOT NULL UNIQUE,
        specialite varchar NOT NULL,
        nom_clinique varchar NULL,
        adresse_clinique varchar NULL,
        document_professionnel varchar NULL,
        telephone_professionnel varchar NULL,
        created_at datetime NULL,
        updated_at datetime NULL,
        signature_path varchar NULL,
        cachet_path varchar NULL,
        latitude decimal NULL,
        longitude decimal NULL
    )",
    "CREATE TABLE pharmacies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nom varchar NOT NULL,
        adresse varchar NOT NULL,
        telephone varchar NOT NULL UNIQUE,
        email varchar NULL UNIQUE,
        latitude decimal NULL,
        longitude decimal NULL,
        horaires varchar NULL,
        photo varchar NULL,
        est_garde integer NOT NULL DEFAULT 0,
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE pharmaciens (
        user_id integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        pharmacie_id integer NULL REFERENCES pharmacies(id) ON DELETE RESTRICT,
        numero_agrement varchar NOT NULL UNIQUE,
        document_professionnel varchar NULL,
        created_at datetime NULL,
        updated_at datetime NULL,
        nom_pharmacie_demande varchar NULL,
        adresse_pharmacie_demande varchar NULL,
        telephone_pharmacie_demande varchar NULL
    )",
    "CREATE TABLE medicaments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nom varchar NOT NULL,
        dosage varchar NOT NULL,
        forme varchar NOT NULL,
        description text NULL,
        est_generique integer NOT NULL DEFAULT 0,
        medicament_reference_id integer NULL REFERENCES medicaments(id) ON DELETE SET NULL,
        necessite_ordonnance integer NOT NULL DEFAULT 1,
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE ordonnances (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        medecin_id integer NOT NULL REFERENCES medecins(user_id) ON DELETE RESTRICT,
        patient_id integer NOT NULL REFERENCES patients(id) ON DELETE RESTRICT,
        code_ordonnance varchar NOT NULL UNIQUE,
        date_prescription datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        statut varchar NOT NULL DEFAULT 'EN_ATTENTE',
        remarque text NULL,
        date_expiration date NULL,
        ia_validee integer NOT NULL DEFAULT 0,
        lue_par_patient integer NOT NULL DEFAULT 0,
        created_at datetime NULL,
        updated_at datetime NULL,
        signature_snapshot_path varchar NULL,
        cachet_snapshot_path varchar NULL,
        verification_token varchar NULL UNIQUE
    )",
    "CREATE TABLE ligne_ordonnances (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ordonnance_id integer NOT NULL REFERENCES ordonnances(id) ON DELETE CASCADE,
        medicament_id integer NOT NULL REFERENCES medicaments(id) ON DELETE RESTRICT,
        frequence varchar NOT NULL,
        duree varchar NOT NULL,
        nombre_boites integer NOT NULL,
        remarque text NULL,
        ordre integer NOT NULL DEFAULT 1,
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE stocks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pharmacie_id integer NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
        medicament_id integer NOT NULL REFERENCES medicaments(id) ON DELETE CASCADE,
        quantite integer NOT NULL DEFAULT 0,
        created_at datetime NULL,
        updated_at datetime NULL,
        seuil_minimum integer NOT NULL DEFAULT 10,
        prix decimal NOT NULL DEFAULT 0,
        UNIQUE (pharmacie_id, medicament_id)
    )",
    "CREATE TABLE conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ordonnance_id integer NULL REFERENCES ordonnances(id) ON DELETE CASCADE,
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE participant_conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        conversation_id integer NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
        user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at datetime NULL,
        updated_at datetime NULL,
        UNIQUE (conversation_id, user_id)
    )",
    "CREATE TABLE messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        conversation_id integer NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
        expediteur_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type_message varchar NOT NULL DEFAULT 'TEXTE',
        contenu text NULL,
        piece_jointe varchar NULL,
        lu integer NOT NULL DEFAULT 0,
        supprime integer NOT NULL DEFAULT 0,
        date_envoi datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
        date_lecture datetime NULL,
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE demande_conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ordonnance_id integer NULL REFERENCES ordonnances(id) ON DELETE CASCADE,
        demandeur_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        destinataire_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        motif text NULL,
        statut varchar NOT NULL DEFAULT 'EN_ATTENTE',
        conversation_id integer NULL,
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        titre varchar NOT NULL,
        contenu text NOT NULL,
        type varchar NOT NULL,
        lu integer NOT NULL DEFAULT 0,
        lien varchar NULL,
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE personal_access_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tokenable_type varchar NOT NULL,
        tokenable_id integer NOT NULL,
        name text NOT NULL,
        token varchar NOT NULL UNIQUE,
        abilities text NULL,
        last_used_at datetime NULL,
        expires_at datetime NULL,
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE password_reset_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email varchar NOT NULL,
        code varchar NOT NULL,
        expires_at datetime NOT NULL,
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE demandes_pharmacie (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id integer NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
        pharmacie_id integer NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
        ordonnance_id integer NOT NULL REFERENCES ordonnances(id) ON DELETE CASCADE,
        statut varchar NOT NULL DEFAULT 'EN_ATTENTE',
        motif_refus text NULL,
        created_at datetime NULL,
        updated_at datetime NULL,
        montant_total decimal NULL,
        titulaire_ccp varchar NULL,
        compte_ccp varchar NULL,
        instructions_paiement text NULL,
        date_paiement_confirmee datetime NULL
    )",
    "CREATE TABLE traitements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        medicament varchar NOT NULL,
        dosage varchar NULL,
        heure varchar NOT NULL,
        frequence varchar NULL,
        duree varchar NULL,
        note text NULL,
        created_at datetime NULL,
        updated_at datetime NULL,
        pris integer NOT NULL DEFAULT 0,
        date_prise date NULL
    )",
    "CREATE TABLE analyses_medicales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id integer NOT NULL,
        medecin_id integer NOT NULL,
        nom_fichier varchar NOT NULL,
        chemin_fichier varchar NOT NULL,
        type_fichier varchar NOT NULL,
        date_envoi datetime NULL DEFAULT CURRENT_TIMESTAMP,
        statut varchar NULL DEFAULT 'ENVOYEE'
    )",
    "CREATE TABLE bons_delivrance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ordonnance_id integer NOT NULL REFERENCES ordonnances(id) ON DELETE CASCADE,
        pharmacie_id integer NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
        patient_id integer NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
        total_general decimal NOT NULL DEFAULT 0,
        date_delivrance datetime NOT NULL,
        created_at datetime NULL,
        updated_at datetime NULL,
        UNIQUE (ordonnance_id, pharmacie_id)
    )",
    "CREATE TABLE lignes_bon_delivrance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bon_delivrance_id integer NOT NULL REFERENCES bons_delivrance(id) ON DELETE CASCADE,
        medicament_id integer NOT NULL REFERENCES medicaments(id) ON DELETE RESTRICT,
        quantite_delivree integer NOT NULL,
        prix_unitaire decimal NOT NULL,
        total_ligne decimal NOT NULL,
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE medecin_patient (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        medecin_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        patient_id integer NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
        created_at datetime NULL,
        updated_at datetime NULL,
        UNIQUE (medecin_id, patient_id)
    )",
    "CREATE TABLE rendez_vous (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id integer NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
        medecin_id integer NOT NULL REFERENCES medecins(user_id) ON DELETE CASCADE,
        motif text NOT NULL,
        date_rdv date NULL,
        heure_rdv varchar NULL,
        proposed_at datetime NULL,
        statut varchar NOT NULL DEFAULT 'EN_ATTENTE',
        created_at datetime NULL,
        updated_at datetime NULL
    )",
    "CREATE TABLE migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        migration varchar NOT NULL,
        batch integer NOT NULL
    )",
];

foreach ($tables as $sql) {
    $pdo->exec($sql);
}

echo "SQLite schema created: {$dbPath}\n";
