import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import {
  LayoutDashboard,
  Users,
  FileText,
  History,
  MessageSquare,
  Bell,
  UserCircle,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Lock,
  Eye,
  Check,
  XCircle,
  Volume2,
  VolumeX,
  Globe,
  AlertCircle,
  Camera,
  Sun,
  Moon,
  Phone,
  Search,
  Send,
  Clock,
  ShieldCheck,
  Plus,
  Trash2,
  Sparkles,
  QrCode,
  Printer,
  Pencil,
  MoreVertical,
  FlaskConical,
  ExternalLink,
  FileImage,
  CalendarDays,
  CalendarCheck,
  MapPin,
} from "lucide-react";

import "./MedecinDashboard.css";
import OrdonnanceDocument from "./OrdonnanceDocument";

import API_URL from "../../config/api";

console.log("API URL:", API_URL);
const STORAGE_URL = "https://sinlink-incub.univ-tiaret.dz/storage";
/* NOTE: les routes ci-dessous (medecin/patients, medecin/ordonnances,
   medecin/ordonnances/valider-ai, medecin/messages/...) sont des routes
   plausibles côté Laravel, à adapter à tes vraies routes.

   IMPORTANT (recherche patients) :
   - GET /patients/recherche?search=...  -> recherche GLOBALE dans TOUTE
     la base de patients de la plateforme (pas seulement ceux du médecin).
   - GET /medecin/mes-patients            -> uniquement les patients qui
     ont déjà reçu au moins une ordonnance ENVOYÉE de ce médecin. C'est
     cette liste qui alimente la statistique "Patients suivis". Un
     patient rejoint cette liste seulement APRÈS l'envoi réussi d'une
     ordonnance (voir sendOrdonnanceToPatient). */

const STATUT_TO_UI = {
  EN_ATTENTE: "pending",
  ACCEPTEE: "approved",
  ACCEPTE: "approved",
  REFUSEE: "rejected",
  REFUSE: "rejected",
};

const RDV_STATUS_TO_UI = {
  EN_ATTENTE: "pending",
  PROPOSE: "proposed",
  CONFIRME: "approved",
  REFUSE: "rejected",
  REFUSEE: "rejected",
};

const buildDocumentUrl = (path) => {
  if (!path) return null;

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

 
const cleanPath = path.replace(/^\/+/, "").replace(/^storage\//, "");

return `${STORAGE_URL}/${cleanPath}`;

};

const emptyMedicament = () => ({
  id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  medicament_id: "",
  nom: "",
  dosage: "",
  forme: "",
  posologie: "",
  duree: "",
  nombre_boites: 1,
});

/* ================= CALCUL DE L'ÂGE ================= */
const calcAge = (dateNaissance) => {
  if (!dateNaissance) return null;
  const d = new Date(dateNaissance);
  if (isNaN(d)) return null;
  const today = new Date();
  let age = today.getFullYear() - d.getFullYear();
  const m = today.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
  return age;
};

function ClinicMapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      });
    },
  });

  return null;
}

