
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

import API_URL from "../config/api";

function OrdonnancePage() {
  const { id } = useParams();

  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const verifierOrdonnance = async () => {
      try {
        const res = await axios.get(
          `${API_URL}/ordonnances/verifier/${id}`
        );

        setVerification(res.data);
      } catch (err) {
         console.log("API URL:", API_URL);
  console.log("TOKEN:", id);
  console.log("STATUS:", err.response?.status);
  console.log("DATA:", err.response?.data);
  console.log("ERROR:", err.message);

        setError(
          err.response?.data?.message ||
          "Impossible de vérifier cette ordonnance."
        );
      } finally {
        setLoading(false);
      }
    };

    verifierOrdonnance();
  }, [id]);

  if (loading) {
    return <div style={{ padding: "30px" }}>Vérification en cours...</div>;
  }

  if (error) {
    return <div style={{ padding: "30px" }}>{error}</div>;
  }

  if (!verification) {
    return <div style={{ padding: "30px" }}>Ordonnance introuvable.</div>;
  }

  const ordonnance = verification.ordonnance;
  const medecin = ordonnance?.medecin;

  return (
    <div style={{ padding: "30px", maxWidth: "700px", margin: "auto" }}>
      <h1>Vérification d'ordonnance médicale</h1>

      <hr />

      <h2>
        {verification.valide
          ? "Ordonnance vérifiée"
          : "Ordonnance non valide"}
      </h2>

      <p>{verification.message}</p>

      <hr />

      <p>
        <strong>Code :</strong>{" "}
        {ordonnance?.code_ordonnance || "—"}
      </p>

      <p>
        <strong>Date :</strong>{" "}
        {ordonnance?.date_prescription
          ? ordonnance.date_prescription.slice(0, 10)
          : "—"}
      </p>

      <p>
        <strong>Date d'expiration :</strong>{" "}
        {ordonnance?.date_expiration || "Non définie"}
      </p>

      <p>
        <strong>Statut :</strong>{" "}
        {ordonnance?.statut || "—"}
      </p>

      <hr />

      <h2>Médecin</h2>

      <p>
        Dr. {medecin?.prenom || ""} {medecin?.nom || ""}
      </p>

      <p>
        <strong>Spécialité :</strong>{" "}
        {medecin?.specialite || "—"}
      </p>
    </div>
  );
}

export default OrdonnancePage;
