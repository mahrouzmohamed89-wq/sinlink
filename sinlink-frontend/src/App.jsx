import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom"

import Home from "./pages/Home"
import RegisterChoice from "./pages/RegisterChoice"
import RegisterPatient from "./pages/RegisterPatient"
import RegisterMedecin from "./pages/RegisterMedecin"
import RegisterPharmacien from "./pages/RegisterPharmacien"
import AdminDashboard from "./pages/admin/AdminDashboard"
import Login from "./pages/auth/Login"
import PatientDashboard from "./pages/Patient/PatientDashboard"
import MedecinDashboard from "./pages/medecin/MedecinDashboard"
import OrdonnancePage from "./pages/OrdonnancePage"
import PharmacienDashboard from "./pages/Pharmacien/Pharmaciendashboard"
import About from "./pages/About"
import PageTransition from "./components/PageTransition"
import AIAssistant from "./components/AIAssistant"

function App() {
  return (
    <BrowserRouter>
      <PageTransition>
      <Routes>

        {/* HOME */}
        <Route
          path="/"
          element={<Home />}
        />

        {/* À PROPOS */}
        <Route
          path="/about"
          element={<About />}
        />

        {/* CHOICE */}
        <Route
          path="/register"
          element={<RegisterChoice />}
        />

        {/* PATIENT */}
        <Route
          path="/register/patient"
          element={<RegisterPatient />}
        />

        {/* MEDECIN */}
        <Route
          path="/register/medecin"
          element={<RegisterMedecin />}
        />

        {/* PHARMACIEN */}
        <Route
          path="/register/pharmacie"
          element={<RegisterPharmacien />}
        />

        {/* ADMIN */}
        <Route
          path="/admin"
          element={<AdminDashboard />}
        />

        {/* LOGIN */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* PATIENT DASHBOARD */}
        <Route
          path="/patient"
          element={<PatientDashboard />}
        />

        {/* MEDECIN DASHBOARD */}
        <Route
          path="/medecin"
          element={<MedecinDashboard />}
        />
        <Route
          path="/ordonnance/:id"
          element={<OrdonnancePage />}
        />

        {/* PHARMACIEN DASHBOARD */}
        <Route
          path="/pharmacien"
          element={<PharmacienDashboard />}
        />

      </Routes>
      </PageTransition>
      <AIAssistant />
    </BrowserRouter>
  )
}

export default App
