import React from "react";
import "./OrdonnanceDocument.css";

/**
 * Props :
 * medecin   : { name, specialite, adresse, telephone, email, signature, cachet }  (signature/cachet = URL complète)
 * patient   : { nom, prenom, age }
 * ordonnance: { code, date, lignes: [{ nom, dosage, forme, posologie, duree, nombre_boites }] }
 */
function OrdonnanceDocument({ medecin = {}, patient = {}, ordonnance = {} }) {
  const lignes = ordonnance.lignes || [];

  // Durée globale affichée seulement si toutes les lignes ont la même durée
  const durees = [...new Set(lignes.map((l) => (l.duree || "").trim()).filter(Boolean))];
  const dureeGlobale = durees.length === 1 ? durees[0] : null;

  const dateStr = ordonnance.date
    ? new Date(ordonnance.date).toLocaleDateString("fr-FR")
    : "";

  return (
    <div className="ordonnance-sheet">
      {/* ===== EN-TÊTE MÉDECIN ===== */}
      <div className="ordo-header">
        <p>
          <strong>Dr {medecin.name}</strong>
          {medecin.specialite && <> — {medecin.specialite}</>}
        </p>
        {medecin.adresse && (
          <p>
            <strong>Adresse :</strong> {medecin.adresse}
          </p>
        )}
        {medecin.telephone && (
          <p>
            <strong>Mobile :</strong> {medecin.telephone}
          </p>
        )}
        {medecin.email && (
          <p>
            <strong>E-mail :</strong> {medecin.email}
          </p>
        )}
      </div>

      {/* ===== TITRE ===== */}
      <div className="ordo-title">
        <h1>Ordonnance</h1>
        {ordonnance.code && <small>N°{ordonnance.code}</small>}
      </div>

      {/* ===== INFOS PATIENT ===== */}
      <div className="ordo-patient">
        <span>
          <strong>Nom :</strong> <em>{patient.nom || "—"}</em>
        </span>
        <span>
          <strong>Prénom :</strong> <em>{patient.prenom || "—"}</em>
        </span>
        <span>
          <strong>Age :</strong> <em>{patient.age != null ? `${patient.age} ans` : "—"}</em>
        </span>
      </div>

      {dureeGlobale && (
        <p className="ordo-duree">
          <strong>Durée du traitement :</strong> <em>{dureeGlobale}</em>
        </p>
      )}

      {/* ===== MÉDICAMENTS ===== */}
      <ul className="ordo-meds">
        {lignes.map((l, i) => (
          <li key={i}>
            <div className="ordo-med-name">
              {[l.nom, l.dosage, l.forme].filter(Boolean).join(", ").toUpperCase()}
            </div>
            <div className="ordo-med-detail">
              {l.posologie ? `${l.posologie}. ` : ""}
              La quantité est de : ( {l.nombre_boites || 1} ) Boite(s).
              {!dureeGlobale && l.duree ? ` Pendant : ( ${l.duree} )` : ""}
            </div>
          </li>
        ))}
      </ul>

      {/* ===== SIGNATURE + CACHET ===== */}
      <div className="ordo-footer">
        <strong>Dr {medecin.name}</strong>
        {dateStr && <div>{dateStr}</div>}
        <small>Cachet et signature</small>
        <div className="ordo-stamps">
          {medecin.cachet && <img src={medecin.cachet} alt="Cachet" />}
          {medecin.signature && <img src={medecin.signature} alt="Signature" />}
        </div>
      </div>

      <div className="ordo-copyright">SinLink — Plateforme de santé</div>
    </div>
  );
}

export default OrdonnanceDocument;