function ClinicMapSearch({ onLocationSelect }) {
  const map = useMap();
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);

  const searchLocation = async () => {
    if (!searchText.trim()) {
      alert("Veuillez saisir une ville ou une adresse.");
      return;
    }

    try {
      setSearching(true);

      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=dz&q=${encodeURIComponent(
        searchText
      )}`;

      const response = await fetch(url);
      const results = await response.json();

      if (!results.length) {
        alert("Aucun emplacement trouvé.");
        return;
      }

      const latitude = Number(results[0].lat);
      const longitude = Number(results[0].lon);

      map.flyTo([latitude, longitude], 16);

      onLocationSelect({
        latitude,
        longitude,
      });
    } catch (error) {
      console.error("Erreur recherche:", error);
      alert("Erreur lors de la recherche. Réessayez.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        top: "12px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 1000,
        display: "flex",
        gap: "8px",
        width: "90%",
        maxWidth: "500px",
        background: "white",
        padding: "8px",
        borderRadius: "10px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <input
        type="text"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") searchLocation();
        }}
        placeholder="Rechercher une ville ou une adresse..."
        style={{
          flex: 1,
          minWidth: 0,
          border: "none",
          outline: "none",
          padding: "8px",
        }}
      />

      <button
        type="button"
        onClick={searchLocation}
        disabled={searching}
        style={{
          border: "none",
          borderRadius: "8px",
          padding: "8px 14px",
          background: "#075b55",
          color: "white",
          cursor: "pointer",
        }}
      >
        {searching ? "..." : "Rechercher"}
      </button>
    </div>
  );
}

function MedecinDashboard() {
  /* ================= GENERAL ================= */
  const [showChatOptions, setShowChatOptions] = useState(false);
  const [showPatientProfile, setShowPatientProfile] = useState(false);
  const [language, setLanguage] = useState("fr");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState("dashboard");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(false);

  /* ================= MODALS ================= */
  const [showProfile, setShowProfile] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showClinicMap, setShowClinicMap] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [viewImage, setViewImage] = useState(null); // { title, src }
  const [signatureFile, setSignatureFile] = useState(null);
  const [cachetFile, setCachetFile] = useState(null);
  const [signaturePreview, setSignaturePreview] = useState(null);
  const [clinicPosition, setClinicPosition] = useState(null);
  const [savingClinicLocation, setSavingClinicLocation] = useState(false);
  const [cachetPreview, setCachetPreview] = useState(null);
  const [showOrdonnanceModal, setShowOrdonnanceModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(null);
  const [showOrdonnanceViewModal, setShowOrdonnanceViewModal] = useState(null); // ordonnance object
  const [showRequestModal, setShowRequestModal] = useState(null); // demande object
  const [activeChat, setActiveChat] = useState(null); // { id, requestId, name }
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showPatientInfoModal, setShowPatientInfoModal] = useState(null); // patient object

  /* ================= ORDONNANCE MODAL STEP ================= */
  const [ordonnanceStep, setOrdonnanceStep] = useState("form"); // 'form' | 'sent'
  const [savedOrdonnance, setSavedOrdonnance] = useState(null);
  const [sendingOrdonnance, setSendingOrdonnance] = useState(false);
  const [sendOrdonnanceMessage, setSendOrdonnanceMessage] = useState("");

  /* ================= NOTIFICATIONS ================= */
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  /* ================= PROFILE ================= */
  const [medecinProfile, setMedecinProfile] = useState({
    id: null,
    nom: "",
    prenom: "",
    name: "",
    email: "",
    telephone: "",
    adresse: "",
    specialite: "",
    numero_ordre: "",
    photo: null,
  });
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({
    id: null,
    nom: "",
    prenom: "",
    name: "",
    email: "",
    telephone: "",
    adresse: "",
    specialite: "",
    photo: null,
    photoFile: null,

    signature: null,
    signatureFile: null,

    cachet: null,
    cachetFile: null,
  });
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  /* ================= PASSWORD ================= */
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  /* ================= DATA ================= */
  // `patients` = résultats de la RECHERCHE GLOBALE (toute la base de données),
  // utilisés uniquement dans l'onglet "Mes patients" pour trouver un patient
  // et lui créer une ordonnance.
  const [patients, setPatients] = useState([]);
  const [patientSearch, setPatientSearch] = useState("");
  const [hasSearchedPatients, setHasSearchedPatients] = useState(false);
  const [searchingPatients, setSearchingPatients] = useState(false);

  // `mesPatients` = patients qui ont déjà reçu au moins une ordonnance
  // ENVOYÉE de ce médecin. C'est cette liste qui sert de source de vérité
  // pour la statistique "Patients suivis" du tableau de bord.
  const [mesPatients, setMesPatients] = useState([]);

  const [ordonnances, setOrdonnances] = useState([]);
  const [ordonnanceSearch, setOrdonnanceSearch] = useState("");
  /* ================= ANALYSES ================= */
  const [analyses, setAnalyses] = useState([]);
  const [analysesLoading, setAnalysesLoading] = useState(false);
  const [showAnalysesModal, setShowAnalysesModal] = useState(null); // { nom, liste }
  const [selectedPatientOrdonnances, setSelectedPatientOrdonnances] =
    useState(null);
  /* ================= ORDONNANCE FORM ================= */
  const [ordonnanceDraft, setOrdonnanceDraft] = useState({
    id: null,
    patient_id: "",
    medicaments: [emptyMedicament()],
  });
  const [ordonnanceSaving, setOrdonnanceSaving] = useState(false);
  const [ordonnanceError, setOrdonnanceError] = useState("");
  const [aiValidating, setAiValidating] = useState(false);
  const [aiResult, setAiResult] = useState(null); // { valide: bool, resultats: [...] }
  const [availabilityResult, setAvailabilityResult] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [aiGenericSuggestions, setAiGenericSuggestions] = useState({});
  const [loadingGenericSuggestion, setLoadingGenericSuggestion] =
    useState(null);
  const [medicamentSuggestions, setMedicamentSuggestions] = useState([]);
  const [searchingMedicaments, setSearchingMedicaments] = useState(false);
  const [activeMedicamentId, setActiveMedicamentId] = useState(null);
  /* ================= MESSAGERIE ================= */
  const [messageRequests, setMessageRequests] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef(null);

  /* ================= RENDEZ-VOUS ================= */
  const [rendezVous, setRendezVous] = useState([]);
  const [rdvLoading, setRdvLoading] = useState(false);
  const [rdvDrafts, setRdvDrafts] = useState({}); // { [rdvId]: { date, heure } }
  const [rdvBusyId, setRdvBusyId] = useState(null);

  /* =========================================================
     TRANSLATIONS
  ========================================================= */

  const translations = {
    fr: {
      medecinSpace: "ESPACE MÉDECIN",
      menuSection: "MON ESPACE",
      dashboard: "Tableau de bord",
      patients: "Rechercher un patient",
      mesPatientsMenu: "Mes patients",
      mesPatientsDesc:
        "Retrouvez ici directement tous vos patients suivis, sans recherche.",
      noMesPatients: "Vous n'avez pas encore de patients suivis.",
      ordonnances: "Ordonnances",

      messagerie: "Messagerie",
      notifications: "Notifications",
      profile: "Mon profil",
      settings: "Paramètres",
      logout: "Déconnexion",
      changePassword: "Modifier le mot de passe",

      welcome: "Bienvenue dans votre espace médecin",
      overview: "Gérez vos patients, vos ordonnances et vos échanges",

      totalPatients: "Patients suivis",
      totalOrdonnances: "Ordonnances émises",
      totalPending: "Demandes en attente",
      totalConversations: "Conversations actives",

      quickActions: "Actions rapides",
      newOrdonnance: "Nouvelle ordonnance",
      viewPatients: "Voir mes patients",

      openMessenger: "Ouvrir la messagerie",

      searchPatientPlaceholder: "Nom, prénom ou numéro de téléphone...",
      search: "Rechercher",
      noPatients: "Aucun patient trouvé pour cette recherche.",
      searchPatientsHint:
        "Recherchez un patient parmi tous les patients de la plateforme, par nom, prénom ou numéro de téléphone.",
      searching: "Recherche en cours...",
      resultsFound: "résultat(s) trouvé(s)",
      patientName: "Patient",
      lastOrdonnance: "Dernière ordonnance",
      phone: "Téléphone",
      email: "Email",
      viewOrdonnances: "Voir les ordonnances",
      patientInfoTitle: "Fiche patient",
      createOrdonnanceFor: "Créer une ordonnance",

      searchOrdonnancePlaceholder: "Rechercher une ordonnance...",
      date: "Date",
      status: "Statut",
      actions: "Actions",
      noOrdonnances: "Aucune ordonnance pour le moment.",
      edit: "Modifier",
      view: "Voir",
      delete: "Supprimer",
      qrCode: "QR code",
      confirmDelete: "Voulez-vous vraiment supprimer cette ordonnance ?",

      newOrdonnanceTitle: "Nouvelle ordonnance",
      editOrdonnanceTitle: "Modifier l'ordonnance",
      choosePatient: "Choisir un patient",
      medicament: "Médicament",
      medicamentName: "Nom du médicament",
      dosage: "Dosage",
      posologie: "Posologie",
      duree: "Durée",
      addMedicament: "Ajouter un médicament",
      removeMedicament: "Retirer",
      verifyWithAI: "Vérifier avec l'IA",
      verifying: "Vérification en cours...",
      saveOrdonnance: "Enregistrer l'ordonnance",
      cancel: "Annuler",
      aiValidOk:
        "Vérification IA : aucune anomalie détectée sur les médicaments.",
      aiHasIssues:
        "Vérification IA : certaines lignes nécessitent votre attention.",
      aiSuggestions: "Suggestions",
      applySuggestion: "Utiliser cette suggestion",
      selectPatientFirst: "Veuillez choisir un patient.",
      fillAtLeastOneMed: "Veuillez renseigner au moins un médicament.",

      qrModalTitle: "QR code de l'ordonnance",
      qrModalDesc:
        "Le patient peut scanner ce code pour accéder directement à son ordonnance.",
      print: "Imprimer",
      close: "Fermer",

      ordonnanceSavedTitle: "Ordonnance enregistrée",
      ordonnanceSavedDesc:
        "L'ordonnance a été enregistrée. Vous pouvez maintenant l'envoyer au patient sous forme de QR code.",
      sendToPatient: "Envoyer au patient",
      sending: "Envoi en cours...",
      ordonnanceSentSuccess:
        "L'ordonnance a été envoyée au patient avec succès.",
      finish: "Terminer",

      messengerRequests: "Demandes reçues",
      requestFrom: "Demande de",
      reason: "Motif",
      accept: "Accepter",
      refuse: "Refuser",
      noRequests: "Aucune demande de message pour le moment.",
      openChat: "Ouvrir la discussion",
      requestAccepted: "Acceptée",
      requestRefused: "Refusée",
      requestPending: "En attente",
      chat: "Discussion",
      typeMessage: "Écrire un message...",
      send: "Envoyer",
      confirmAccept: "Voulez-vous accepter cette demande de message ?",
      confirmRefuse: "Voulez-vous refuser cette demande de message ?",

      pending: "En attente",
      approved: "Accepté",
      rejected: "Refusé",

      editProfile: "Modifier le profil",
      fullName: "Nom complet",
      emailAddress: "Adresse email",
      phoneNumber: "Téléphone",
      specialty: "Spécialité",
      save: "Enregistrer",
      profileUpdated: "Profil mis à jour avec succès.",
      profileErrorMsg: "Erreur lors de la mise à jour du profil.",

      currentPassword: "Mot de passe actuel",
      newPassword: "Nouveau mot de passe",
      confirmPassword: "Confirmer le mot de passe",
      change: "Modifier",
      passwordSuccess: "Mot de passe modifié avec succès.",
      passwordMismatch: "Les mots de passe ne correspondent pas.",
      passwordShort: "Le mot de passe doit contenir au moins 8 caractères.",

      language: "Langue",
      soundNotifications: "Son des notifications",
      soundOn: "Activé",
      soundOff: "Désactivé",
      appearance: "Apparence",
      appearanceDesc: "Basculer entre le mode clair et le mode sombre",

      noNotifications: "Aucune notification",
      newRequestNotif: "Nouvelle demande de message d'un patient.",
      ordonnanceCreatedNotif: "Une ordonnance a été enregistrée avec succès.",
      analyses: "Analyses",
      analysesDesc: "Consultez les analyses envoyées par vos patients",
      noAnalyses: "Aucune analyse médicale reçue.",
      viewAnalyses: "Voir les analyses",
      analysesCount: "analyse(s)",
      sendDate: "Date d'envoi",
      openFile: "Ouvrir le fichier",

      rendezvous: "Mes rendez-vous",
      rendezvousDesc: "Gérez les demandes de rendez-vous de vos patients",
      noRdv: "Aucun rendez-vous pour le moment.",
      rdvPendingTitle: "Demande en attente",
      rdvProposedTitle: "Proposition envoyée",
      rdvConfirmedTitle: "Rendez-vous confirmé",
      rdvRefusedTitle: "Demande refusée",
      rdvDoctorActions: "Actions du médecin",
      rdvChooseDate: "Date du rendez-vous",
      rdvChooseTime: "Heure du rendez-vous",
      rdvPropose: "Proposer le rendez-vous",
      rdvRefuse: "Refuser la demande",
      rdvWaitingPatient: "En attente de la confirmation du patient.",
      rdvChooseBoth: "Veuillez choisir la date et l'heure.",
      rdvConfirmRefuse:
        "Voulez-vous vraiment refuser cette demande de rendez-vous ?",
      rdvProposedFor: "Rendez-vous proposé le",
      rdvConfirmedFor: "Rendez-vous confirmé le",
      rdvAt: "à",
      clinicLocation: "Localisation de ma clinique",
      clinicLocationDesc: "Définir l'emplacement de votre clinique sur la carte",
      manage: "Gérer",
    },

    ar: {
      medecinSpace: "مساحة الطبيب",
      menuSection: "مساحتي",
      dashboard: "لوحة التحكم",
      patients: "البحث عن مريض",
      mesPatientsMenu: "مرضاي",
      mesPatientsDesc: "هنا تجد مباشرة جميع مرضاك المتابَعين، بدون بحث.",
      noMesPatients: "ليس لديك بعد مرضى متابَعين.",
      ordonnances: "الوصفات الطبية",

      messagerie: "الرسائل",
      notifications: "الإشعارات",
      profile: "ملفي الشخصي",
      settings: "الإعدادات",
      logout: "تسجيل الخروج",
      changePassword: "تغيير كلمة المرور",

      welcome: "مرحباً بك في مساحة الطبيب",
      overview: "أدر مرضاك ووصفاتك الطبية ومحادثاتك",

      totalPatients: "المرضى المتابَعون",
      totalOrdonnances: "الوصفات الصادرة",
      totalPending: "الطلبات المعلقة",
      totalConversations: "المحادثات النشطة",

      quickActions: "إجراءات سريعة",
      newOrdonnance: "وصفة جديدة",
      viewPatients: "عرض مرضاي",
      viewHistory: "عرض السجل",
      openMessenger: "فتح الرسائل",

      searchPatientPlaceholder: "الاسم، اللقب أو رقم الهاتف...",
      search: "بحث",
      noPatients: "لم يتم العثور على مريض لهذا البحث.",
      searchPatientsHint:
        "ابحث عن مريض ضمن جميع مرضى المنصة، بالاسم أو اللقب أو رقم الهاتف.",
      searching: "جارٍ البحث...",
      resultsFound: "نتيجة (نتائج) موجودة",
      patientName: "المريض",
      lastOrdonnance: "آخر وصفة",
      phone: "الهاتف",
      email: "البريد الإلكتروني",
      viewOrdonnances: "عرض الوصفات",
      patientInfoTitle: "ملف المريض",
      createOrdonnanceFor: "إنشاء وصفة طبية",

      searchOrdonnancePlaceholder: "ابحث عن وصفة...",
      date: "التاريخ",
      status: "الحالة",
      actions: "الإجراءات",
      noOrdonnances: "لا توجد وصفات حالياً.",
      edit: "تعديل",
      view: "عرض",
      delete: "حذف",
      qrCode: "رمز QR",
      confirmDelete: "هل تريد فعلاً حذف هذه الوصفة؟",

      newOrdonnanceTitle: "وصفة جديدة",
      editOrdonnanceTitle: "تعديل الوصفة",
      choosePatient: "اختر مريضاً",
      medicament: "الدواء",
      medicamentName: "اسم الدواء",
      dosage: "الجرعة",
      posologie: "طريقة الاستعمال",
      duree: "المدة",
      addMedicament: "إضافة دواء",
      removeMedicament: "إزالة",
      verifyWithAI: "التحقق بالذكاء الاصطناعي",
      verifying: "جارٍ التحقق...",
      saveOrdonnance: "حفظ الوصفة",
      cancel: "إلغاء",
      aiValidOk: "التحقق بالذكاء الاصطناعي: لا توجد أي مشكلة في الأدوية.",
      aiHasIssues: "التحقق بالذكاء الاصطناعي: بعض الأسطر تحتاج إلى مراجعتك.",
      aiSuggestions: "اقتراحات",
      applySuggestion: "استخدام هذا الاقتراح",
      selectPatientFirst: "الرجاء اختيار مريض.",
      fillAtLeastOneMed: "الرجاء إدخال دواء واحد على الأقل.",

      qrModalTitle: "رمز QR للوصفة",
      qrModalDesc: "يمكن للمريض مسح هذا الرمز للوصول مباشرة إلى وصفته.",
      print: "طباعة",
      close: "إغلاق",

      ordonnanceSavedTitle: "تم حفظ الوصفة",
      ordonnanceSavedDesc:
        "تم حفظ الوصفة. يمكنك الآن إرسالها إلى المريض على شكل رمز QR.",
      sendToPatient: "إرسال إلى المريض",
      sending: "جارٍ الإرسال...",
      ordonnanceSentSuccess: "تم إرسال الوصفة إلى المريض بنجاح.",
      finish: "إنهاء",

      messengerRequests: "الطلبات المستلمة",
      requestFrom: "طلب من",
      reason: "السبب",
      accept: "قبول",
      refuse: "رفض",
      noRequests: "لا توجد طلبات رسائل حالياً.",
      openChat: "فتح المحادثة",
      requestAccepted: "مقبولة",
      requestRefused: "مرفوضة",
      requestPending: "قيد الانتظار",
      chat: "المحادثة",
      typeMessage: "اكتب رسالة...",
      send: "إرسال",
      confirmAccept: "هل تريد قبول طلب الرسالة هذا؟",
      confirmRefuse: "هل تريد رفض طلب الرسالة هذا؟",

      pending: "قيد الانتظار",
      approved: "مقبول",
      rejected: "مرفوض",

      editProfile: "تعديل الملف الشخصي",
      fullName: "الاسم الكامل",
      emailAddress: "البريد الإلكتروني",
      phoneNumber: "الهاتف",
      specialty: "التخصص",
      save: "حفظ",
      profileUpdated: "تم تحديث الملف الشخصي بنجاح.",
      profileErrorMsg: "حدث خطأ أثناء تحديث الملف الشخصي.",

      currentPassword: "كلمة المرور الحالية",
      newPassword: "كلمة المرور الجديدة",
      confirmPassword: "تأكيد كلمة المرور",
      change: "تغيير",
      passwordSuccess: "تم تغيير كلمة المرور بنجاح.",
      passwordMismatch: "كلمتا المرور غير متطابقتين.",
      passwordShort: "يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل.",

      language: "اللغة",
      soundNotifications: "صوت الإشعارات",
      soundOn: "مفعل",
      soundOff: "متوقف",
      appearance: "المظهر",
      appearanceDesc: "التبديل بين الوضع الفاتح والوضع الداكن",

      noNotifications: "لا توجد إشعارات",
      newRequestNotif: "طلب رسالة جديد من مريض.",
      ordonnanceCreatedNotif: "تم حفظ وصفة طبية بنجاح.",
      analyses: "التحاليل",
      analysesDesc: "اطّلع على التحاليل التي أرسلها مرضاك",
      noAnalyses: "لم يتم استلام أي تحليل طبي.",
      viewAnalyses: "عرض التحاليل",
      analysesCount: "تحليل (تحاليل)",
      sendDate: "تاريخ الإرسال",
      openFile: "فتح الملف",

      rendezvous: "مواعيدي",
      rendezvousDesc: "أدر طلبات المواعيد الخاصة بمرضاك",
      noRdv: "لا توجد مواعيد حالياً.",
      rdvPendingTitle: "طلب قيد الانتظار",
      rdvProposedTitle: "تم إرسال الاقتراح",
      rdvConfirmedTitle: "موعد مؤكد",
      rdvRefusedTitle: "طلب مرفوض",
      rdvDoctorActions: "إجراءات الطبيب",
      rdvChooseDate: "تاريخ الموعد",
      rdvChooseTime: "ساعة الموعد",
      rdvPropose: "اقتراح الموعد",
      rdvRefuse: "رفض الطلب",
      rdvWaitingPatient: "في انتظار تأكيد المريض.",
      rdvChooseBoth: "الرجاء اختيار التاريخ والساعة.",
      rdvConfirmRefuse: "هل تريد فعلاً رفض طلب الموعد هذا؟",
      rdvProposedFor: "الموعد المقترح بتاريخ",
      rdvConfirmedFor: "الموعد مؤكد بتاريخ",
      rdvAt: "على الساعة",

      clinicLocation: "موقع عيادتي",
      clinicLocationDesc: "تحديد موقع العيادة على الخريطة",
      manage: "إدارة",
    },
  };

  const t = translations[language];

  /* =========================================================
     LANGUAGE DIRECTION
  ========================================================= */

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  /* =========================================================
     FETCH: PROFILE
  ========================================================= */

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API_URL}/medecin/profile`, {
        withCredentials: true,
        headers: {
          Accept: "application/json",
        },
      });

      console.log("PROFILE RESPONSE =", res.data);
      console.log("SIGNATURE AU CHARGEMENT:", res.data.medecin?.signature_path);
      console.log("CACHET AU CHARGEMENT:", res.data.medecin?.cachet_path);
      console.log("MEDECIN USER =", res.data.medecin?.user);

      const m = res.data.medecin;
      const u = m.user || {};

      const nom = u.nom || "";
      const prenom = u.prenom || "";

      const name = `${prenom} ${nom}`.trim() || u.name || "Médecin";

      const photo = u.photo ? buildDocumentUrl(u.photo) : null;

      const profile = {
        id: u.id || m.user_id || null,
        nom,
        prenom,
        name,
        email: u.email || "",
        telephone: u.telephone || "",
        adresse: u.adresse || m.adresse || "",
        specialite: m.specialite || "",
        numero_ordre: m.numero_ordre || "",
        photo,

        // Signature et cachet
        signature_path: m.signature_path || null,
        cachet_path: m.cachet_path || null,
      };

      setMedecinProfile(profile);

      setProfileDraft({
        ...profile,
        photoFile: null,
        signatureFile: null,
        cachetFile: null,
      });
    } catch (error) {
      console.error(
        "Erreur chargement profil médecin:",
        error.response?.data || error
      );

      const fallback = {
        id: null,
        nom: "Médecin",
        prenom: "",
        name: "Médecin",
        email: "",
        telephone: "",
        adresse: "",
        specialite: "",
        numero_ordre: "",
        photo: null,
        signature_path: null,
        cachet_path: null,
      };

      setProfileDraft({
        ...fallback,
        photoFile: null,
        signatureFile: null,
        cachetFile: null,
      });
    }
  };

  const fetchPatients = async () => {
    try {
      const res = await axios.get(`${API_URL}/patients`, {
        withCredentials: true,
        headers: {
          Accept: "application/json",
        },
      });
      console.log("PATIENTS RESPONSE =", res.data);

      const patientsData = (res.data || []).map((patient) => ({
        ...patient,
        nom: patient.user?.nom || "",
        prenom: patient.user?.prenom || "",
        telephone: patient.user?.telephone || "",
        email: patient.user?.email || "",
        photo: patient.user?.photo || null,
      }));
      console.log("PATIENTS FORMAT FINAL =", patientsData);
      setPatients(patientsData);
    } catch (error) {
      console.error(
        "Erreur récupération patients:",
        error.response?.data || error
      );

      setPatients([]);
    }
  };
  /* =========================================================
     FETCH: MES PATIENTS
     -> uniquement les patients ayant déjà reçu au moins une
     ordonnance envoyée par ce médecin. Sert pour la statistique
     "Patients suivis" du tableau de bord.
  ========================================================= */

  const fetchMesPatients = async () => {
    try {
      const res = await axios.get(`${API_URL}/medecin/mes-patients`, {
        withCredentials: true,
        headers: {
          Accept: "application/json",
        },
      });

      const data = res.data.patients || [];

      const patients = data.map((relation) => {
        const patient = relation.patient;
        const user = patient?.user;

        return {
          id: patient?.id,
          user_id: patient?.user_id,

          nom: user?.nom || "",
          prenom: user?.prenom || "",
          telephone: user?.telephone || "",
          email: user?.email || "",
          photo: user?.photo || null,
          adresse: user?.adresse || "",

          date_naissance: patient?.date_naissance || user?.date_naissance || "",
          groupe_sanguin: patient?.groupe_sanguin || "",
          allergies: patient?.allergies || "",
          maladies_chroniques: patient?.maladies_chroniques || "",

          relation_id: relation.id,
        };
      });

      console.log("MES PATIENTS :", patients);

      setMesPatients(patients);
    } catch (error) {
      console.error(
        "Erreur chargement de mes patients:",
        error.response?.data || error
      );

      setMesPatients([]);
    }
  };

  /* =========================================================
     FETCH: ORDONNANCES
  ========================================================= */

  const fetchOrdonnances = async () => {
    try {
      const res = await axios.get(`${API_URL}/medecin/ordonnances`, {
        withCredentials: true,
        headers: {
          Accept: "application/json",
        },
      });

      console.log("ORDONNANCE DETAIL =", JSON.stringify(res.data[0], null, 2));
      setOrdonnances(res.data.ordonnances || res.data || []);
    } catch (error) {
      console.error("Erreur chargement ordonnances:", error);
      setOrdonnances([]);
    }
  };

  const filteredOrdonnances = ordonnances.filter((ordo) => {
    if (selectedPatientOrdonnances !== null) {
      return Number(ordo.patient_id) === Number(selectedPatientOrdonnances);
    }

    const search = ordonnanceSearch.trim().toLowerCase();

    if (!search) return true;

    const prenom = ordo.patient?.user?.prenom || ordo.patient?.prenom || "";

    const nom = ordo.patient?.user?.nom || ordo.patient?.nom || "";

    const nomComplet = `${prenom} ${nom}`.toLowerCase();

    return (
      nomComplet.includes(search) ||
      String(ordo.code_ordonnance || "")
        .toLowerCase()
        .includes(search)
    );
  });

  /* =========================================================
     FETCH: ANALYSES
  ========================================================= */

  const fetchAnalyses = async () => {
    try {
      setAnalysesLoading(true);

      const res = await axios.get(`${API_URL}/medecin/analyses`, {
        withCredentials: true,
        headers: {
          Accept: "application/json",
        },
      });

      const list = Array.isArray(res.data)
        ? res.data
        : res.data.analyses || res.data.data || [];

      const sorted = [...list].sort((a, b) => {
        const da = new Date(a.date_envoi || a.created_at || 0);
        const db = new Date(b.date_envoi || b.created_at || 0);
        return db - da;
      });

      setAnalyses(sorted);
    } catch (error) {
      console.error(
        "Erreur chargement analyses:",
        error.response?.data || error
      );
      setAnalyses([]);
    } finally {
      setAnalysesLoading(false);
    }
  };

  // Regrouper les analyses par patient
  const analysesGroupees = Object.values(
    analyses.reduce((acc, a) => {
      const p = a.patient || {};
      const id = String(p.id ?? a.patient_id ?? "");
      if (!id) return acc;
      if (!acc[id]) acc[id] = [];
      acc[id].push(a);
      return acc;
    }, {})
  );

  const openAnalyseFile = (analyse) => {
    const url = buildDocumentUrl(analyse.chemin_fichier);
    if (!url) {
      window.alert("Fichier introuvable.");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  /* =========================================================
     FETCH: MESSAGE REQUESTS (RECUES DES PATIENTS)
  ========================================================= */

  const fetchMessageRequests = async () => {
    try {
      const res = await axios.get(`${API_URL}/medecin/messages/demandes`, {
        withCredentials: true,
        headers: {
          Accept: "application/json",
        },
      });
      setMessageRequests(res.data.demandes || res.data || []);
    } catch (error) {
      console.error("Erreur chargement demandes de message:", error);
      setMessageRequests([]);
    }
  };

  const respondToRequest = async (demande, statut) => {
    const confirmation = window.confirm(
      statut === "ACCEPTEE" ? t.confirmAccept : t.confirmRefuse
    );
    if (!confirmation) return;

    try {
      await axios.put(
        `${API_URL}/medecin/messages/demandes/${demande.id}`,
        { statut },
        {
          withCredentials: true,
          headers: {
            Accept: "application/json",
          },
        }
      );

      setMessageRequests((prev) =>
        prev.map((r) => (r.id === demande.id ? { ...r, statut } : r))
      );
      setShowRequestModal(null);
    } catch (error) {
      console.error(
        "Erreur réponse à la demande:",
        error.response?.data || error
      );
      window.alert(
        error.response?.data?.message ||
          "Une erreur est survenue lors de la réponse."
      );
    }
  };

  /* =========================================================
     RENDEZ-VOUS
     Routes attendues (à adapter) :
     GET  /medecin/rendez-vous
     PUT  /medecin/rendez-vous/{id}/proposer   { date_rdv, heure_rdv }
     PUT  /medecin/rendez-vous/{id}/refuser
  ========================================================= */

  const fetchRendezVous = async () => {
    try {
      setRdvLoading(true);
      const res = await axios.get(`${API_URL}/medecin/rendez-vous`, {
        withCredentials: true,
        headers: { Accept: "application/json" },
      });
      const list = Array.isArray(res.data)
        ? res.data
        : res.data.rendez_vous || res.data.data || [];
      setRendezVous(list);
    } catch (error) {
      console.error(
        "Erreur chargement rendez-vous:",
        error.response?.data || error
      );
      setRendezVous([]);
    } finally {
      setRdvLoading(false);
    }
  };

  const updateRdvDraft = (id, field, value) => {
    setRdvDrafts((prev) => ({
      ...prev,
      [id]: { date: "", heure: "", ...(prev[id] || {}), [field]: value },
    }));
  };

  const proposeRdv = async (rdv) => {
    const draft = rdvDrafts[rdv.id];
    if (!draft?.date || !draft?.heure) {
      window.alert(t.rdvChooseBoth);
      return;
    }

    try {
      setRdvBusyId(rdv.id);
      await axios.put(
        `${API_URL}/medecin/rendez-vous/${rdv.id}/proposer`,
        { date_rdv: draft.date, heure_rdv: draft.heure },
        { withCredentials: true, headers: { Accept: "application/json" } }
      );

      setRendezVous((prev) =>
        prev.map((r) =>
          r.id === rdv.id
            ? {
                ...r,
                statut: "PROPOSE",
                date_rdv: draft.date,
                heure_rdv: draft.heure,
              }
            : r
        )
      );
    } catch (error) {
      console.error("Erreur proposition rdv:", error.response?.data || error);
      window.alert(error.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setRdvBusyId(null);
    }
  };

  const refuseRdv = async (rdv) => {
    if (!window.confirm(t.rdvConfirmRefuse)) return;

    try {
      setRdvBusyId(rdv.id);
      await axios.put(
        `${API_URL}/medecin/rendez-vous/${rdv.id}/refuser`,
        {},
        { withCredentials: true, headers: { Accept: "application/json" } }
      );

      setRendezVous((prev) =>
        prev.map((r) => (r.id === rdv.id ? { ...r, statut: "REFUSE" } : r))
      );
    } catch (error) {
      console.error("Erreur refus rdv:", error.response?.data || error);
      window.alert(error.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setRdvBusyId(null);
    }
  };

  const formatRdvDate = (date, heure) => {
    if (!date) return "—";
    const d = new Date(date);
    const dateStr = isNaN(d)
      ? date
      : d.toLocaleDateString(language === "fr" ? "fr-FR" : "ar-DZ");
    return `${dateStr} ${t.rdvAt} ${(heure || "").slice(0, 5)}`;
  };

  // Chargement séparé (sans toucher à ton Promise.all existant)
  useEffect(() => {
    fetchRendezVous();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* =========================================================
     CHAT
  ========================================================= */

  const openChat = async (demande) => {
    console.log("DEMANDE CHAT:", demande);
    console.log("PATIENT CHAT:", demande.demandeur);
    console.log("PHOTO PATIENT:", demande.demandeur?.photo);
    console.log("DEMANDEUR:", demande.demandeur);
    setActiveChat({
      conversationId: demande.conversation_id,

      patient: demande.demandeur,

      name: `${demande.demandeur?.prenom || ""} ${
        demande.demandeur?.nom || ""
      }`.trim(),

      photo: demande.demandeur?.photo || null,
    });

    setChatMessages([]);
    try {
      const res = await axios.get(
        `${API_URL}/messages/${demande.conversation_id}`,
        {
          withCredentials: true,
          headers: {
            Accept: "application/json",
          },
        }
      );

      setChatMessages(res.data.messages || res.data || []);
      try {
        await axios.put(
          `${API_URL}/messages/${demande.conversation_id}/read`,
          {},
          {
            withCredentials: true,
            headers: {
              Accept: "application/json",
            },
          }
        );
      } catch (error) {
        console.error(
          "Erreur marquage messages lus:",
          error.response?.data || error
        );
      }
    } catch (error) {
      console.error("Erreur chargement messages:", error);
      setChatMessages([]);
    }
  };
  const sendChatMessage = async () => {
    if (!chatInput.trim() || !activeChat) return;

    const contenu = chatInput;
    setChatInput("");

    try {
      console.log("MEDECIN USER:", JSON.parse(sessionStorage.getItem("user")));
      console.log("MEDECIN PROFILE:", medecinProfile);

      await axios.post(
        `${API_URL}/messages/${activeChat.conversationId}`,
        { contenu },
        {
          withCredentials: true,
          headers: {
            Accept: "application/json",
          },
        }
      );
    } catch (error) {
      console.error("Erreur envoi message:", error.response?.data || error);
    }
  };

  /* =========================================================
     LOAD DATA
  ========================================================= */

  useEffect(() => {
    fetchProfile();
    setLoading(true);

    Promise.all([
      fetchPatients(),
      fetchOrdonnances(),
      fetchMessageRequests(),
      fetchMesPatients(),
      fetchAnalyses(),
    ]).finally(() => setLoading(false));

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* =========================================================
     NOTIFICATIONS
  ========================================================= */

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await axios.get(`${API_URL}/medecin/notifications`, {
          withCredentials: true,
          headers: {
            Accept: "application/json",
          },
        });
        const data = Array.isArray(response.data)
          ? response.data
          : response.data.notifications || [];

        const formattedNotifications = data.map((notification) => ({
          id: notification.id,
          message: notification.contenu || notification.titre,
          title: notification.titre,
          time: new Date(notification.created_at).toLocaleString(
            language === "fr" ? "fr-FR" : "ar-DZ",
            {
              dateStyle: "short",
              timeStyle: "short",
            }
          ),
          read: notification.lu,
          type: notification.type,
          lien: notification.lien,
        }));

        setNotifications(formattedNotifications);
      } catch (error) {
        console.error(
          "Erreur lors du chargement des notifications médecin:",
          error.response?.data || error
        );
      }
    };

    fetchNotifications();
  }, [language]);

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const markNotificationsAsRead = async () => {
    try {
      await axios.put(
        `${API_URL}/medecin/notifications/read-all`,
        {},
        {
          withCredentials: true,
          headers: {
            Accept: "application/json",
          },
        }
      );

      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (error) {
      console.error(
        "Erreur lors de la lecture des notifications:",
        error.response?.data || error
      );
    }
  };

  const playNotificationSound = () => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const audioContext = new AudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(700, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      oscillator.start();
      oscillator.frequency.exponentialRampToValueAtTime(
        1000,
        audioContext.currentTime + 0.15
      );
      gainNode.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.5
      );
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log("Notification sound unavailable.");
    }
  };

  /* =========================================================
     PHOTO + PROFILE
  ========================================================= */

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Veuillez sélectionner une image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("La taille de l'image ne doit pas dépasser 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProfileDraft((prev) => ({
        ...prev,
        photo: reader.result,
        photoFile: file,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMessage("");
    setProfileError("");
    setProfileLoading(true);

    try {
      const formData = new FormData();

      let nom = "";
      let prenom = "";
      const parts = profileDraft.name.trim().split(/\s+/);
      if (parts.length > 1) {
        prenom = parts.shift();
        nom = parts.join(" ");
      } else {
        nom = profileDraft.name.trim();
        prenom = profileDraft.prenom || "Médecin";
      }

      formData.append("nom", nom);
      formData.append("prenom", prenom || profileDraft.name || "");
      formData.append("email", profileDraft.email);
      formData.append("telephone", profileDraft.telephone || "");
      formData.append("specialite", profileDraft.specialite || "");
      formData.append("_method", "PUT");

      if (profileDraft.photoFile) {
        formData.append("photo", profileDraft.photoFile);
      }
      if (profileDraft.signatureFile) {
        formData.append("signature", profileDraft.signatureFile);
      }

      if (profileDraft.cachetFile) {
        formData.append("cachet", profileDraft.cachetFile);
      }

      const res = await axios.post(`${API_URL}/medecin/profile`, formData, {
        withCredentials: true,
        headers: {
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
        },
      });

      const m = res.data.medecin || res.data.user || res.data;

      const updatedProfile = {
        id: m?.id ?? profileDraft.id,
        nom: m?.nom ?? nom,
        prenom: m?.prenom ?? prenom,
        name:
          `${m?.prenom ?? prenom} ${m?.nom ?? nom}`.trim() || profileDraft.name,
        email: m?.email ?? profileDraft.email,
        telephone: m?.telephone ?? profileDraft.telephone,
        adresse: medecinProfile.adresse,
        specialite: m?.specialite ?? profileDraft.specialite,
        numero_ordre: m?.numero_ordre ?? medecinProfile.numero_ordre,
        photo: m?.photo ? buildDocumentUrl(m.photo) : profileDraft.photo,

        signature_path: m?.signature_path ?? profileDraft.signature_path,
        cachet_path: m?.cachet_path ?? profileDraft.cachet_path,
      };

      setMedecinProfile(updatedProfile);
      setProfileDraft({
        ...updatedProfile,
        photoFile: null,
        signatureFile: null,
        cachetFile: null,
      });
      setProfileMessage(t.profileUpdated);
      setEditingProfile(false);
    } catch (error) {
      console.error(
        "Erreur modification profil médecin:",
        error.response?.data || error
      );
      setProfileError(error.response?.data?.message || t.profileErrorMsg);
    } finally {
      setProfileLoading(false);
    }
  };
  const handleSignatureSave = async () => {
    if (!signatureFile && !cachetFile) {
      alert("Veuillez choisir une signature ou un cachet.");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("_method", "PUT");

      if (signatureFile) {
        formData.append("signature", signatureFile);
      }

      if (cachetFile) {
        formData.append("cachet", cachetFile);
      }
      console.log("SIGNATURE FILE:", signatureFile);
      console.log("CACHET FILE:", cachetFile);
      console.log("FORM DATA SIGNATURE:", formData.get("signature"));
      console.log("FORM DATA CACHET:", formData.get("cachet"));
      const res = await axios.post(`${API_URL}/medecin/profile`, formData, {
        withCredentials: true,
        headers: {
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
        },
      });
      console.log("REPONSE BACKEND:", res.data);
      console.log("SIGNATURE PATH:", res.data.medecin?.signature_path);
      console.log("CACHET PATH:", res.data.medecin?.cachet_path);
      const m = res.data.medecin;

      setMedecinProfile((prev) => ({
        ...prev,
        signature_path: m?.signature_path ?? prev.signature_path,
        cachet_path: m?.cachet_path ?? prev.cachet_path,
      }));
      console.log("PROFILE APRÈS SAUVEGARDE:", {
        signature_path: m?.signature_path,
        cachet_path: m?.cachet_path,
      });
      setSignatureFile(null);
      setCachetFile(null);
      setSignaturePreview(null);
      setCachetPreview(null);

      alert("Signature et cachet enregistrés avec succès.");
    } catch (error) {
      console.error(
        "Erreur sauvegarde signature/cachet:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.message ||
          JSON.stringify(error.response?.data) ||
          error.message
      );
    }
  };
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (passwordData.password.length < 8) {
      setPasswordError(t.passwordShort);
      return;
    }

    if (passwordData.password !== passwordData.password_confirmation) {
      setPasswordError(t.passwordMismatch);
      return;
    }

    try {
      await axios.put(
        `${API_URL}/medecin/password`,
        {
          current_password: passwordData.current_password,
          new_password: passwordData.password,
          new_password_confirmation: passwordData.password_confirmation,
        },
        {
          withCredentials: true,
          headers: {
            Accept: "application/json",
          },
        }
      );
      setPasswordMessage(t.passwordSuccess);

      setPasswordData({
        current_password: "",
        password: "",
        password_confirmation: "",
      });

      setTimeout(() => {
        setShowPassword(false);
        setPasswordMessage("");
      }, 2000);
    } catch (error) {
      console.error("Erreur password:", error.response?.data || error);

      setPasswordError(
        error.response?.data?.message || "Une erreur est survenue."
      );
    }
  };

  /* =========================================================
     ORDONNANCE : FORM HELPERS
  ========================================================= */

  const openNewOrdonnance = (patient = null) => {
    setOrdonnanceDraft({
      id: null,
      patient_id: patient?.id || patient?.user_id || "",
      medicaments: [emptyMedicament()],
    });

    setSelectedPatient(patient);

    // Réinitialiser les vérifications de l'ancienne ordonnance
    setAiResult(null);
    setAvailabilityResult(null);
    setAiGenericSuggestions({});

    setOrdonnanceError("");
    setOrdonnanceStep("form");
    setSavedOrdonnance(null);
    setSendOrdonnanceMessage("");
    setShowPatientInfoModal(null);
    setShowOrdonnanceModal(true);
  };
  const openEditOrdonnance = (ordonnance) => {
    setOrdonnanceDraft({
      id: ordonnance.id,
      patient_id: ordonnance.patient_id || ordonnance.patient?.id || "",
      medicaments:
        Array.isArray(ordonnance.medicaments) &&
        ordonnance.medicaments.length > 0
          ? ordonnance.medicaments.map((med) => ({
              id: med.id || emptyMedicament().id,
              nom: med.nom || "",
              dosage: med.dosage || "",
              posologie: med.posologie || "",
              duree: med.duree || "",
            }))
          : [emptyMedicament()],
    });
    setSelectedPatient(ordonnance.patient || null);
    setAiResult(null);
    setOrdonnanceError("");
    setOrdonnanceStep("form");
    setSavedOrdonnance(null);
    setSendOrdonnanceMessage("");
    setShowOrdonnanceModal(true);
  };
  const searchMedicaments = async (value, medId) => {
    const search = value.trim();

    setActiveMedicamentId(medId);

    if (!search) {
      setMedicamentSuggestions([]);
      return;
    }

    try {
      setSearchingMedicaments(true);

      const res = await axios.get(`${API_URL}/medicaments`, {
        params: { search },
        withCredentials: true,
        headers: {
          Accept: "application/json",
        },
      });
      setMedicamentSuggestions(res.data || []);
    } catch (error) {
      console.error(
        "Erreur recherche médicaments:",
        error.response?.data || error
      );
      setMedicamentSuggestions([]);
    } finally {
      setSearchingMedicaments(false);
    }
  };
  const selectMedicamentSuggestion = (medId, medicament) => {
    console.log("🟢 medId reçu :", medId);
    console.log("🟢 medicament reçu :", medicament);
    setOrdonnanceDraft((prev) => {
      const updatedMedicaments = prev.medicaments.map((med) =>
        med.id === medId
          ? {
              ...med,
              medicament_id: medicament.id,
              nom: medicament.nom || "",
              dosage: medicament.dosage || "",
              forme: medicament.forme || "",
              nombre_boites: med.nombre_boites || 1,
            }
          : med
      );

      console.log("🟣 APRÈS SÉLECTION :", updatedMedicaments);

      return {
        ...prev,
        medicaments: updatedMedicaments,
      };
    });
    setAvailabilityResult(null);
    setMedicamentSuggestions([]);
    setActiveMedicamentId(null);
  };
  const updateMedicamentField = (id, field, value) => {
    setOrdonnanceDraft((prev) => ({
      ...prev,
      medicaments: prev.medicaments.map((med) =>
        med.id === id ? { ...med, [field]: value } : med
      ),
    }));
  };

  const addMedicamentRow = () => {
    setOrdonnanceDraft((prev) => ({
      ...prev,
      medicaments: [...prev.medicaments, emptyMedicament()],
    }));
  };

  const removeMedicamentRow = (id) => {
    setOrdonnanceDraft((prev) => ({
      ...prev,
      medicaments:
        prev.medicaments.length > 1
          ? prev.medicaments.filter((med) => med.id !== id)
          : prev.medicaments,
    }));
  };

  const applySuggestion = (medId, suggestion) => {
    if (!suggestion?.field || !suggestion?.text) return;

    updateMedicamentField(medId, suggestion.field, suggestion.text);
  };
  /* =========================================================
     ORDONNANCE : VALIDATION IA
     Attendu côté backend : POST { medicaments: [{id, nom, dosage}] }
     -> { valide: bool, resultats: [{ id, statut: 'ok'|'douteux'|'invalide',
          remarque: string|null, suggestions: string[] }] }
  ========================================================= */

  const validateOrdonnanceWithAI = async () => {
    const medicamentsAValider = ordonnanceDraft.medicaments.filter((m) =>
      m.nom.trim()
    );

    if (medicamentsAValider.length === 0) {
      setOrdonnanceError(t.fillAtLeastOneMed);
      return;
    }

    setAiValidating(true);
    setOrdonnanceError("");

    try {
      console.log("MEDICAMENTS ENVOYES A L'IA :", medicamentsAValider);

      const res = await axios.post(
        `${API_URL}/medecin/ordonnances/valider-ai`,
        { medicaments: medicamentsAValider },
        {
          withCredentials: true,
          headers: {
            Accept: "application/json",
          },
        }
      );

      setAiResult(res.data);

      console.log("RESULTAT IA :", res.data);

      console.log(
        "DETAIL RESULTAT MEDICAMENT :",
        JSON.stringify(res.data.resultats, null, 2)
      );

      console.log("SUGGESTIONS IA :", res.data.resultats[0]?.suggestions || []);
    } catch (error) {
      console.error("Erreur validation IA:", error.response?.data || error);
      window.alert(
        error.response?.data?.message ||
          "Le service de vérification IA est momentanément indisponible."
      );
    } finally {
      setAiValidating(false);
    }
  };

  const verifyMedicamentsAvailability = async () => {
    const medicaments = ordonnanceDraft.medicaments
      .filter((m) => m.nom.trim())
      .map((m) => ({
        medicament_id: m.medicament_id,
        nom: m.nom,
        dosage: m.dosage,
        forme: m.forme,
        nombre_boites: m.nombre_boites,
      }));

    if (medicaments.length === 0) {
      setOrdonnanceError(t.fillAtLeastOneMed);
      return;
    }

    const medicamentSansId = medicaments.some((m) => !m.medicament_id);

    if (medicamentSansId) {
      setOrdonnanceError(
        "Veuillez sélectionner chaque médicament depuis la liste."
      );
      return;
    }

    setCheckingAvailability(true);
    setOrdonnanceError("");
    setAiGenericSuggestions({});

    try {
      // 1️⃣ Vérification de disponibilité
      const res = await axios.post(
        `${API_URL}/medecin/ordonnances/verifier-disponibilite`,
        {
          medicaments,
        },
        {
          withCredentials: true,
          headers: {
            Accept: "application/json",
          },
        }
      );

      const resultats = res.data.resultats || [];

      // 2️⃣ Afficher immédiatement les résultats de disponibilité
      setAvailabilityResult({
        ...res.data,
        resultats,
      });

      // 3️⃣ Pour les médicaments indisponibles,
      // demander automatiquement une suggestion à l'IA
      const suggestions = {};

      for (const resultat of resultats) {
        if (!resultat.disponible) {
          try {
            const aiRes = await axios.post(
              `${API_URL}/medecin/ordonnances/suggerer-generique-ai`,
              {
                nom: resultat.nom,
                dosage: resultat.dosage,
                forme: resultat.forme,
              },
              {
                withCredentials: true,
                headers: {
                  Accept: "application/json",
                },
              }
            );

            suggestions[resultat.medicament_id] = aiRes.data.suggestion || null;
          } catch (aiError) {
            console.error(
              "Erreur suggestion IA:",
              aiError.response?.data || aiError
            );

            suggestions[resultat.medicament_id] = null;
          }
        }
      }

      // 4️⃣ Stocker toutes les suggestions IA
      setAiGenericSuggestions(suggestions);
    } catch (error) {
      console.error(
        "Erreur vérification disponibilité:",
        error.response?.data || error
      );

      setOrdonnanceError(
        error.response?.data?.message ||
          "Impossible de vérifier la disponibilité des médicaments."
      );
    } finally {
      setCheckingAvailability(false);
    }
  };
  const submitOrdonnance = async (e) => {
    e.preventDefault();
    setOrdonnanceError("");

    if (!ordonnanceDraft.patient_id) {
      setOrdonnanceError(t.selectPatientFirst);
      return;
    }

    const medicaments = ordonnanceDraft.medicaments
      .filter((m) => m.nom.trim())
      .map((m) => ({
        medicament_id: m.medicament_id,
        nom: m.nom,
        dosage: m.dosage,
        forme: m.forme,
        posologie: m.posologie,
        duree: m.duree,
        nombre_boites: m.nombre_boites,
      }));
    console.log("MEDICAMENTS AVANT ENVOI :", JSON.stringify(medicaments, null, 2));
    console.log(
      "FORMES AVANT ENVOI :",
      medicaments.map((m) => ({
        nom: m.nom,
        forme: m.forme,
      }))
    );
    if (medicaments.length === 0) {
      setOrdonnanceError(t.fillAtLeastOneMed);
      return;
    }

    // =========================================================
    // OBLIGER LA VALIDATION IA AVANT L'ENREGISTREMENT
    // =========================================================

    if (!aiResult || aiResult.valide !== true) {
      setOrdonnanceError(
        "Veuillez vérifier l'ordonnance avec l'IA et corriger les problèmes avant de l'enregistrer."
      );
      return;
    }
    if (
      !availabilityResult ||
      !availabilityResult.resultats ||
      availabilityResult.resultats.length === 0
    ) {
      setOrdonnanceError(
        "Veuillez vérifier la disponibilité des médicaments avant de l'enregistrer."
      );
      return;
    }
    setOrdonnanceSaving(true);

    try {
      let savedData;

      if (ordonnanceDraft.id) {
        const res = await axios.put(
          `${API_URL}/medecin/ordonnances/${ordonnanceDraft.id}`,
          {
            patient_id: ordonnanceDraft.patient_id,
            medicaments,
          },
          {
            withCredentials: true,
            headers: { Accept: "application/json" },
          }
        );

        savedData = res.data.ordonnance ||
          res.data || { id: ordonnanceDraft.id };
      } else {
        console.log("🔥 MEDICAMENTS AVANT ENVOI :", medicaments);
        console.log("🔥 MEDICAMENTS JSON :", JSON.stringify(medicaments, null, 2));
        const res = await axios.post(
          `${API_URL}/medecin/ordonnances`,
          {
            patient_id: ordonnanceDraft.patient_id,
            medicaments,
          },
          {
            withCredentials: true,
            headers: { Accept: "application/json" },
          }
        );

        savedData = res.data.ordonnance || res.data;
      }

      setSavedOrdonnance({
        ...savedData,
        medicaments,
      });

      setOrdonnanceStep("sent");
      fetchOrdonnances();
    } catch (error) {
      console.error(
        "Erreur enregistrement ordonnance:",
        error.response?.data || error
      );

      setOrdonnanceError(
        error.response?.data?.message ||
          "Une erreur est survenue lors de l'enregistrement."
      );
    } finally {
      setOrdonnanceSaving(false);
    }
  };
  /* =========================================================
     ORDONNANCE : ENVOI AU PATIENT (QR CODE)
     Attendu côté backend : POST /medecin/ordonnances/{id}/envoyer
     -> notifie le patient et lui donne accès à l'ordonnance via
     l'URL encodée dans le QR code.

     C'est CET envoi qui fait officiellement du patient "mon patient" :
     on rafraîchit donc la liste `mesPatients` juste après le succès.
  ========================================================= */

  const sendOrdonnanceToPatient = async () => {
    if (!savedOrdonnance?.id) return;

    setSendingOrdonnance(true);
    setSendOrdonnanceMessage("");

    try {
      await axios.post(
        `${API_URL}/medecin/ordonnances/${savedOrdonnance.id}/envoyer`,
        {},
        {
          withCredentials: true,
          headers: { Accept: "application/json" },
        }
      );
      setSendOrdonnanceMessage(t.ordonnanceSentSuccess);
      fetchMesPatients(); // le patient devient officiellement "mon patient"
    } catch (error) {
      console.error("Erreur envoi ordonnance:", error.response?.data || error);
      window.alert(
        error.response?.data?.message ||
          "Une erreur est survenue lors de l'envoi."
      );
    } finally {
      setSendingOrdonnance(false);
    }
  };

  const finishOrdonnanceFlow = () => {
    setShowOrdonnanceModal(false);
    setOrdonnanceStep("form");
    setSavedOrdonnance(null);
    setSendOrdonnanceMessage("");
  };

  const deleteOrdonnance = async (ordonnance) => {
    if (!window.confirm(t.confirmDelete)) return;

    try {
      await axios.delete(`${API_URL}/medecin/ordonnances/${ordonnance.id}`, {
        withCredentials: true,
        headers: { Accept: "application/json" },
      });

      setOrdonnances((prev) => prev.filter((o) => o.id !== ordonnance.id));
    } catch (error) {
      console.error(
        "Erreur suppression ordonnance:",
        error.response?.data || error
      );

      window.alert(
        error.response?.data?.message ||
          "Une erreur est survenue lors de la suppression."
      );
    }
  };

  /* =========================================================
     MODÈLE D'ORDONNANCE (eSiha) : données pour <OrdonnanceDocument />
  ========================================================= */

  // Infos du médecin connecté (remplies automatiquement depuis son profil)
  const getMedecinDoc = () => ({
    name: medecinProfile.name,
    specialite: medecinProfile.specialite,
    adresse: medecinProfile.adresse,
    telephone: medecinProfile.telephone,
    email: medecinProfile.email,
    signature: medecinProfile.signature_path
      ? buildDocumentUrl(medecinProfile.signature_path)
      : null,
    cachet: medecinProfile.cachet_path
      ? buildDocumentUrl(medecinProfile.cachet_path)
      : null,
  });

  // Ordonnance venant du backend (liste / bouton "Voir")
  const getOrdonnanceDocData = (ordo) => {
    const p = ordo.patient || {};
    const u = p.user || p;

    const lignes =
      Array.isArray(ordo.lignes) && ordo.lignes.length > 0
        ? ordo.lignes.map((l) => ({
            nom: l.medicament?.nom,
            dosage: l.medicament?.dosage,
            forme: l.medicament?.forme,
            posologie: l.frequence,
            duree: l.duree,
            nombre_boites: l.nombre_boites,
          }))
        : (ordo.medicaments || []).map((m) => ({
            nom: m.nom,
            dosage: m.dosage,
            forme: m.forme,
            posologie: m.posologie,
            duree: m.duree,
            nombre_boites: m.nombre_boites,
          }));

    return {
      patient: {
        nom: u.nom,
        prenom: u.prenom,
        age: calcAge(p.date_naissance || u.date_naissance),
      },
      ordonnance: {
        code: ordo.code_ordonnance,
        date: ordo.date_prescription || ordo.created_at,
        lignes,
      },
    };
  };

  /* =========================================================
     QR CODE
  ========================================================= */

  const getOrdonnanceUrl = (ordonnance) =>
    `${FRONTEND_URL}/ordonnance/${ordonnance.verification_token}`;

  const getQrImageUrl = (ordonnance) =>
    `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
      getOrdonnanceUrl(ordonnance)
    )}`;

  /* =========================================================
     SEARCH (RECHERCHE GLOBALE)
  ========================================================= */

  const handlePatientSearch = (e) => {
    e.preventDefault();

    setHasSearchedPatients(true);
  };
  const filteredPatients = patients.filter((patient) => {
    const search = patientSearch.trim().toLowerCase();

    if (!search) return true;

    const nom = (patient.nom || "").toLowerCase();
    const prenom = (patient.prenom || "").toLowerCase();
    const telephone = (patient.telephone || "").toLowerCase();

    return (
      nom.includes(search) ||
      prenom.includes(search) ||
      telephone.includes(search)
    );
  });

  /* =========================================================
     SIDEBAR MENU
  ========================================================= */

  const menuItems = [
    { id: "dashboard", label: t.dashboard, icon: LayoutDashboard },
    { id: "mespatients", label: t.mesPatientsMenu, icon: Users },
    { id: "patients", label: t.patients, icon: Search },
    { id: "ordonnances", label: t.ordonnances, icon: FileText },

    { id: "messagerie", label: t.messagerie, icon: MessageSquare },
    { id: "analyses", label: t.analyses, icon: FlaskConical },
    { id: "rendezvous", label: t.rendezvous, icon: CalendarDays },
  ];

  /* =========================================================
     STATISTICS
     -> "Patients suivis" utilise mesPatients (patients ayant
     déjà reçu une ordonnance de ce médecin), PAS les résultats
     de la recherche globale.
  ========================================================= */

  const pendingRequestsCount = messageRequests.filter(
    (r) => STATUT_TO_UI[r.statut] === "pending"
  ).length;

  const acceptedConversations = messageRequests.filter(
    (r) => STATUT_TO_UI[r.statut] === "approved"
  ).length;

  const statistics = [
    {
      title: t.totalPatients,
      value: String(mesPatients.length),
      icon: Users,
      className: "stat-doctors",
    },
    {
      title: t.totalOrdonnances,
      value: String(ordonnances.length),
      icon: FileText,
      className: "stat-pharmacists",
    },
    {
      title: t.totalPending,
      value: String(pendingRequestsCount),
      icon: Clock,
      className: "stat-pharmacies",
    },
    {
      title: t.totalConversations,
      value: String(acceptedConversations),
      icon: MessageSquare,
      className: "stat-patients",
    },
  ];

  /* =========================================================
     RENDER
  ========================================================= */
  const saveClinicLocation = async () => {
    if (!clinicPosition) {
      alert("Veuillez sélectionner l'emplacement de votre clinique.");
      return;
    }

    try {
      setSavingClinicLocation(true);

      const response = await axios.put(
        `${API_URL}/medecin/clinique/location`,
        {
          latitude: clinicPosition.latitude,
          longitude: clinicPosition.longitude,
        },
        {
          withCredentials: true,
          headers: {
            Accept: "application/json",
          },
        }
      );

      alert(
        response.data.message ||
          "Position de la clinique enregistrée avec succès."
      );

      setShowClinicMap(false);
    } catch (error) {
      console.error("Erreur sauvegarde localisation:", error);

      alert(
        error.response?.data?.message ||
          "Erreur lors de l'enregistrement de la position."
      );
    } finally {
      setSavingClinicLocation(false);
    }
  };
  return (
    <div
      className={`admin-container medecin-container ${
        language === "ar" ? "rtl" : "ltr"
      } ${darkMode ? "dark-mode" : ""}`}
    >
      {/* ================= SIDEBAR ================= */}
      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
      >
        <div className="sidebar-top">
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={20} />}
          </button>

          {sidebarOpen && (
            <div className="logo-section">
              <div className="logo-wrapper">
                <img
                  src="/logo.png"
                  alt="SinLink"
                  className="admin-logo"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <div className="logo-fallback">
                  <span className="logo-cross">✚</span>
                  <span>SinLink</span>
                </div>
              </div>
              <div className="admin-space-title">{t.medecinSpace}</div>
            </div>
          )}
        </div>

        {sidebarOpen && (
          <div className="sidebar-content">
            <div className="sidebar-section-title">{t.menuSection}</div>

            <nav className="sidebar-menu">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`sidebar-item ${
                      activePage === item.id ? "active" : ""
                    }`}
                    onClick={() => {
                      if (item.id === "ordonnances") {
                        setSelectedPatientOrdonnances(null);
                        setOrdonnanceSearch("");
                      }

                      setActivePage(item.id);
                    }}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="sidebar-bottom">
              <button
                className="sidebar-item"
                onClick={() => {
                  setEditingProfile(false);
                  setProfileMessage("");
                  setProfileError("");
                  setShowProfile(true);
                }}
              >
                <UserCircle size={20} />
                <span>{t.profile}</span>
              </button>

              <button
                className="sidebar-item"
                onClick={() => setShowPassword(true)}
              >
                <Lock size={20} />
                <span>{t.changePassword}</span>
              </button>

              <button
                className="sidebar-item"
                onClick={() => setShowSettings(true)}
              >
                <Settings size={20} />
                <span>{t.settings}</span>
              </button>

              <button
                className="sidebar-item logout"
                onClick={() => {
                  sessionStorage.removeItem("token");
                  sessionStorage.removeItem("user");
                  sessionStorage.removeItem("role");
                  window.location.href = "/login";
                }}
              >
                <LogOut size={20} />
                <span>{t.logout}</span>
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* ================= MAIN ================= */}
      <main className="admin-main">
        {/* ---------------- HEADER ---------------- */}
        <header className="admin-header">
          <div className="header-left">
            {!sidebarOpen && (
              <button
                className="mobile-menu-button"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu size={22} />
              </button>
            )}
            <div>
              <h1>
                {menuItems.find((m) => m.id === activePage)?.label ||
                  t.dashboard}
              </h1>
              <p>{t.overview}</p>
            </div>
          </div>

          <div className="header-right">
            <div className="language-box">
              <Globe size={18} />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="fr">Français</option>
                <option value="ar">العربية</option>
              </select>
            </div>

            <div className="notification-container">
              <button
                className="icon-button"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (!showNotifications) {
                    markNotificationsAsRead();
                    playNotificationSound();
                  }
                }}
              >
                <Bell size={21} />
                {unreadNotifications > 0 && (
                  <span className="notification-badge">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <strong>{t.notifications}</strong>
                    <button onClick={() => setSoundEnabled(!soundEnabled)}>
                      {soundEnabled ? (
                        <Volume2 size={18} />
                      ) : (
                        <VolumeX size={18} />
                      )}
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="empty-notifications">
                      {t.noNotifications}
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div className="notification-item" key={n.id}>
                        <div className="notification-icon">
                          <Bell size={17} />
                        </div>
                        <div>
                          <p>{n.message}</p>
                          <small>{n.time}</small>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              className="admin-profile-button"
              onClick={() => {
                setEditingProfile(false);
                setShowProfile(true);
              }}
            >
              <div className="admin-avatar">
                {medecinProfile.photo ? (
                  <img src={medecinProfile.photo} alt={medecinProfile.name} />
                ) : (
                  (medecinProfile.name || "M").charAt(0).toUpperCase()
                )}
              </div>
              <div className="admin-profile-info">
                <strong>Dr. {medecinProfile.name || "Médecin"}</strong>
                <span>{medecinProfile.specialite || "Médecin"}</span>
              </div>
              <ChevronDown size={17} />
            </button>
          </div>
        </header>

        {/* ---------------- CONTENT ---------------- */}
        <section className="admin-content">
          {/* ============ DASHBOARD ============ */}
          {activePage === "dashboard" && (
            <>
              <div className="welcome-card">
                <div>
                  <span className="welcome-label">SinLink</span>
                  <h2>{t.welcome}</h2>
                  <p>{t.overview}</p>
                </div>
                <ShieldCheck size={70} />
              </div>

              <div className="stats-grid">
                {statistics.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      className={`stat-card ${stat.className}`}
                      key={stat.title}
                    >
                      <div className="stat-icon">
                        <Icon size={24} />
                      </div>
                      <div>
                        <span>{stat.title}</span>
                        <strong>{stat.value}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="section-title">
                <h2>{t.quickActions}</h2>
              </div>

              <div className="quick-actions">
                <button onClick={() => setActivePage("patients")}>
                  <FileText size={23} />
                  <span>{t.newOrdonnance}</span>
                </button>
                <button onClick={() => setActivePage("mespatients")}>
                  <Users size={23} />
                  <span>{t.viewPatients}</span>
                </button>

                <button onClick={() => setActivePage("messagerie")}>
                  <MessageSquare size={23} />
                  <span>{t.openMessenger}</span>
                </button>
              </div>
            </>
          )}

          {/* ============ MES PATIENTS (LISTE DIRECTE, SANS RECHERCHE) ============ */}
          {activePage === "mespatients" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.mesPatientsMenu}</h2>
                  <p>{t.mesPatientsDesc}</p>
                </div>
                <Users size={30} />
              </div>

              {mesPatients.length === 0 ? (
                <div className="empty-page">
                  <Users size={55} />
                  <h3>{t.noMesPatients}</h3>
                </div>
              ) : (
                <>
                  <p className="patient-results-count">
                    {mesPatients.length} {t.resultsFound}
                  </p>
                  <div className="patient-results-list">
                    {mesPatients.map((patient) => (
                      <button
                        className="patient-result-row"
                        key={patient.id}
                        onClick={() => setShowPatientInfoModal(patient)}
                      >
                        <div className="patient-result-avatar">
                          {(patient.prenom || patient.nom || "P")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div className="patient-result-info">
                          <strong>
                            {patient.prenom} {patient.nom}
                          </strong>
                          <span>
                            {patient.telephone && (
                              <>
                                <Phone
                                  size={12}
                                  style={{ verticalAlign: -2, marginRight: 3 }}
                                />
                                {patient.telephone}
                              </>
                            )}
                            {patient.email && (
                              <span style={{ marginLeft: 10 }}>
                                {patient.email}
                              </span>
                            )}
                          </span>
                        </div>
                        <ChevronDown
                          size={16}
                          className="patient-result-arrow"
                        />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ============ PATIENTS (RECHERCHE GLOBALE) ============ */}
          {activePage === "patients" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.patients}</h2>
                  <p>{t.searchPatientsHint}</p>
                </div>
                <Users size={30} />
              </div>

              <form
                className="pharmacy-search-bar"
                onSubmit={handlePatientSearch}
              >
                <Search size={18} />
                <input
                  type="text"
                  placeholder={t.searchPatientPlaceholder}
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  autoFocus
                />
                <button
                  type="submit"
                  className="primary-modal-button"
                  disabled={searchingPatients}
                >
                  {searchingPatients ? "..." : t.search}
                </button>
              </form>

              {!hasSearchedPatients ? (
                <div className="empty-page">
                  <Search size={50} />
                  <h3>{t.searchPatientsHint}</h3>
                </div>
              ) : filteredPatients.length === 0 ? (
                <div className="empty-page">
                  <Users size={55} />
                  <h3>{t.noPatients}</h3>
                </div>
              ) : (
                <>
                  <p className="patient-results-count">
                    {filteredPatients.length} {t.resultsFound}
                  </p>
                  <div className="patient-results-list">
                    {filteredPatients.map((patient) => (
                      <button
                        className="patient-result-row"
                        key={patient.id}
                        onClick={() => setShowPatientInfoModal(patient)}
                      >
                        <div className="patient-result-avatar">
                          {(patient.prenom || patient.nom || "P")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div className="patient-result-info">
                          <strong>
                            {patient.prenom} {patient.nom}
                          </strong>
                          <span>
                            {patient.telephone && (
                              <>
                                <Phone
                                  size={12}
                                  style={{ verticalAlign: -2, marginRight: 3 }}
                                />
                                {patient.telephone}
                              </>
                            )}
                            {patient.email && (
                              <span style={{ marginLeft: 10 }}>
                                {patient.email}
                              </span>
                            )}
                          </span>
                        </div>
                        <ChevronDown
                          size={16}
                          className="patient-result-arrow"
                        />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ============ ORDONNANCES (CRUD) ============ */}
          {activePage === "ordonnances" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.ordonnances}</h2>
                  <p>{t.overview}</p>
                </div>
                <button
                  className="primary-modal-button"
                  onClick={() => setActivePage("patients")}
                >
                  <Plus size={17} />
                  {t.newOrdonnance}
                </button>
              </div>

              <div className="pharmacy-search-bar" style={{ marginTop: 18 }}>
                <Search size={18} />
                <input
                  type="text"
                  placeholder={t.searchOrdonnancePlaceholder}
                  value={ordonnanceSearch}
                  onChange={(e) => setOrdonnanceSearch(e.target.value)}
                />
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>{t.patientName}</th>
                      <th>{t.date}</th>
                      <th>{t.medicament}</th>
                      <th>{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrdonnances.length === 0 ? (
                      <tr>
                        <td colSpan={4}>
                          <div className="empty-page">
                            <FileText size={45} />
                            <h3>{t.noOrdonnances}</h3>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredOrdonnances.map((ordo) => (
                        <tr key={ordo.id}>
                          <td>
                            <strong>
                              {ordo.patient?.user?.prenom ||
                                ordo.patient?.prenom ||
                                ""}{" "}
                              {ordo.patient?.user?.nom ||
                                ordo.patient?.nom ||
                                ""}
                            </strong>
                          </td>
                          <td>
                            {ordo.date || ordo.created_at?.slice(0, 10) || "—"}
                          </td>
                          <td>
                            {Array.isArray(ordo.medicaments)
                              ? ordo.medicaments.map((m) => m.nom).join(", ")
                              : "—"}
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="view-button"
                                onClick={() => setShowOrdonnanceViewModal(ordo)}
                              >
                                <Eye size={15} />
                                {t.view}
                              </button>
                              <button
                                className="map-button"
                                onClick={() => setShowQrModal(ordo)}
                              >
                                <QrCode size={15} />
                                {t.qrCode}
                              </button>
                              <button
                                className="reject-button"
                                onClick={() => deleteOrdonnance(ordo)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============ MESSAGERIE ============ */}
          {activePage === "messagerie" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.messagerie}</h2>
                  <p>{t.messengerRequests}</p>
                </div>
                <MessageSquare size={30} />
              </div>

              <div className="request-list">
                {messageRequests.length === 0 ? (
                  <div className="empty-page">
                    <MessageSquare size={55} />
                    <h3>{t.noRequests}</h3>
                  </div>
                ) : (
                  messageRequests.map((demande) => {
                    const uiStatus = STATUT_TO_UI[demande.statut] || "pending";
                    return (
                      <div className="request-item" key={demande.id}>
                        <div className="request-item-top">
                          <strong>
                            {t.requestFrom} {demande.patient?.prenom}{" "}
                            {demande.patient?.nom}
                          </strong>
                          <span className={`status ${uiStatus}`}>
                            {uiStatus === "pending"
                              ? t.requestPending
                              : uiStatus === "approved"
                              ? t.requestAccepted
                              : t.requestRefused}
                          </span>
                        </div>

                        <p className="request-motif">
                          <strong>{t.reason} : </strong>
                          {demande.motif}
                        </p>

                        <div
                          className="action-buttons"
                          style={{ marginTop: 12 }}
                        >
                          {uiStatus === "pending" && (
                            <>
                              <button
                                className="accept-button"
                                onClick={() =>
                                  respondToRequest(demande, "ACCEPTEE")
                                }
                              >
                                <Check size={16} />
                                {t.accept}
                              </button>
                              <button
                                className="reject-button"
                                onClick={() =>
                                  respondToRequest(demande, "REFUSEE")
                                }
                              >
                                <XCircle size={16} />
                                {t.refuse}
                              </button>
                            </>
                          )}

                          {uiStatus === "approved" && (
                            <button
                              className="view-button"
                              onClick={() => openChat(demande)}
                            >
                              <MessageSquare size={16} />
                              {t.openChat}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ============ ANALYSES ============ */}
          {activePage === "analyses" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.analyses}</h2>
                  <p>{t.analysesDesc}</p>
                </div>
                <FlaskConical size={30} />
              </div>

              {analysesLoading ? (
                <div className="empty-page">
                  <FlaskConical size={50} />
                  <h3>...</h3>
                </div>
              ) : analysesGroupees.length === 0 ? (
                <div className="empty-page">
                  <FlaskConical size={55} />
                  <h3>{t.noAnalyses}</h3>
                </div>
              ) : (
                <div className="pharmacy-grid">
                  {analysesGroupees.map((liste) => {
                    const p = liste[0].patient || {};
                    const u = p.user || p;
                    const nom = `${u.prenom || ""} ${u.nom || ""}`.trim();
                    const photo = u.photo ? buildDocumentUrl(u.photo) : null;

                    return (
                      <div
                        className="pharmacy-card"
                        key={p.id ?? liste[0].patient_id}
                      >
                        <div className="pharmacy-card-top">
                          <div className="chat-user-info">
                            <div className="chat-avatar">
                              {photo ? (
                                <img
                                  src={photo}
                                  alt={nom}
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    borderRadius: "50%",
                                  }}
                                />
                              ) : (
                                (nom || "P").charAt(0).toUpperCase()
                              )}
                            </div>
                            <h3 style={{ margin: 0 }}>{nom || "Patient"}</h3>
                          </div>
                        </div>

                        <p>
                          <FileText size={18} color="#c5a35b" />
                          {liste.length} {t.analysesCount}
                        </p>

                        <div className="pharmacy-actions">
                          <button
                            className="primary-modal-button"
                            onClick={() =>
                              setShowAnalysesModal({
                                nom: nom || "Patient",
                                liste,
                              })
                            }
                          >
                            <Eye size={16} />
                            {t.viewAnalyses}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ============ RENDEZ-VOUS ============ */}
          {activePage === "rendezvous" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.rendezvous}</h2>
                  <p>{t.rendezvousDesc}</p>
                </div>
                <CalendarDays size={30} />
              </div>

              <div className="request-list">
                {rdvLoading ? (
                  <div className="empty-page">
                    <CalendarDays size={50} />
                    <h3>...</h3>
                  </div>
                ) : rendezVous.length === 0 ? (
                  <div className="empty-page">
                    <CalendarDays size={55} />
                    <h3>{t.noRdv}</h3>
                  </div>
                ) : (
                  rendezVous.map((rdv) => {
                    const ui = RDV_STATUS_TO_UI[rdv.statut] || "pending";
                    const u =
                      rdv.patient?.user || rdv.patient || rdv.demandeur || {};
                    const patientNom =
                      `${u.prenom || ""} ${u.nom || ""}`.trim() || "Patient";
                    const draft = rdvDrafts[rdv.id] || { date: "", heure: "" };
                    const busy = rdvBusyId === rdv.id;
                    const today = new Date().toISOString().slice(0, 10);

                    const statusLabel =
                      ui === "pending"
                        ? t.rdvPendingTitle
                        : ui === "proposed"
                        ? t.rdvProposedTitle
                        : ui === "approved"
                        ? t.rdvConfirmedTitle
                        : t.rdvRefusedTitle;

                    return (
                      <div className="request-item rdv-item" key={rdv.id}>
                        <div className="request-item-top">
                          <strong>
                            {t.patientName} : {patientNom}
                          </strong>
                          <span className={`status ${ui}`}>{statusLabel}</span>
                        </div>

                        <p className="request-motif">
                          <strong>{t.reason} : </strong>
                          {rdv.motif || "—"}
                        </p>

                        {/* EN_ATTENTE : le médecin propose une date/heure ou refuse */}
                        {ui === "pending" && (
                          <div className="rdv-actions-box">
                            <small className="rdv-actions-title">
                              {t.rdvDoctorActions}
                            </small>

                            <div className="rdv-form-grid">
                              <div className="rdv-field">
                                <label>{t.rdvChooseDate}</label>
                                <input
                                  type="date"
                                  min={today}
                                  value={draft.date}
                                  onChange={(e) =>
                                    updateRdvDraft(
                                      rdv.id,
                                      "date",
                                      e.target.value
                                    )
                                  }
                                />
                              </div>
                              <div className="rdv-field">
                                <label>{t.rdvChooseTime}</label>
                                <input
                                  type="time"
                                  value={draft.heure}
                                  onChange={(e) =>
                                    updateRdvDraft(
                                      rdv.id,
                                      "heure",
                                      e.target.value
                                    )
                                  }
                                />
                              </div>
                            </div>

                            <div
                              className="action-buttons"
                              style={{ marginTop: 12 }}
                            >
                              <button
                                className="accept-button"
                                disabled={busy}
                                onClick={() => proposeRdv(rdv)}
                              >
                                <CalendarCheck size={16} />
                                {t.rdvPropose}
                              </button>
                              <button
                                className="reject-button"
                                disabled={busy}
                                onClick={() => refuseRdv(rdv)}
                              >
                                <XCircle size={16} />
                                {t.rdvRefuse}
                              </button>
                            </div>
                          </div>
                        )}

                        {/* PROPOSE : on attend la confirmation du patient */}
                        {ui === "proposed" && (
                          <div className="rdv-info-box">
                            <CalendarDays size={17} />
                            <div>
                              <strong>
                                {t.rdvProposedFor}{" "}
                                {formatRdvDate(rdv.date_rdv, rdv.heure_rdv)}
                              </strong>
                              <p>{t.rdvWaitingPatient}</p>
                            </div>
                          </div>
                        )}

                        {/* CONFIRME */}
                        {ui === "approved" && (
                          <div className="rdv-info-box confirmed">
                            <CalendarCheck size={17} />
                            <div>
                              <strong>
                                {t.rdvConfirmedFor}{" "}
                                {formatRdvDate(rdv.date_rdv, rdv.heure_rdv)}
                              </strong>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* ================= PROFILE MODAL ================= */}
      {showProfile && (
        <div className="modal-overlay" onClick={() => setShowProfile(false)}>
          <div
            className="modal profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowProfile(false)}
            >
              <X size={20} />
            </button>

            <div className="profile-large-avatar-wrapper">
              <div className="profile-large-avatar">
                {profileDraft.photo ? (
                  <img src={profileDraft.photo} alt={profileDraft.name} />
                ) : (
                  (profileDraft.name || "M").charAt(0).toUpperCase()
                )}
              </div>
              {editingProfile && (
                <label className="photo-upload-button">
                  <Camera size={14} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    hidden
                  />
                </label>
              )}
            </div>

            {profileMessage && (
              <div className="success-message">
                <Check size={17} />
                {profileMessage}
              </div>
            )}
            {profileError && (
              <div className="error-message">
                <AlertCircle size={17} />
                {profileError}
              </div>
            )}

            {!editingProfile ? (
              <>
                <h2>Dr. {medecinProfile.name || "Médecin"}</h2>
                <p className="profile-role">
                  {medecinProfile.specialite || "Médecin"} — SinLink
                </p>

                <div className="profile-details">
                  <div>
                    <span>{t.fullName}</span>
                    <strong>{medecinProfile.name || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.emailAddress}</span>
                    <strong>{medecinProfile.email || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.phoneNumber}</span>
                    <strong>{medecinProfile.telephone || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.specialty}</span>
                    <strong>{medecinProfile.specialite || "—"}</strong>
                  </div>
                </div>

                <button
                  className="primary-modal-button"
                  onClick={() => {
                    setProfileDraft({
                      ...medecinProfile,
                      photoFile: null,
                      signatureFile: null,
                      cachetFile: null,
                    });
                    setProfileMessage("");
                    setProfileError("");
                    setEditingProfile(true);
                  }}
                >
                  <UserCircle size={18} />
                  {t.editProfile}
                </button>
              </>
            ) : (
              <form onSubmit={handleProfileSave}>
                <div className="form-group">
                  <label>{t.fullName}</label>
                  <input
                    type="text"
                    value={profileDraft.name}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>{t.emailAddress}</label>
                  <input
                    type="email"
                    value={profileDraft.email}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        email: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>{t.phoneNumber}</label>
                  <input
                    type="tel"
                    value={profileDraft.telephone}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        telephone: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>{t.specialty}</label>
                  <input
                    type="text"
                    value={profileDraft.specialite}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        specialite: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    disabled={profileLoading}
                    onClick={() => {
                      setProfileDraft({ ...medecinProfile, photoFile: null });
                      setEditingProfile(false);
                      setProfileError("");
                      setProfileMessage("");
                    }}
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="primary-modal-button"
                    disabled={profileLoading}
                  >
                    <Check size={17} />
                    {profileLoading ? "..." : t.save}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ================= SETTINGS MODAL ================= */}
      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div
            className="modal settings-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowSettings(false)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Settings size={26} />
            </div>

            <h2>{t.settings}</h2>

            {/* Apparence */}
            <div className="settings-row">
              <div>
                <strong>{t.appearance}</strong>
                <p>{t.appearanceDesc}</p>
              </div>
              <button
                className={`theme-toggle ${darkMode ? "active" : ""}`}
                onClick={() => setDarkMode(!darkMode)}
              >
                <span className="theme-toggle-thumb">
                  {darkMode ? <Moon size={12} /> : <Sun size={12} />}
                </span>
              </button>
            </div>

            {/* Son des notifications */}
            <div className="settings-row">
              <div>
                <strong>{t.soundNotifications}</strong>
                <p>{soundEnabled ? t.soundOn : t.soundOff}</p>
              </div>
              <button
                className={`theme-toggle ${soundEnabled ? "active" : ""}`}
                onClick={() => setSoundEnabled(!soundEnabled)}
              >
                <span className="theme-toggle-thumb">
                  {soundEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
                </span>
              </button>
            </div>
            {/* Localisation de la clinique */}
            <div className="settings-row">
              <div>
                <strong>{t.clinicLocation}</strong>
                <p>{t.clinicLocationDesc}</p>
              </div>

              <button
                className="view-button"
                onClick={() => {
                  setShowSettings(false);
                  setShowClinicMap(true);
                }}
              >
                <MapPin size={15} />
                {t.manage}
              </button>
            </div>
            {/* Signature */}
            <div className="settings-row">
              <div>
                <strong>Signature</strong>
                <p>Signature et cachet du médecin</p>
              </div>
              <button
                className="view-button"
                onClick={() => {
                  setShowSettings(false);
                  setShowSignatureModal(true);
                }}
              >
                <Pencil size={15} />
                Gérer
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ================= CLINIC LOCATION MODAL ================= */}
      {showClinicMap && (
        <div className="modal-overlay" onClick={() => setShowClinicMap(false)}>
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
            style={{ width: "90%", maxWidth: "850px" }}
          >
            <button
              className="modal-close"
              onClick={() => setShowClinicMap(false)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <MapPin size={26} />
            </div>

            <h2>{t.clinicLocation}</h2>

            <p>اضغط على الخريطة لتحديد موقع عيادتك.</p>

            <div
              style={{
                width: "100%",
                height: "420px",
                marginTop: "20px",
                borderRadius: "12px",
                overflow: "hidden",
                position: "relative",
              }}
            >
              <MapContainer
                center={[28.0339, 1.6596]}
                zoom={5}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
                  maxZoom={19}
                />
                <ClinicMapSearch onLocationSelect={setClinicPosition} />
                <ClinicMapClickHandler onLocationSelect={setClinicPosition} />

                {clinicPosition && (
                  <Marker
                    position={[clinicPosition.latitude, clinicPosition.longitude]}
                  />
                )}
              </MapContainer>
            </div>

            {clinicPosition && (
              <p style={{ marginTop: "12px" }}>
                Latitude: {clinicPosition.latitude.toFixed(6)}
                <br />
                Longitude: {clinicPosition.longitude.toFixed(6)}
              </p>
            )}

            <button
              className="view-button"
              onClick={saveClinicLocation}
              disabled={!clinicPosition || savingClinicLocation}
              style={{ marginTop: "15px" }}
            >
              {savingClinicLocation
                ? "Enregistrement..."
                : "Enregistrer la position"}
            </button>
          </div>
        </div>
      )}
      {/* ================= SIGNATURE & CACHET MODAL ================= */}
      {showSignatureModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowSignatureModal(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setShowSignatureModal(false)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Pencil size={26} />
            </div>

            <h2>Signature</h2>
            <p className="profile-role">Signature et cachet du médecin</p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSignatureSave();
              }}
            >
              {/* ===== SIGNATURE DU MÉDECIN ===== */}
              <div className="form-group">
                <label>Signature du médecin</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  style={{ height: "auto", padding: "8px 12px" }}
                  onChange={(e) => {
                    const file = e.target.files[0] || null;
                    setSignatureFile(file);
                    setSignaturePreview(file ? URL.createObjectURL(file) : null);
                  }}
                />

                {(signaturePreview || medecinProfile?.signature_path) && (
                  <div className="action-buttons" style={{ marginTop: 8 }}>
                    <button
                      type="button"
                      className="view-button"
                      onClick={() =>
                        setViewImage({
                          title: "Signature du médecin",
                          src:
                            signaturePreview ||
                            buildDocumentUrl(medecinProfile.signature_path),
                        })
                      }
                    >
                      <Eye size={15} />
                      Voir
                    </button>
                    <span className="profile-role" style={{ margin: 0 }}>
                      {signatureFile?.name ||
                        medecinProfile?.signature_path?.split("/").pop()}
                    </span>
                  </div>
                )}
              </div>

              {/* ===== CACHET PROFESSIONNEL ===== */}
              <div className="form-group">
                <label>Cachet professionnel</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  style={{ height: "auto", padding: "8px 12px" }}
                  onChange={(e) => {
                    const file = e.target.files[0] || null;
                    setCachetFile(file);
                    setCachetPreview(file ? URL.createObjectURL(file) : null);
                  }}
                />

                {(cachetPreview || medecinProfile?.cachet_path) && (
                  <div className="action-buttons" style={{ marginTop: 8 }}>
                    <button
                      type="button"
                      className="view-button"
                      onClick={() =>
                        setViewImage({
                          title: "Cachet professionnel",
                          src:
                            cachetPreview ||
                            buildDocumentUrl(medecinProfile.cachet_path),
                        })
                      }
                    >
                      <Eye size={15} />
                      Voir
                    </button>
                    <span className="profile-role" style={{ margin: 0 }}>
                      {cachetFile?.name ||
                        medecinProfile?.cachet_path?.split("/").pop()}
                    </span>
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setSignatureFile(null);
                    setCachetFile(null);
                    setSignaturePreview(null);
                    setCachetPreview(null);
                    setShowSignatureModal(false);
                  }}
                >
                  {t.cancel}
                </button>
                <button type="submit" className="primary-modal-button">
                  <Check size={17} />
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= VOIR SIGNATURE / CACHET ================= */}
      {viewImage && (
        <div className="modal-overlay" onClick={() => setViewImage(null)}>
          <div
            className="modal qr-modal"
            style={{ maxWidth: 420 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setViewImage(null)}>
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Eye size={26} />
            </div>

            <h2>{viewImage.title}</h2>

            <div
              className="qr-image-wrapper"
              style={{ width: "100%", height: 220 }}
            >
              <img src={viewImage.src} alt={viewImage.title} />
            </div>

            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => setViewImage(null)}
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= PASSWORD MODAL ================= */}
      {showPassword && (
        <div className="modal-overlay" onClick={() => setShowPassword(false)}>
          <div
            className="modal password-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowPassword(false)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Lock size={26} />
            </div>

            <h2>{t.changePassword}</h2>

            <form onSubmit={handlePasswordChange}>
              <div className="form-group">
                <label>{t.currentPassword}</label>
                <input
                  type="password"
                  value={passwordData.current_password}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      current_password: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>{t.newPassword}</label>
                <input
                  type="password"
                  value={passwordData.password}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      password: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>{t.confirmPassword}</label>
                <input
                  type="password"
                  value={passwordData.password_confirmation}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      password_confirmation: e.target.value,
                    })
                  }
                  required
                />
              </div>

              {passwordError && (
                <div className="error-message">
                  <AlertCircle size={17} />
                  {passwordError}
                </div>
              )}
              {passwordMessage && (
                <div className="success-message">
                  <Check size={17} />
                  {passwordMessage}
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowPassword(false)}
                >
                  {t.cancel}
                </button>
                <button type="submit" className="primary-modal-button">
                  <Lock size={17} />
                  {t.change}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= PATIENT INFO MODAL ================= */}
      {showPatientInfoModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowPatientInfoModal(null)}
        >
          <div
            className="modal profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowPatientInfoModal(null)}
            >
              <X size={20} />
            </button>

            <div className="profile-large-avatar-wrapper">
              <div className="profile-large-avatar">
                {(showPatientInfoModal.prenom || showPatientInfoModal.nom || "P")
                  .charAt(0)
                  .toUpperCase()}
              </div>
            </div>

            <h2>
              {showPatientInfoModal.prenom} {showPatientInfoModal.nom}
            </h2>
            <p className="profile-role">{t.patientInfoTitle}</p>

            <div className="profile-details">
              <div>
                <span>{t.emailAddress}</span>
                <strong>{showPatientInfoModal.email || "—"}</strong>
              </div>
              <div>
                <span>{t.phoneNumber}</span>
                <strong>{showPatientInfoModal.telephone || "—"}</strong>
              </div>
            </div>

            <button
              className="primary-modal-button"
              onClick={() => openNewOrdonnance(showPatientInfoModal)}
            >
              <Plus size={18} />
              {t.createOrdonnanceFor}
            </button>

            <button
              className="primary-modal-button secondary"
              onClick={() => {
                setOrdonnanceSearch(
                  `${showPatientInfoModal.prenom} ${showPatientInfoModal.nom}`
                );
                setShowPatientInfoModal(null);
                setActivePage("ordonnances");
              }}
            >
              <Eye size={18} />
              {t.viewOrdonnances}
            </button>
          </div>
        </div>
      )}

      {/* ================= ORDONNANCE MODAL (CREATE / EDIT) ================= */}
      {showOrdonnanceModal && ordonnanceStep === "sent" && (
        <div className="modal-overlay" onClick={finishOrdonnanceFlow}>
          <div
            className="modal qr-modal ordonnance-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={finishOrdonnanceFlow}>
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Check size={26} />
            </div>

            <h2>{t.ordonnanceSavedTitle}</h2>
            <p className="profile-role">{t.ordonnanceSavedDesc}</p>

            {/* ===== APERÇU DE L'ORDONNANCE (modèle eSiha) ===== */}
            {savedOrdonnance && (
              <OrdonnanceDocument
                medecin={getMedecinDoc()}
                patient={{
                  nom: selectedPatient?.nom || savedOrdonnance.patient?.user?.nom,
                  prenom:
                    selectedPatient?.prenom ||
                    savedOrdonnance.patient?.user?.prenom,
                  age: calcAge(
                    selectedPatient?.date_naissance ||
                      savedOrdonnance.patient?.date_naissance
                  ),
                }}
                ordonnance={{
                  code: savedOrdonnance.code_ordonnance,
                  date:
                    savedOrdonnance.date_prescription ||
                    savedOrdonnance.created_at ||
                    new Date(),
                  lignes: savedOrdonnance.medicaments,
                }}
              />
            )}

            {savedOrdonnance?.id && (
              <>
                <div className="qr-image-wrapper">
                  <img
                    src={getQrImageUrl(savedOrdonnance)}
                    alt="QR code ordonnance"
                  />
                </div>
                <p className="qr-link">{getOrdonnanceUrl(savedOrdonnance)}</p>
              </>
            )}

            {sendOrdonnanceMessage && (
              <div className="success-message">
                <Check size={17} />
                {sendOrdonnanceMessage}
              </div>
            )}

            <div className="modal-actions">
              <button className="cancel-button" onClick={finishOrdonnanceFlow}>
                {t.finish}
              </button>
              <button
                className="primary-modal-button"
                onClick={sendOrdonnanceToPatient}
                disabled={sendingOrdonnance || !!sendOrdonnanceMessage}
              >
                <QrCode size={16} />
                {sendingOrdonnance ? t.sending : t.sendToPatient}
              </button>
            </div>
          </div>
        </div>
      )}

      {showOrdonnanceModal && ordonnanceStep === "form" && (
        <div
          className="modal-overlay"
          onClick={() => setShowOrdonnanceModal(false)}
        >
          <div
            className="modal ordonnance-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowOrdonnanceModal(false)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <FileText size={26} />
            </div>

            <h2>
              {ordonnanceDraft.id ? t.editOrdonnanceTitle : t.newOrdonnanceTitle}
            </h2>
            {selectedPatient && (
              <p className="profile-role">
                {selectedPatient.prenom} {selectedPatient.nom}
              </p>
            )}

            <form onSubmit={submitOrdonnance}>
              {selectedPatient ? (
                <div className="selected-patient-chip">
                  <Users size={16} />
                  <span>
                    {selectedPatient.prenom} {selectedPatient.nom}
                  </span>
                </div>
              ) : (
                <div className="form-group">
                  <label>{t.choosePatient}</label>
                  <select
                    className="select-input"
                    value={ordonnanceDraft.patient_id}
                    onChange={(e) =>
                      setOrdonnanceDraft({
                        ...ordonnanceDraft,
                        patient_id: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="">—</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.prenom} {patient.nom}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="med-rows">
                {ordonnanceDraft.medicaments.map((med, index) => {
                  const aiForThisMed = aiResult?.resultats?.find(
                    (r) => r.id === med.id
                  );

                  return (
                    <div className="med-row" key={med.id}>
                      <div className="med-row-header">
                        <strong>
                          {t.medicament} {index + 1}
                        </strong>
                        {ordonnanceDraft.medicaments.length > 1 && (
                          <button
                            type="button"
                            className="med-row-remove"
                            onClick={() => removeMedicamentRow(med.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>

                      <div className="med-row-grid">
                        {/* NOM DU MÉDICAMENT + AUTOCOMPLETE */}
                        <div className="medicament-autocomplete">
                          <input
                            type="text"
                            placeholder={t.medicamentName}
                            value={med.nom}
                            onChange={(e) => {
                              setAvailabilityResult(null);
                              const value = e.target.value;

                              updateMedicamentField(med.id, "nom", value);
                              searchMedicaments(value, med.id);
                            }}
                            onFocus={() => {
                              if (med.nom.trim()) {
                                searchMedicaments(med.nom, med.id);
                              }
                            }}
                            onBlur={() => {
                              setTimeout(() => {
                                setMedicamentSuggestions([]);
                                setActiveMedicamentId(null);
                              }, 200);
                            }}
                            required
                          />

                          {activeMedicamentId === med.id &&
                            med.nom.trim() &&
                            (searchingMedicaments ||
                              medicamentSuggestions.length > 0) && (
                              <div className="medicament-suggestions">
                                {searchingMedicaments ? (
                                  <div className="medicament-suggestion-loading">
                                    Recherche...
                                  </div>
                                ) : (
                                  medicamentSuggestions.map((medicament) => (
                                    <button
                                      type="button"
                                      key={medicament.id}
                                      className="medicament-suggestion-item"
                                      onMouseDown={(e) => e.preventDefault()}
                                      onClick={() =>
                                        selectMedicamentSuggestion(med.id, {
                                          ...medicament,
                                          id: medicament.id,
                                        })
                                      }
                                    >
                                      <div>
                                        <strong>{medicament.nom}</strong>

                                        <span>
                                          {medicament.dosage || ""}
                                          {medicament.forme
                                            ? ` — ${medicament.forme}`
                                            : ""}
                                        </span>
                                      </div>
                                    </button>
                                  ))
                                )}
                              </div>
                            )}
                        </div>

                        {/* DOSAGE */}
                        <input
                          type="text"
                          placeholder={t.dosage}
                          value={med.dosage}
                          onChange={(e) =>
                            updateMedicamentField(
                              med.id,
                              "dosage",
                              e.target.value
                            )
                          }
                        />

                        {/* FORME */}
                        <input
                          type="text"
                          placeholder="Forme (ex: Comprimé, Sirop, Gélule)"
                          value={med.forme}
                          onChange={(e) =>
                            updateMedicamentField(
                              med.id,
                              "forme",
                              e.target.value
                            )
                          }
                        />

                        {/* POSOLOGIE */}
                        <input
                          type="text"
                          placeholder={t.posologie}
                          value={med.posologie}
                          onChange={(e) =>
                            updateMedicamentField(
                              med.id,
                              "posologie",
                              e.target.value
                            )
                          }
                        />

                        {/* DURÉE */}
                        <input
                          type="text"
                          placeholder={t.duree}
                          value={med.duree}
                          onChange={(e) =>
                            updateMedicamentField(
                              med.id,
                              "duree",
                              e.target.value
                            )
                          }
                        />
                      </div>

                      <div className="form-group">
                        <label>Nombre de boîtes</label>

                        <input
                          type="number"
                          min="1"
                          value={med.nombre_boites}
                          onChange={(e) =>
                            updateMedicamentField(
                              med.id,
                              "nombre_boites",
                              Number(e.target.value)
                            )
                          }
                          required
                        />
                      </div>

                      {aiForThisMed && aiForThisMed.statut !== "ok" && (
                        <div className="ai-remark">
                          <AlertCircle size={14} />
                          <span>{aiForThisMed.remarque}</span>
                        </div>
                      )}

                      {aiForThisMed?.suggestions?.length > 0 && (
                        <div className="ai-suggestions">
                          <span>{t.aiSuggestions} :</span>

                          {aiForThisMed.suggestions.map((s, index) => (
                            <button
                              type="button"
                              key={`${med.id}-suggestion-${index}`}
                              className="ai-suggestion-chip"
                              onClick={() => applySuggestion(med.id, s)}
                            >
                              {s.text}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className="add-med-button"
                onClick={addMedicamentRow}
              >
                <Plus size={15} />
                {t.addMedicament}
              </button>

              {aiResult && (
                <div
                  className={`ai-panel ${aiResult.valide ? "valid" : "invalid"}`}
                >
                  {aiResult.valide ? (
                    <Check size={17} />
                  ) : (
                    <AlertCircle size={17} />
                  )}
                  <span>{aiResult.valide ? t.aiValidOk : t.aiHasIssues}</span>
                </div>
              )}

              {availabilityResult?.resultats?.length > 0 && (
                <div className="availability-panel">
                  <h4>Disponibilité des médicaments</h4>

                  {availabilityResult.resultats.map((resultat) => (
                    <div
                      key={resultat.medicament_id}
                      className={`availability-item ${
                        resultat.disponible ? "available" : "unavailable"
                      }`}
                    >
                      <div className="availability-medication">
                        <strong>
                          {resultat.nom}
                          {resultat.dosage ? ` — ${resultat.dosage}` : ""}
                          {resultat.forme ? ` — ${resultat.forme}` : ""}
                        </strong>

                        {resultat.disponible ? (
                          <span className="availability-status">
                            <Check size={15} />
                            Disponible dans les pharmacies
                          </span>
                        ) : (
                          <span className="availability-status">
                            <AlertCircle size={15} />
                            Ce médicament n'est pas disponible dans les
                            pharmacies
                          </span>
                        )}
                        {!resultat.disponible &&
                          aiGenericSuggestions[resultat.medicament_id] && (
                            <div className="ai-generic-suggestion">
                              <strong>🤖 Suggestion IA :</strong>

                              <div>
                                {
                                  aiGenericSuggestions[resultat.medicament_id]
                                    .nom
                                }

                                {aiGenericSuggestions[resultat.medicament_id]
                                  .dosage
                                  ? ` — ${
                                      aiGenericSuggestions[
                                        resultat.medicament_id
                                      ].dosage
                                    }`
                                  : ""}

                                {aiGenericSuggestions[resultat.medicament_id]
                                  .forme
                                  ? ` — ${
                                      aiGenericSuggestions[
                                        resultat.medicament_id
                                      ].forme
                                    }`
                                  : ""}
                              </div>

                              {aiGenericSuggestions[resultat.medicament_id]
                                .raison && (
                                <small>
                                  {
                                    aiGenericSuggestions[resultat.medicament_id]
                                      .raison
                                  }
                                </small>
                              )}

                              {/* Disponibilité de l'alternative */}
                              {aiGenericSuggestions[resultat.medicament_id]
                                .disponible_dans_les_pharmacies ? (
                                <div className="ai-alternative-available">
                                  <Check size={15} />
                                  Alternative disponible dans les pharmacies
                                </div>
                              ) : (
                                <div className="ai-alternative-unavailable">
                                  <AlertCircle size={15} />
                                  Cette alternative n'est pas disponible dans
                                  les pharmacies
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {ordonnanceError && (
                <div className="error-message">
                  <AlertCircle size={17} />
                  {ordonnanceError}
                </div>
              )}

              <div className="modal-actions ordonnance-actions">
                <button
                  type="button"
                  className="ai-verify-button"
                  onClick={validateOrdonnanceWithAI}
                  disabled={aiValidating}
                >
                  <Sparkles size={16} />
                  {aiValidating ? t.verifying : t.verifyWithAI}
                </button>

                <button
                  type="button"
                  className="ai-verify-button"
                  onClick={verifyMedicamentsAvailability}
                  disabled={checkingAvailability}
                >
                  <Check size={16} />
                  {checkingAvailability
                    ? "Vérification..."
                    : "Vérifier la disponibilité"}
                </button>

                <div style={{ flex: 1 }} />

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowOrdonnanceModal(false)}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="primary-modal-button"
                  disabled={ordonnanceSaving}
                >
                  <Check size={17} />
                  {ordonnanceSaving ? "..." : t.saveOrdonnance}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ================= VOIR ORDONNANCE MODAL (modèle eSiha) ================= */}
      {showOrdonnanceViewModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowOrdonnanceViewModal(null)}
        >
          <div
            className="modal ordonnance-view-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowOrdonnanceViewModal(null)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <FileText size={26} />
            </div>

            <h2>{t.ordonnances}</h2>

            <p className="profile-role">
              {showOrdonnanceViewModal.code_ordonnance || "Ordonnance"}
            </p>

            {/* ORDONNANCE AU FORMAT eSiha : médecin, patient et médicaments remplis automatiquement */}
            {(() => {
              const doc = getOrdonnanceDocData(showOrdonnanceViewModal);
              return (
                <OrdonnanceDocument
                  medecin={getMedecinDoc()}
                  patient={doc.patient}
                  ordonnance={doc.ordonnance}
                />
              );
            })()}

            {/* ACTIONS */}
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => setShowOrdonnanceViewModal(null)}
              >
                {t.close}
              </button>

              <button
                className="map-button"
                onClick={() => {
                  setShowOrdonnanceViewModal(null);
                  setShowQrModal(showOrdonnanceViewModal);
                }}
              >
                <QrCode size={16} />
                {t.qrCode}
              </button>

              <button
                className="primary-modal-button"
                onClick={() => window.print()}
              >
                <Printer size={16} />
                {t.print}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= QR CODE MODAL ================= */}

      {showQrModal && (
        <div className="modal-overlay" onClick={() => setShowQrModal(null)}>
          <div className="modal qr-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowQrModal(null)}>
              <X size={20} />
            </button>

            <div className="modal-icon">
              <QrCode size={26} />
            </div>

            <h2>{t.qrModalTitle}</h2>
            <p className="profile-role">{t.qrModalDesc}</p>

            <div className="qr-image-wrapper">
              <img src={getQrImageUrl(showQrModal)} alt="QR code ordonnance" />
            </div>

            <p className="qr-link">{getOrdonnanceUrl(showQrModal)}</p>

            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => setShowQrModal(null)}
              >
                {t.close}
              </button>
              <button
                className="primary-modal-button"
                onClick={() => window.print()}
              >
                <Printer size={16} />
                {t.print}
              </button>
            </div>
          </div>
        </div>
      )}
      {activeChat && (
        <div
          className="modal-overlay"
          onClick={() => {
            setActiveChat(null);
            setShowChatOptions(false);
          }}
        >
          <div className="modal chat-modal" onClick={(e) => e.stopPropagation()}>
            {/* CHAT HEADER */}
            <div className="chat-header">
              {/* PATIENT INFO */}
              <div className="chat-user-info">
                <div className="chat-avatar">
                  {activeChat.photo ? (
                    <img
                      src={buildDocumentUrl(activeChat.photo)}
                      alt={activeChat.name}
                    />
                  ) : (
                    activeChat.name?.charAt(0)?.toUpperCase()
                  )}
                </div>

                <div>
                  <h3>{activeChat.name}</h3>
                  <span>Patient</span>
                </div>
              </div>

              {/* HEADER ACTIONS */}
              <div className="chat-header-actions">
                <div className="chat-options-wrapper">
                  <button
                    title="Options"
                    onClick={() => setShowChatOptions((prev) => !prev)}
                  >
                    <MoreVertical size={20} />
                  </button>

                  {showChatOptions && (
                    <div className="chat-options-menu">
                      <button
                        onClick={() => {
                          setShowPatientProfile(true);
                          setShowChatOptions(false);
                        }}
                      >
                        <UserCircle size={17} />
                        Voir le profil du patient
                      </button>
                    </div>
                  )}
                </div>

                <button
                  className="modal-close"
                  onClick={() => {
                    setActiveChat(null);
                    setShowChatOptions(false);
                  }}
                  title="Fermer"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            {/* MESSAGES */}
            <div className="chat-window large">
              {chatMessages.length === 0 ? (
                <div className="empty-page" style={{ minHeight: 150 }}>
                  <MessageSquare size={40} />
                </div>
              ) : (
                chatMessages.map((msg) => {
                  console.log("MEDECIN PROFILE:", medecinProfile);
                  console.log("MEDECIN PROFILE ID:", medecinProfile.id);
                  console.log("MESSAGE:", msg);
                  console.log("EXPEDITEUR ID:", msg.expediteur_id);
                  console.log("MEDECIN PROFILE ID:", medecinProfile.id);

                  return (
                    <div
                      key={msg.id}
                      className={`chat-bubble ${
                        Number(msg.expediteur_id) === Number(medecinProfile.id)
                          ? "sent"
                          : "received"
                      }`}
                    >
                      {msg.contenu}
                    </div>
                  );
                })
              )}

              <div ref={chatEndRef} />
            </div>

            <div className="chat-input-row">
              <input
                type="text"
                placeholder={t.typeMessage}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendChatMessage()}
              />
              <button onClick={sendChatMessage}>
                <Send size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
      {showPatientProfile && activeChat?.patient && (
        <div
          className="modal-overlay"
          onClick={() => setShowPatientProfile(false)}
        >
          <div
            className="modal patient-profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Profil du patient</h2>

              <button
                className="modal-close"
                onClick={() => setShowPatientProfile(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="patient-profile-content">
              <div className="patient-profile-avatar">
                {activeChat.patient.photo ? (
                  <img
                    src={buildDocumentUrl(activeChat.patient.photo)}
                    alt={`${activeChat.patient.prenom} ${activeChat.patient.nom}`}
                  />
                ) : (
                  activeChat.patient.prenom?.charAt(0)?.toUpperCase()
                )}
              </div>

              <h3>
                {activeChat.patient.prenom} {activeChat.patient.nom}
              </h3>

              <div className="patient-profile-info">
                <p>
                  <strong>Email :</strong>{" "}
                  {activeChat.patient.email || "Non renseigné"}
                </p>

                <p>
                  <strong>Téléphone :</strong>{" "}
                  {activeChat.patient.telephone || "Non renseigné"}
                </p>

                <p>
                  <strong>Sexe :</strong>{" "}
                  {activeChat.patient.sexe || "Non renseigné"}
                </p>

                <p>
                  <strong>Date de naissance :</strong>{" "}
                  {activeChat.patient.date_naissance
                    ? new Date(
                        activeChat.patient.date_naissance
                      ).toLocaleDateString("fr-FR")
                    : "Non renseignée"}
                </p>
                <p>
                  <strong>Adresse :</strong>{" "}
                  {activeChat.patient.adresse || "Non renseignée"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL DES ANALYSES MEDICALES ================= */}
      {showAnalysesModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowAnalysesModal(null)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setShowAnalysesModal(null)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <FlaskConical size={26} />
            </div>

            <h2>{t.analyses}</h2>
            <p className="profile-role">{showAnalysesModal.nom}</p>

            {showAnalysesModal.liste.length === 0 ? (
              <div className="empty-page">
                <FileText size={35} />
                <p>{t.noAnalyses}</p>
              </div>
            ) : (
              <div className="request-list">
                {showAnalysesModal.liste.map((analyse) => (
                  <div className="request-item" key={analyse.id}>
                    <div className="request-item-top">
                      <strong>
                        {analyse.nom_fichier ||
                          analyse.chemin_fichier?.split("/").pop() ||
                          "Analyse médicale"}
                      </strong>
                      <FileImage size={20} />
                    </div>

                    <p>
                      {t.sendDate}:{" "}
                      {analyse.date_envoi || analyse.created_at
                        ? new Date(
                            analyse.date_envoi || analyse.created_at
                          ).toLocaleDateString("fr-FR")
                        : "—"}
                    </p>

                    <button
                      type="button"
                      className="view-button"
                      onClick={() => openAnalyseFile(analyse)}
                    >
                      <ExternalLink size={16} />
                      {t.openFile}
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => setShowAnalysesModal(null)}
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MedecinDashboard;