import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import OrdonnanceDocument from "../medecin/OrdonnanceDocument";

import {
  LayoutDashboard,
  FileText,
  Building2,
  Stethoscope,
   Pill,
   Plus,
   Save,
  MessageSquare,
  Bot,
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
  Navigation,
  ExternalLink,
  AlertCircle,
  Camera,
  Sun,
  Moon,
  Phone,
  Search,
  Send,
  Clock,
  ShieldCheck,
  MapPin,
  MoreVertical,
  User,
  Landmark,
  Wallet,
  RefreshCw,
} from "lucide-react";

import "./PatientDashboard.css";
import PatientLocationPage from "./PatientLocationPage";

import API_URL, { STORAGE_URL } from "../../config/api";


/* NOTE: Les routes ci-dessous (ordonnances, generiques, recommandations,
   messages/demandes, chatbot...) sont des routes plausibles côté Laravel,
   à adapter à tes vraies routes si les noms diffèrent. La structure des
   réponses attendues est décrite au-dessus de chaque fonction fetch/post. */

const STATUT_TO_UI = {
  EN_ATTENTE: "pending",
  PROPOSE: "pending",
  CONFIRME: "approved",
  ANNULE: "rejected",
  ACCEPTEE: "approved",
  ACCEPTE: "approved",
  REFUSEE: "rejected",
  REFUSE: "rejected",
  PAYE: "paid",
  EN_PREPARATION: "preparing",
  PRETE: "ready",
};

const buildDocumentUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${STORAGE_URL}/${path}`;
};


function PatientDashboard() {
     
  /* ================= GENERAL ================= */
  const [language, setLanguage] = useState("fr");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState("dashboard");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(false);
const [patient, setPatient] = useState(null);

  


  /* ================= MODALS ================= */
  const [showChatOptions, setShowChatOptions] = useState(false);
  const [showDoctorProfile, setShowDoctorProfile] = useState(false);
 
  const [showProfile, setShowProfile] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [mapModalData, setMapModalData] = useState(null);
  const [selectedOrdonnance, setSelectedOrdonnance] = useState(null);
  const [ordonnanceForPharmacie, setOrdonnanceForPharmacie] = useState(null);
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [showMessageRequestModal, setShowMessageRequestModal] = useState(false);
  const [messageRequestTarget, setMessageRequestTarget] = useState(null);
  const [activeChat, setActiveChat] = useState(null); 
  // { type: 'medecin'|'pharmacie', id, name, requestId }

  /* ================= NOTIFICATIONS ================= */
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  /* ================= PROFILE ================= */
  const [patientProfile, setPatientProfile] = useState({
    id: null,
    nom: "",
    prenom: "",
    name: "",
    email: "",
    telephone: "",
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
    photo: null,
    photoFile: null,
  });
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);



  const [traitements, setTraitements] = useState([]);
const [showTraitementModal, setShowTraitementModal] = useState(false);
const [editingTraitement, setEditingTraitement] = useState(null);
const [traitementForm, setTraitementForm] = useState({
  medicament: "",
  dosage: "",
  heure: "",
  frequence: "",
  duree: "",
  note: "",
});
  /* ================= PASSWORD ================= */
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  /* ================= DATA ================= */
  const [ordonnances, setOrdonnances] = useState([]);
  const [ordonnanceFilter, setOrdonnanceFilter] = useState("recues"); 
  const [showPharmaciesDisponibles, setShowPharmaciesDisponibles] = useState(false);
  const [pharmaciesDisponibles, setPharmaciesDisponibles] = useState([]);
const [loadingPharmaciesDisponibles, setLoadingPharmaciesDisponibles] =useState(false);// recues | historique
  const [pharmacies, setPharmacies] = useState([]);
  const [recommendedPharmacies, setRecommendedPharmacies] = useState([]);
  const [pharmacyTab, setPharmacyTab] = useState("recommandees"); // recommandees | toutes
  const [pharmacySearch, setPharmacySearch] = useState("");
  const [genericSuggestions, setGenericSuggestions] = useState([]);
  const [doctors, setDoctors] = useState([]);

  /* ================= RENDEZ-VOUS ================= */
  const [rendezVous, setRendezVous] = useState([]);
  const [loadingRdv, setLoadingRdv] = useState(false);
  const [showRdvModal, setShowRdvModal] = useState(false);
  const [rdvSpecialite, setRdvSpecialite] = useState("");
  const [rdvMedecinId, setRdvMedecinId] = useState("");
  const [rdvMessage, setRdvMessage] = useState("");
  const [rdvError, setRdvError] = useState("");
  const [rdvSending, setRdvSending] = useState(false);

    /* ================= PAIEMENTS (CCP) ================= */
  const [demandesPharmacie, setDemandesPharmacie] = useState([]);
  const [loadingPaiements, setLoadingPaiements] = useState(false);
/* ================= ANALYSES MEDICALES ================= */
const [analyses, setAnalyses] = useState([]);
const [selectedDoctorAnalyse, setSelectedDoctorAnalyse] = useState("");
const [fichierAnalyse, setFichierAnalyse] = useState(null);
const [loadingAnalyses, setLoadingAnalyses] = useState(false);
const [sendingAnalyse, setSendingAnalyse] = useState(false);
const [analyseMessage, setAnalyseMessage] = useState("");
const [analyseError, setAnalyseError] = useState("");
  /* ================= RECOMMANDATION MEDECIN ================= */
  const [recommendationRequests, setRecommendationRequests] = useState([]);
  const [recommendationDraft, setRecommendationDraft] = useState({
    medecin_id: "",
    motif: "",
  });
  const [recommendationError, setRecommendationError] = useState("");

  /* ================= MESSAGERIE ================= */
  const [messengerTab, setMessengerTab] = useState("medecins"); // medecins | pharmacies
  const [messageRequests, setMessageRequests] = useState([]); // patient -> medecin (avec statut)
  const [messageRequestMotif, setMessageRequestMotif] = useState("");
  const [pharmacyThreads, setPharmacyThreads] = useState([]); // patient <-> pharmacie (direct)
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef(null);

  /* ================= CHATBOT ================= */
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatbotMessages, setChatbotMessages] = useState([]);
  const [chatbotInput, setChatbotInput] = useState("");
  const [chatbotLoading, setChatbotLoading] = useState(false);

  /* ================= GPS ================= */
  const [patientLocation, setPatientLocation] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState("");

  /* =========================================================
     TRANSLATIONS
  ========================================================= */

  const translations = {
    fr: {
      patientSpace: "ESPACE PATIENT",
      menuSection: "MON ESPACE",
      dashboard: "Tableau de bord",
      ordonnances: "Mes ordonnances",
      pharmacies: "Ma localisation",
    
      recommandation: "Demander un médecin",
      messagerie: "Messagerie",
      notifications: "Notifications",
      profile: "Mon profil",
      settings: "Paramètres",
      logout: "Déconnexion",
      changePassword: "Modifier le mot de passe",

      welcome: "Bienvenue dans votre espace patient",
      overview: "Suivez vos ordonnances, vos pharmacies et vos échanges avec vos médecins",

      totalOrdonnances: "Ordonnances reçues",
      totalRequests: "Demandes envoyées",
      totalConversations: "Conversations actives",
      totalPharmaciesFav: "Pharmacies recommandées",

      quickActions: "Actions rapides",
      viewOrdonnances: "Voir mes ordonnances",
     localisation: "localisation",
      askDoctor: "Demander un médecin",
      openMessenger: "Ouvrir la messagerie",

      receivedOrdonnances: "Ordonnances reçues",
      ordonnanceHistory: "Historique",
      prescribedBy: "Prescrit par",
      date: "Date",
      status: "Statut",
      actions: "Actions",
      viewOrdonnance: "Voir l'ordonnance",
      noOrdonnances: "Aucune ordonnance pour le moment.",
      pdfPreview: "Aperçu de l'ordonnance",
      medicaments: "Médicaments prescrits",

      recommendedPharmacies: "Pharmacies recommandées",
      allPharmacies: "Toutes les pharmacies",
      searchPharmacyPlaceholder: "Rechercher une pharmacie par nom ou adresse...",
      search: "Rechercher",
      useMyLocation: "Utiliser ma position",
      gpsActive: "Localisation active",
      gpsUnavailable: "Aucune position détectée",
      openMap: "Ouvrir dans Google Maps",
      mapVerifyHint: "Localisation de la pharmacie sur la carte.",
      noPharmacies: "Aucune pharmacie trouvée.",
      location: "Localisation",
      phone: "Téléphone",
      recommendedBadge: "Recommandée",

      monTraitement: "Mon traitement",
      originalMed: "Médicament prescrit",
  
      suggestedBy: "Suggéré par",
     

      newRecommendationRequest: "Nouvelle demande",
      chooseDoctor: "Choisir un médecin",
      reasonPlaceholder: "Décrivez votre besoin ou votre question...",
      sendRequest: "Envoyer la demande",
      myRequests: "Mes demandes",
      doctorResponse: "Réponse du médecin",
      noRequests: "Aucune demande envoyée pour le moment.",
      requestSentSuccess: "Votre demande a été envoyée.",
      selectDoctorFirst: "Veuillez choisir un médecin.",

      messengerDoctors: "Médecins",
      messengerPharmacies: "Pharmacies",
      sendMessageRequest: "Envoyer une demande de message",
      reasonForContact: "Motif du message",
      sendTheRequest: "Envoyer la demande",
      openChat: "Ouvrir la discussion",
      requestPending: "En attente de réponse",
      requestAccepted: "Demande acceptée",
      requestRefused: "Demande refusée",
      noDoctorsFound: "Aucun médecin disponible.",
      noPharmacyThreads: "Aucune discussion avec une pharmacie pour le moment.",
      startDiscussion: "Démarrer une discussion",
      chat: "Discussion",
      typeMessage: "Écrire un message...",
      send: "Envoyer",
      close: "Fermer",
      cancel: "Annuler",
      you: "Vous",

      chatbotTitle: "Assistant SinLink",
      chatbotWelcome: "Bonjour, je suis votre assistant SinLink. Comment puis-je vous aider ?",
      chatbotPlaceholder: "Posez votre question...",

      pending: "En attente",
      approved: "Accepté",
      rejected: "Refusé",

      editProfile: "Modifier le profil",
      fullName: "Nom complet",
      emailAddress: "Adresse email",
      phoneNumber: "Téléphone",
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
      newOrdonnanceNotif: "Vous avez reçu une nouvelle ordonnance.",
      messageAcceptedNotif: "Votre demande de message a été acceptée.",
            payments: "Informations de paiement",
      paymentsDesc: "Coordonnées de paiement envoyées par les pharmacies",
      paymentAmount: "Montant total",
      accountHolder: "Titulaire du compte",
      ccpAccount: "Numéro de compte CCP",
      paymentInstructions: "Instructions de paiement",
      payViaEccp: "Payer via ECCP",
      requestNumber: "Demande",
      pharmacyLabel: "Pharmacie",
      paymentWaiting: "En attente de confirmation par la pharmacie",
      paymentConfirmed: "Paiement confirmé par la pharmacie",
      paymentPreparing: "Préparation en cours",
      paymentReady: "Médicaments prêts",
      noPayments: "Aucune information de paiement disponible.",
     
    },

    ar: {
      patientSpace: "مساحة المريض",
      menuSection: "مساحتي",
      dashboard: "لوحة التحكم",
      ordonnances: "وصفاتي الطبية",
  pharmacies: "موقعي",
      generiques: "اقتراحات الأدوية الجنيسة",
      recommandation: "طلب طبيب",
      messagerie: "الرسائل",
      notifications: "الإشعارات",
      profile: "ملفي الشخصي",
      settings: "الإعدادات",
      logout: "تسجيل الخروج",
      changePassword: "تغيير كلمة المرور",

      welcome: "مرحباً بك في مساحة المريض",
      overview: "تابع وصفاتك الطبية وصيدلياتك ومحادثاتك مع أطبائك",

      totalOrdonnances: "الوصفات المستلمة",
      totalRequests: "الطلبات المرسلة",
      totalConversations: "المحادثات النشطة",
      totalPharmaciesFav: "الصيدليات الموصى بها",

      quickActions: "إجراءات سريعة",
      viewOrdonnances: "عرض وصفاتي",
      location:" موقعي",
      askDoctor: "طلب طبيب",
      openMessenger: "فتح الرسائل",
monTraitement: "علاجي",
      receivedOrdonnances: "الوصفات المستلمة",
      ordonnanceHistory: "السجل",
      prescribedBy: "وصفها",
      date: "التاريخ",
      status: "الحالة",
      actions: "الإجراءات",
      viewOrdonnance: "عرض الوصفة",
      noOrdonnances: "لا توجد وصفات حالياً.",
      pdfPreview: "معاينة الوصفة",
      medicaments: "الأدوية الموصوفة",

      recommendedPharmacies: "الصيدليات الموصى بها",
      allPharmacies: "جميع الصيدليات",
      searchPharmacyPlaceholder: "ابحث عن صيدلية بالاسم أو العنوان...",
      search: "بحث",
      useMyLocation: "استخدام موقعي",
      gpsActive: "الموقع مفعل",
      gpsUnavailable: "لم يتم رصد أي موقع",
      openMap: "فتح في خرائط Google",
      mapVerifyHint: "موقع الصيدلية على الخريطة.",
      noPharmacies: "لم يتم العثور على صيدلية.",
      location: "الموقع",
      phone: "الهاتف",
      recommendedBadge: "موصى بها",

      genericSuggestionsTitle: "اقتراحات الأدوية الجنيسة",
      genericSuggestionsDesc: "بدائل جنيسة اقترحها أطباؤك",
      originalMed: "الدواء الموصوف",
      genericMed: "البديل الجنيس",
      suggestedBy: "اقترحه",
      noGenerics: "لا توجد اقتراحات حالياً.",

      newRecommendationRequest: "طلب جديد",
      chooseDoctor: "اختر طبيباً",
      reasonPlaceholder: "صف احتياجك أو سؤالك...",
      sendRequest: "إرسال الطلب",
      myRequests: "طلباتي",
      doctorResponse: "رد الطبيب",
      noRequests: "لا توجد طلبات مرسلة حالياً.",
      requestSentSuccess: "تم إرسال طلبك.",
      selectDoctorFirst: "الرجاء اختيار طبيب.",

      messengerDoctors: "الأطباء",
      messengerPharmacies: "الصيدليات",
      sendMessageRequest: "إرسال طلب رسالة",
      reasonForContact: "سبب المراسلة",
      sendTheRequest: "إرسال الطلب",
      openChat: "فتح المحادثة",
      requestPending: "بانتظار الرد",
      requestAccepted: "تم قبول الطلب",
      requestRefused: "تم رفض الطلب",
      noDoctorsFound: "لا يوجد أطباء متاحون.",
      noPharmacyThreads: "لا توجد محادثة مع أي صيدلية حالياً.",
      startDiscussion: "بدء محادثة",
      chat: "المحادثة",
      typeMessage: "اكتب رسالة...",
      send: "إرسال",
      close: "إغلاق",
      cancel: "إلغاء",
      you: "أنت",

      chatbotTitle: "مساعد SinLink",
      chatbotWelcome: "مرحباً، أنا مساعد SinLink. كيف يمكنني مساعدتك؟",
      chatbotPlaceholder: "اطرح سؤالك...",

      pending: "قيد الانتظار",
      approved: "مقبول",
      rejected: "مرفوض",

      editProfile: "تعديل الملف الشخصي",
      fullName: "الاسم الكامل",
      emailAddress: "البريد الإلكتروني",
      phoneNumber: "الهاتف",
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
      newOrdonnanceNotif: "لقد استلمت وصفة طبية جديدة.",
      messageAcceptedNotif: "تم قبول طلب رسالتك.",
      genericNotif: "تم اقتراح بديل جنيس لك.",
            payments: "معلومات الدفع",
      paymentsDesc: "معلومات الدفع التي أرسلتها الصيدليات",
      paymentAmount: "المبلغ الإجمالي",
      accountHolder: "صاحب الحساب",
      ccpAccount: "رقم حساب CCP",
      paymentInstructions: "تعليمات الدفع",
      payViaEccp: "الدفع عبر ECCP",
      requestNumber: "الطلب",
      pharmacyLabel: "الصيدلية",
      paymentWaiting: "في انتظار تأكيد الصيدلية",
      paymentConfirmed: "أكدت الصيدلية استلام الدفع",
      paymentPreparing: "الأدوية قيد التحضير",
      paymentReady: "الأدوية جاهزة",
      noPayments: "لا توجد معلومات دفع متاحة حالياً.",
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
  console.log("🔥 FETCH PROFILE START");

 try {
  const res = await axios.get(`${API_URL}/patient/profile`, {
    withCredentials: true,
    headers: {
      Accept: "application/json",
    },
  });

    console.log("🔥 PROFILE RESPONSE:", res.data);

    const patient = res.data.patient;
    const user = patient?.user;

    const nom = user?.nom || "";
    const prenom = user?.prenom || "";

    const name = `${prenom} ${nom}`.trim() || "Patient";

    const photo = user?.photo
      ? buildDocumentUrl(user.photo)
      : null;

    const profile = {
      id: user?.id || patient?.id || null,
      nom,
      prenom,
      name,
      email: user?.email || "",
      telephone: user?.telephone || "",
      photo,
      groupe_sanguin: patient?.groupe_sanguin || "",
      allergies: patient?.allergies || "",
      maladies_chroniques: patient?.maladies_chroniques || "",
    };

    console.log("🔥 PROFILE FINAL:", profile);

    setPatientProfile(profile);

    setProfileDraft({
      ...profile,
      photoFile: null,
    });

  } catch (error) {
    console.error(
      "❌ ERREUR PROFILE:",
      error.response?.data || error
    );
  }
};

 
  /* =========================================================
     FETCH: ORDONNANCES
  ========================================================= */

const fetchOrdonnances = async () => {
  console.log("🔥 FETCH ORDONNANCES START");

 try {
  const res = await axios.get(`${API_URL}/patient/ordonnances`, {
    withCredentials: true,
    headers: {
      Accept: "application/json",
    },
  });
    console.log("🔥 ORDONNANCES RESPONSE:", res.data);

    setOrdonnances(res.data.ordonnances || []);
  } catch (error) {
    console.error(
      "❌ ERREUR ORDONNANCES:",
      error.response?.data || error.message
    );
  }
};
const handleViewOrdonnance = async (ordo) => {
 try {
  console.log("📖 ORDONNANCE OUVERTE :", ordo);

  await axios.put(
    `${API_URL}/patient/ordonnances/${ordo.id}/lire`,
    {},
    {
      withCredentials: true,
      headers: {
        Accept: "application/json",
      },
    }
  );
    // نحدّث الحالة مباشرة في الواجهة
    setOrdonnances((prev) =>
      prev.map((item) =>
        item.id === ordo.id
          ? { ...item, lue_par_patient: true }
          : item
      )
    );

    // نفتح ordonnance
    setSelectedOrdonnance({
      ...ordo,
      lue_par_patient: true,
    });
  } catch (error) {
    console.error(
      "Erreur marquage ordonnance comme lue:",
      error.response?.data || error.message
    );

    // حتى إذا صار مشكل في API، نخلي الـ modal يفتح
    setSelectedOrdonnance(ordo);
  }
};




const fetchTraitements = async () => {
try {
  const res = await axios.get(
    `${API_URL}/patient/traitements`,
    {
      withCredentials: true,
      headers: {
        Accept: "application/json",
      },
    }
  );

    setTraitements(res.data.traitements || []);
  } catch (error) {
    console.error(
      "Erreur chargement traitements:",
      error.response?.data || error
    );

    setTraitements([]);
  }
};
  /* =========================================================
     FETCH: PHARMACIES
  ========================================================= */

  const fetchPharmacies = async (query = "") => {
    try {
      const res = await axios.get(`${API_URL}/pharmacies`, {
        params: query ? { search: query } : {},
      });
      setPharmacies(Array.isArray(res.data) ? res.data : res.data.pharmacies || []);
    } catch (error) {
      console.error("Erreur chargement pharmacies:", error);
      setPharmacies([]);
    }
  };
const fetchPharmaciesDisponibles = async (ordonnanceId) => {
  if (!ordonnanceId) return;
  setOrdonnanceForPharmacie(ordonnanceId);

  try {
    setLoadingPharmaciesDisponibles(true);
    setShowPharmaciesDisponibles(true);

 const res = await axios.get(
  `${API_URL}/pharmacies-disponibles`,
  {
    params: {
      ordonnance_id: ordonnanceId,
    },
    withCredentials: true,
    headers: {
      Accept: "application/json",
    },
  }
);
console.log(
  "🏥 Pharmacies disponibles:",
  JSON.stringify(res.data, null, 2)
);
    setPharmaciesDisponibles(
      res.data.pharmacies || []
    );

  } catch (error) {
    console.error(
      "Erreur pharmacies disponibles:",
      error.response?.data || error.message
    );

    setPharmaciesDisponibles([]);

  } finally {
    setLoadingPharmaciesDisponibles(false);
  }
};
const handleDemandePreparation = async (pharmacieId) => {
  const ordonnanceId = ordonnanceForPharmacie || selectedOrdonnance?.id;
  if (!ordonnanceId) {
    alert("Aucune ordonnance sélectionnée.");
    return;
  }
try {
  await axios.post(
    `${API_URL}/demandes-pharmacie`,
    {
      pharmacie_id: pharmacieId,
      ordonnance_id: ordonnanceForPharmacie || selectedOrdonnance?.id,
    },
    {
      withCredentials: true,
      headers: {
        Accept: "application/json",
      },
    }
  );

    // تحديث حالة الطلب مباشرة
    setPharmaciesDisponibles((prev) =>
      prev.map((pharmacie) =>
        pharmacie.id === pharmacieId
          ? {
              ...pharmacie,
              statut_demande: "EN_ATTENTE",
            }
          : pharmacie
      )
    );

    alert("Demande de préparation envoyée avec succès.");
  } catch (error) {
    console.error(error);
    alert(
      error.response?.data?.message ||
        "Erreur lors de l'envoi de la demande."
    );
  }
};
  const fetchRecommendedPharmacies = async () => {
 try {
  const res = await axios.get(`${API_URL}/pharmacies/recommandees`, {
    withCredentials: true,
    headers: {
      Accept: "application/json",
    },
  });
      setRecommendedPharmacies(
        Array.isArray(res.data) ? res.data : res.data.pharmacies || []
      );
    } catch (error) {
      console.error("Erreur chargement pharmacies recommandées:", error);
      setRecommendedPharmacies([]);
    }
  };



  /* =========================================================
     FETCH: DOCTORS
  ========================================================= */

 const fetchDoctors = async () => {
  try {
    const res = await axios.get(`${API_URL}/medecins`);

    console.log("👨‍⚕️ DOCTORS FROM API:", res.data.medecins);

    setDoctors(res.data.medecins || []);
  } catch (error) {
    console.error("Erreur chargement médecins:", error);
    setDoctors([]);
  }
};

/* ================= ANALYSES MEDICALES ================= */


const fetchAnalyses = async () => {
  try {
    setLoadingAnalyses(true);
    setAnalyseError("");

   const res = await axios.get(
  `${API_URL}/patient/analyses`,
  {
    withCredentials: true,
    headers: {
      Accept: "application/json",
    },
  }
);

    setAnalyses(Array.isArray(res.data) ? res.data : []);
  } catch (error) {
    console.error("Erreur chargement analyses:", error);
    console.log("STATUS:", error.response?.status);
    console.log("DETAILS:", error.response?.data);

    setAnalyseError("Impossible de charger les analyses médicales.");
  } finally {
    setLoadingAnalyses(false);
  }
};

  /* =========================================================
     FETCH: PAIEMENTS (DEMANDES PHARMACIE AVEC COORDONNÉES CCP)
  ========================================================= */

  const fetchDemandesPharmacie = async () => {
    try {
      setLoadingPaiements(true);

     const res = await axios.get(`${API_URL}/patient/demandes-pharmacie`, {
  withCredentials: true,
  headers: { Accept: "application/json" },
});

      setDemandesPharmacie(res.data.demandes || []);
    } catch (error) {
      console.error(
        "Erreur chargement paiements:",
        error.response?.data || error
      );
      setDemandesPharmacie([]);
    } finally {
      setLoadingPaiements(false);
    }
  };

  const paiements = demandesPharmacie.filter(
    (d) =>
      d.montant_total != null &&
      String(d.titulaire_ccp || "").trim() !== "" &&
      String(d.compte_ccp || "").trim() !== ""
  );

  const paiementStatusLabel = (statut) => {
    if (statut === "PAYE") return t.paymentConfirmed;
    if (statut === "EN_PREPARATION") return t.paymentPreparing;
    if (statut === "PRETE") return t.paymentReady;
    return t.paymentWaiting;
  };
const envoyerAnalyse = async () => {
  if (!selectedDoctorAnalyse) {
    setAnalyseError("Veuillez choisir un médecin.");
    return;
  }

  if (!fichierAnalyse) {
    setAnalyseError("Veuillez sélectionner un fichier.");
    return;
  }

  if (fichierAnalyse.size > 10 * 1024 * 1024) {
    setAnalyseError("Le fichier ne doit pas dépasser 10 Mo.");
    return;
  }

  try {
    setSendingAnalyse(true);
    setAnalyseError("");
    setAnalyseMessage("");

    const formData = new FormData();
    formData.append("medecin_id", selectedDoctorAnalyse);
    formData.append("fichier", fichierAnalyse);
const res = await axios.post(
  `${API_URL}/patient/analyses`,
  formData,
  {
    withCredentials: true,
    headers: {
      Accept: "application/json",
      "Content-Type": "multipart/form-data",
    },
  }
);

    setAnalyseMessage(
      res.data.message || "Analyse envoyée avec succès."
    );

    setFichierAnalyse(null);
    await fetchAnalyses();
  } catch (error) {
    console.error("Erreur envoi analyse:", error);

    setAnalyseError(
      error.response?.data?.message ||
      "Échec de l'envoi de l'analyse."
    );
  } finally {
    setSendingAnalyse(false);
  }
};

  /* =========================================================
     FETCH: RECOMMANDATION REQUESTS
  ========================================================= */

  const fetchRecommendationRequests = async () => {
    try {
     const res = await axios.get(`${API_URL}/patient/recommandations`, {
  withCredentials: true,
  headers: { Accept: "application/json" },
});
      setRecommendationRequests(res.data.recommandations || res.data || []);
    } catch (error) {
      console.error("Erreur chargement demandes de recommandation:", error);
      setRecommendationRequests([]);
    }
  };

const submitRecommendationRequest = async (e) => {
  e.preventDefault();
  setRecommendationError("");

  if (!recommendationDraft.medecin_id) {
    setRecommendationError(t.selectDoctorFirst);
    return;
  }

  // 🔎 نبحث على آخر demande لنفس الطبيب
  const demandesDuMedecin = messageRequests.filter(
    (req) =>
      Number(req.destinataire_id) ===
      Number(recommendationDraft.medecin_id)
  );

  const derniereDemande = demandesDuMedecin[0];

  // ⏳ الطلب مازال قيد الانتظار
  if (derniereDemande?.statut === "EN_ATTENTE") {
    setRecommendationError(
      "Une demande est déjà en attente pour ce médecin."
    );
    return;
  }

  // ✅ الطبيب سبق وقبل الطلب
  if (derniereDemande?.statut === "ACCEPTEE") {
    setRecommendationError(
      "Vous êtes déjà accepté par ce médecin. Votre conversation est disponible dans Messenger."
    );
    return;
  }

  // ❌ REFUSEE → نسمحو بإعادة الإرسال
try {
  await axios.post(
    `${API_URL}/patient/demandes-medecin`,
    {
      medecin_id: recommendationDraft.medecin_id,
      motif: recommendationDraft.motif,
    },
    {
      withCredentials: true,
      headers: { Accept: "application/json" },
    }
  );

    setRecommendationDraft({
      medecin_id: "",
      motif: "",
    });

    setShowRecommendationModal(false);

   fetchMessageRequests();

  } catch (error) {
    console.error(
      "Erreur envoi demande médecin:",
      error.response?.data || error
    );

    setRecommendationError(
      error.response?.data?.message || "Une erreur est survenue."
    );
  }
};
  /* =========================================================
     FETCH: MESSAGE REQUESTS (PATIENT -> MEDECIN)
  ========================================================= */

  const fetchMessageRequests = async () => {
    try {
     const res = await axios.get(`${API_URL}/patient/demandes-medecin`, {
  withCredentials: true,
  headers: { Accept: "application/json" },
});
   console.table(
  res.data.demandes.map((d) => ({
    id: d.id,
    medecin_id: d.destinataire_id,
    statut: d.statut,
    motif: d.motif,
  }))
);
console.log("🔥 PREMIERE DEMANDE:", res.data.demandes?.[0]);
      setMessageRequests(res.data.demandes || res.data || []);
    } catch (error) {
      console.error("Erreur chargement demandes de message:", error);
      setMessageRequests([]);
    }
  };

  const sendMessageRequestToDoctor = async () => {
      console.log("🔥 SEND MESSAGE REQUEST");
    if (!messageRequestTarget || !messageRequestMotif.trim()) return;

  try {
  await axios.post(
    `${API_URL}/patient/demandes-medecin`,
    {
      medecin_id: messageRequestTarget.user_id || messageRequestTarget.id,
      motif: messageRequestMotif,
    },
    {
      withCredentials: true,
      headers: { Accept: "application/json" },
    }
  );

      setShowMessageRequestModal(false);
      setMessageRequestMotif("");
      setMessageRequestTarget(null);
      fetchMessageRequests();
    } catch (error) {
      console.error("Erreur envoi demande de message:", error.response?.data || error);
      window.alert(
        error.response?.data?.message || "Une erreur est survenue lors de l'envoi."
      );
    }
  };

  /* =========================================================
     FETCH: PHARMACY THREADS (PATIENT <-> PHARMACIE, DIRECT)
  ========================================================= */


  
 
  /* =========================================================
     CHAT (GENERIC FOR MEDECIN ACCEPTED REQUEST OR PHARMACIE)
  ========================================================= */

const openChat = async (chat) => {
  console.log("CHAT OUVERT:", chat);
  console.log("PHOTO MEDECIN:", chat.photo);

  setActiveChat(chat);
  setChatMessages([]);

  try {
    const url = `${API_URL}/messages/${chat.conversationId}`;

  const res = await axios.get(url, {
  withCredentials: true,
  headers: { Accept: "application/json" },
});

    const messages = res.data.messages || res.data || [];

    console.table(
      messages.map((msg) => ({
        id: msg.id,
        contenu: msg.contenu,
        expediteur_id: msg.expediteur_id,
      }))
    );

  const currentUser = JSON.parse(sessionStorage.getItem("user") || localStorage.getItem("user"));

    const formattedMessages = messages.map((msg) => ({
      ...msg,
      isMine: Number(msg.expediteur_id) === Number(currentUser?.id),
    }));

    console.log("📩 MESSAGES:", formattedMessages);
    console.log("👤 CURRENT USER:", currentUser);

    setChatMessages(formattedMessages);
  } catch (error) {
    console.error(
      "Erreur chargement messages:",
      error.response?.data || error
    );
    setChatMessages([]);
  }
};


const [chatError, setChatError] = useState("");
const sendChatMessage = async () => {
  if (!chatInput.trim() || !activeChat) return;
setChatError("");
  const contenu = chatInput.trim();
  const oldChatInput = chatInput;
  setChatInput("");

  try {
    const url = `${API_URL}/messages/${activeChat.conversationId}`;

   await axios.post(
  url,
  { contenu },
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

    // الرسالة تبعثت بنجاح
  } catch (error) {
  console.error(
    "Erreur envoi message:",
    error.response?.data || error
  );

  const code = error.response?.data?.code;

  if (code === "MESSAGE_NON_RESPECTUEUX") {
    setChatError("❌ Message non envoyé : merci de rester respectueux.");
    setChatInput(contenu);
    return;
  }

  if (code === "AI_CHECK_UNAVAILABLE") {
    setChatError("⚠️ Vérification IA indisponible. Message non envoyé.");
    setChatInput(contenu);
    return;
  }

  setChatError("❌ Message non envoyé. Réessaie.");
  setChatInput(contenu);
}
};


  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, showChatbot, chatbotMessages]);

  /* =========================================================
     CHATBOT
  ========================================================= */

  const sendChatbotMessage = async () => {
    if (!chatbotInput.trim()) return;

    const userMessage = { role: "user", content: chatbotInput };
    setChatbotMessages((prev) => [...prev, userMessage]);
    const question = chatbotInput;
    setChatbotInput("");
    setChatbotLoading(true);

   try {
  const res = await axios.post(
    `${API_URL}/patient/chatbot`,
    { message: question },
    {
      withCredentials: true,
      headers: { Accept: "application/json" },
    }
  );

      const reply =
        res.data.reponse ||
        res.data.reply ||
        res.data.message ||
        "Je n'ai pas pu obtenir de réponse pour le moment.";

      setChatbotMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (error) {
      console.error("Erreur chatbot:", error);
      setChatbotMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Le service assistant est momentanément indisponible. Veuillez réessayer plus tard.",
        },
      ]);
    } finally {
      setChatbotLoading(false);
    }
  };

  const openChatbot = () => {
    if (chatbotMessages.length === 0) {
      setChatbotMessages([{ role: "assistant", content: t.chatbotWelcome }]);
    }
    setShowChatbot(true);
  };

  /* =========================================================
     LOAD DATA
  ========================================================= */

useEffect(() => {
  console.log("🔥 USE EFFECT PATIENT");

  fetchProfile();
  fetchOrdonnances();
  fetchMessageRequests();
  fetchDoctors();
  fetchAnalyses();
  fetchTraitements();
  fetchTraitements();
  fetchDemandesPharmacie();
}, []);

  useEffect(() => {
    fetchRendezVous();
  }, []);

  /* =========================================================
     NOTIFICATIONS (démo locale, à remplacer par un flux réel)
  ========================================================= */

 useEffect(() => {
  const fetchNotifications = async () => {
  try {
  const response = await axios.get(
    `${API_URL}/patient/notifications`,
    {
      withCredentials: true,
      headers: { Accept: "application/json" },
    }
  );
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
        "Erreur lors du chargement des notifications:",
        error
      );
    }
  };

  fetchNotifications();
}, [language]);

  const unreadNotifications = notifications.filter((n) => !n.read).length;

 const markNotificationsAsRead = async () => {
 try {
  await axios.put(
    `${API_URL}/patient/notifications/read-all`,
    {},
    {
      withCredentials: true,
      headers: { Accept: "application/json" },
    }
  );

    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read: true }))
    );
  } catch (error) {
    console.error(
      "Erreur lors de la lecture des notifications:",
      error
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
      oscillator.frequency.exponentialRampToValueAtTime(1000, audioContext.currentTime + 0.15);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.5);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log("Notification sound unavailable.");
    }
  };

  /* =========================================================
     GPS + MAPS
  ========================================================= */

  const getPatientLocation = () => {
    console.log("GPS BUTTON CLICKED");
  if (!navigator.geolocation) {
    setGpsMessage(t.gpsUnavailable);
    return;
  }

  setGpsLoading(true);
  setGpsMessage("");

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      console.log("GPS POSITION:", position.coords);
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      try {
  console.log("SENDING LOCATION:", {
    latitude,
    longitude,
  });

const response = await axios.put(
  `${API_URL}/patient/location`,
  {
    latitude,
    longitude,
  },
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

  console.log("LOCATION SAVED:", response.data);
console.log("PATIENT LOCATION:", latitude, longitude);
  setPatientLocation({
    latitude,
    longitude,
  });

  setGpsLoading(false);
  setGpsMessage(t.gpsActive);

      } catch (error) {
        console.error(
          "Erreur enregistrement position:",
          error.response?.data || error
        );

        setGpsLoading(false);
        setGpsMessage("Erreur enregistrement position.");
      }
    },
    () => {
      setGpsLoading(false);
      setGpsMessage(t.gpsUnavailable);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
    }
  );
};
  const openGoogleMaps = (pharmacy) => {
    const name = pharmacy.name || pharmacy.nom || "";
    const address = pharmacy.address || pharmacy.adresse || "";
    const query = [name, address].filter(Boolean).join(", ");
    setMapModalData({ name, address, query });
    setShowMapModal(true);
  };
const handleSaveTraitement = async (e) => {
  e.preventDefault();

  try {
    if (editingTraitement) {
      // MODIFIER
    await axios.put(
  `${API_URL}/patient/traitements/${editingTraitement.id}`,
  traitementForm,
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

      alert("Médicament modifié avec succès.");
    } else {
      // AJOUTER
     await axios.post(
  `${API_URL}/patient/traitements`,
  traitementForm,
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

      alert("Médicament ajouté avec succès.");
    }

    await fetchTraitements();

    setTraitementForm({
      medicament: "",
      dosage: "",
      heure: "",
      frequence: "",
      duree: "",
      note: "",
    });

    setEditingTraitement(null);
    setShowTraitementModal(false);

  } catch (error) {
    console.error(
      "Erreur traitement:",
      error.response?.data || error
    );

    alert(
      error.response?.data?.message ||
      "Une erreur est survenue."
    );
  }
};
const handleDeleteTraitement = async (id) => {
try {
  await axios.delete(
    `${API_URL}/patient/traitements/${id}`,
    {
      withCredentials: true,
      headers: { Accept: "application/json" },
    }
  );

    await fetchTraitements();

    alert("Médicament supprimé avec succès.");
  } catch (error) {
    console.error(
      "Erreur suppression traitement:",
      error.response?.data || error
    );

    alert(
      error.response?.data?.message ||
      "Erreur lors de la suppression du médicament."
    );
  }
};
const handleTogglePris = async (traitement) => {
 try {
  await axios.put(
    `${API_URL}/patient/traitements/${traitement.id}/toggle-pris`,
    {},
    {
      withCredentials: true,
      headers: { Accept: "application/json" },
    }
  );

    await fetchTraitements();
  } catch (error) {
    console.error(
      "Erreur mise à jour prise:",
      error.response?.data || error
    );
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
      setProfileDraft((prev) => ({ ...prev, photo: reader.result, photoFile: file }));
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
        prenom = profileDraft.prenom || "Patient";
      }

      formData.append("nom", nom);
      formData.append("prenom", prenom || profileDraft.name || "");
      formData.append("email", profileDraft.email);
      formData.append("telephone", profileDraft.telephone || "");
      formData.append("_method", "PUT");

      if (profileDraft.photoFile) {
        formData.append("photo", profileDraft.photoFile);
      }

  const res = await axios.post(
  `${API_URL}/patient/profile`,
  formData,
  {
    withCredentials: true,
    headers: {
      Accept: "application/json",
      "Content-Type": "multipart/form-data",
    },
  }
);

      const p = res.data.patient || res.data.user || res.data;

      const updatedProfile = {
        id: p?.id ?? profileDraft.id,
        nom: p?.nom ?? nom,
        prenom: p?.prenom ?? prenom,
        name: `${p?.prenom ?? prenom} ${p?.nom ?? nom}`.trim() || profileDraft.name,
        email: p?.email ?? profileDraft.email,
        telephone: p?.telephone ?? profileDraft.telephone,
        photo: p?.photo ? buildDocumentUrl(p.photo) : profileDraft.photo,
      };

      setPatientProfile(updatedProfile);
      setProfileDraft({ ...updatedProfile, photoFile: null });
      setProfileMessage(t.profileUpdated);
      setEditingProfile(false);
  } catch (error) {

  console.error(
    "Erreur modification profil patient:",
    error.response?.data || error
  );

  const message =
    error.response?.data?.message ||
    error.message ||
    "Erreur inconnue";

  alert(
    "ERREUR DETAILLEE:\n\n" +
    message
  );

  setProfileError(message);

} finally {
      setProfileLoading(false);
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
    `${API_URL}/patient/password`,
    passwordData,
    {
      withCredentials: true,
      headers: { Accept: "application/json" },
    }
  );

      setPasswordMessage(t.passwordSuccess);
      setPasswordData({ current_password: "", password: "", password_confirmation: "" });

      setTimeout(() => {
        setShowPassword(false);
        setPasswordMessage("");
      }, 2000);
    } catch (error) {
      console.error("Erreur password:", error.response?.data || error);
      setPasswordError(error.response?.data?.message || "Une erreur est survenue.");
    }
  };

  /* =========================================================
     SEARCH PHARMACY
  ========================================================= */

  const handlePharmacySearch = (e) => {
    e.preventDefault();
    fetchPharmacies(pharmacySearch);
  };

  /* =========================================================
     RENDEZ-VOUS
  ========================================================= */

  const specialitesList = [
    ...new Set(doctors.map((d) => d.specialite).filter(Boolean)),
  ];

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const toRad = (value) => (value * Math.PI) / 180;

  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

const doctorsBySpecialite = doctors

  .filter((d) => d.specialite === rdvSpecialite)
  .map((doctor) => {
    if (
      !patientLocation ||
      doctor.latitude == null ||
      doctor.longitude == null
    ) {
      return { ...doctor, distance: null };
    }

    return {
      ...doctor,
      distance: calculateDistance(
        Number(patientLocation.latitude),
        Number(patientLocation.longitude),
        Number(doctor.latitude),
        Number(doctor.longitude)
      ),
    };
  })
  .sort((a, b) => {
    if (a.distance === null) return 1;
    if (b.distance === null) return -1;
    return a.distance - b.distance;
  });
console.log("DOCTORS WITH DISTANCE:", doctorsBySpecialite);
const doctorsWithDistance = doctors
  .map((doctor) => {
    if (
      !patientLocation ||
      doctor.latitude == null ||
      doctor.longitude == null
    ) {
      return { ...doctor, distance: null };
    }

    return {
      ...doctor,
      distance: calculateDistance(
        Number(patientLocation.latitude),
        Number(patientLocation.longitude),
        Number(doctor.latitude),
        Number(doctor.longitude)
      ),
    };
  })
  .sort((a, b) => {
    if (a.distance === null) return 1;
    if (b.distance === null) return -1;
    return a.distance - b.distance;
  });
 const fetchRendezVous = async () => {
  try {
    setLoadingRdv(true);

    const res = await axios.get(`${API_URL}/patient/rendez-vous`, {
      withCredentials: true,
      headers: { Accept: "application/json" },
    });

    console.log("RENDEZ-VOUS API:", res.data);

    setRendezVous(res.data.rendez_vous || res.data || []);

  } catch (error) {
    console.error("Erreur chargement rendez-vous:", error.response?.data || error);
    setRendezVous([]);
  } finally {
    setLoadingRdv(false);
  }
};

  const openRdvModal = () => {
    setRdvSpecialite("");
    setRdvMedecinId("");
    setRdvMessage("");
    setRdvError("");
    setShowRdvModal(true);
  };

  const handleRdvDoctorChange = (userId) => {
    setRdvMedecinId(userId);
    const doc = doctors.find((d) => String(d.user_id) === String(userId));
    if (doc) {
      setRdvMessage(
        `Bonjour Dr. ${doc.user?.prenom || ""} ${doc.user?.nom || ""}, je souhaiterais prendre un rendez-vous avec vous. Pourriez-vous me communiquer la date et l'heure qui vous conviennent ? Merci.`
      );
    } else {
      setRdvMessage("");
    }
  };

  const submitRendezVous = async (e) => {
    e.preventDefault();
    setRdvError("");

    if (!rdvSpecialite) return setRdvError("Veuillez choisir une spécialité.");
    if (!rdvMedecinId) return setRdvError("Veuillez choisir un médecin.");
    if (!rdvMessage.trim()) return setRdvError("Le message est obligatoire.");

    try {
      setRdvSending(true);
      await axios.post(
        `${API_URL}/patient/rendez-vous`,
        {
          medecin_id: rdvMedecinId,
          motif: rdvMessage,
        },
        {
          withCredentials: true,
          headers: { Accept: "application/json" },
        }
      );

      setShowRdvModal(false);
      await fetchRendezVous();
    } catch (error) {
      console.error("Erreur envoi rendez-vous:", error.response?.data || error);
      setRdvError(error.response?.data?.message || "Une erreur est survenue.");
    } finally {
      setRdvSending(false);
    }
  };

  /* ===== Confirmer un rendez-vous ===== */
 
const handleRdvReponse = async (rdv) => {
  try {
    await axios.put(
      `${API_URL}/patient/rendez-vous/${rdv.id}/confirmer`,
      {},
      {
        withCredentials: true,
        headers: { Accept: "application/json" },
      }
    );

    alert("Rendez-vous confirmé avec succès.");
    await fetchRendezVous();

  } catch (error) {
    console.error(
      "Erreur confirmation rendez-vous:",
      error.response?.data || error
    );

    alert(
      error.response?.data?.message ||
      "Erreur lors de la confirmation du rendez-vous."
    );
  }
};
const handleRdvAnnuler = async (rdv) => {
  if (!window.confirm("Voulez-vous vraiment annuler ce rendez-vous ?")) {
    return;
  }

  try {
    await axios.put(
      `${API_URL}/patient/rendez-vous/${rdv.id}/annuler`,
      {},
      {
        withCredentials: true,
        headers: { Accept: "application/json" },
      }
    );

    alert("Rendez-vous annulé avec succès.");
    await fetchRendezVous();

  } catch (error) {
    console.error(
      "Erreur annulation rendez-vous:",
      error.response?.data || error
    );

    alert(
      error.response?.data?.message ||
      "Erreur lors de l'annulation du rendez-vous."
    );
  }
};
  /* =========================================================
     SIDEBAR MENU
  ========================================================= */

const menuItems = [
  { id: "dashboard", label: t.dashboard, icon: LayoutDashboard },
  { id: "ordonnances", label: t.ordonnances, icon: FileText },
  { id: "traitement", label: t.monTraitement, icon: Pill },
  
{id: "analyses",label: "Mes analyses médicales", icon: FileText,},
  { id: "rendezvous", label: "Mes rendez-vous", icon: Clock },

  { id: "pharmacies", label: t.pharmacies, icon: Navigation },
  { id: "recommandation", label: t.recommandation, icon: Stethoscope },
   { id: "paiements", label: t.payments, icon: Wallet },
  { id: "messagerie", label: t.messagerie, icon: MessageSquare },
];

  /* =========================================================
     STATISTICS
  ========================================================= */

  const acceptedConversations = messageRequests.filter(
    (r) => STATUT_TO_UI[r.statut] === "approved"
  ).length;

  const statistics = [
    {
      title: t.totalOrdonnances,
      value: String(ordonnances.length),
      icon: FileText,
      className: "stat-doctors",
    },
    {
      title: t.totalRequests,
      value: String(recommendationRequests.length + messageRequests.length),
      icon: MessageSquare,
      className: "stat-pharmacists",
    },
    {
      title: t.totalConversations,
      value: String(acceptedConversations),
      icon: Stethoscope,
      className: "stat-pharmacies",
    },
 
  ];
const today = new Date().toISOString().split("T")[0];

const prisesAujourdhui = traitements.filter(
  (traitement) =>
    traitement.pris === 1 &&
    traitement.date_prise === today
).length;

const totalPrises = traitements.length;
  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div
      className={`admin-container patient-container ${
        language === "ar" ? "rtl" : "ltr"
      } ${darkMode ? "dark-mode" : ""}`}
    >
      {/* ================= SIDEBAR ================= */}
      <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <div className="sidebar-top">
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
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
              <div className="admin-space-title">{t.patientSpace}</div>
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
                    className={`sidebar-item ${activePage === item.id ? "active" : ""}`}
                    onClick={() => setActivePage(item.id)}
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

              <button className="sidebar-item" onClick={() => setShowPassword(true)}>
                <Lock size={20} />
                <span>{t.changePassword}</span>
              </button>

              <button className="sidebar-item" onClick={() => setShowSettings(true)}>
                <Settings size={20} />
                <span>{t.settings}</span>
              </button>

              <button
                className="sidebar-item logout"
               onClick={() => {
  sessionStorage.removeItem("token");
      localStorage.removeItem("token");
  sessionStorage.removeItem("user");
      localStorage.removeItem("user");
  sessionStorage.removeItem("role");
      localStorage.removeItem("role");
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
              <button className="mobile-menu-button" onClick={() => setSidebarOpen(true)}>
                <Menu size={22} />
              </button>
            )}
            <div>
              <h1>{menuItems.find((m) => m.id === activePage)?.label || t.dashboard}</h1>
              <p>{t.overview}</p>
            </div>
          </div>

          <div className="header-right">
            <div className="language-box">
              <Globe size={18} />
              <select value={language} onChange={(e) => setLanguage(e.target.value)}>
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
                  <span className="notification-badge">{unreadNotifications}</span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <strong>{t.notifications}</strong>
                    <button onClick={() => setSoundEnabled(!soundEnabled)}>
                      {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="empty-notifications">{t.noNotifications}</div>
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
              className="icon-button"
              title={t.chatbotTitle}
              onClick={openChatbot}
            >
              <Bot size={21} />
            </button>

            <button
              className="admin-profile-button"
              onClick={() => {
                setEditingProfile(false);
                setShowProfile(true);
              }}
            >
              <div className="admin-avatar">
                {patientProfile.photo ? (
                  <img src={patientProfile.photo} alt={patientProfile.name} />
                ) : (
                  (patientProfile.name || "P").charAt(0).toUpperCase()
                )}
              </div>
              <div className="admin-profile-info">
                <strong>{patientProfile.name || "Patient"}</strong>
                <span>Patient</span>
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
                    <div className={`stat-card ${stat.className}`} key={stat.title}>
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
                <button onClick={() => setActivePage("ordonnances")}>
                  <FileText size={23} />
                  <span>{t.viewOrdonnances}</span>
                </button>
             
                <button onClick={() => setActivePage("pharmacies")}>
                  <MapPin size={23} />
                  <span>{t.localisation}</span>
                </button>
                <button onClick={() => setActivePage("recommandation")}>
                  <Stethoscope size={23} />
                  <span>{t.askDoctor}</span>
                </button>
                <button onClick={() => setActivePage("messagerie")}>
                  <MessageSquare size={23} />
                  <span>{t.openMessenger}</span>
                </button>
              </div>

              {/* Recent ordonnances table */}
              <div className="home-recent">
                <div className="home-recent-head">
                  <h2>{t.receivedOrdonnances}</h2>
                  <button type="button" onClick={() => setActivePage("ordonnances")}>
                    {t.viewOrdonnances}
                    <Eye size={15} />
                  </button>
                </div>

                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>{t.prescribedBy}</th>
                        <th>{t.date}</th>
                        <th>{t.status}</th>
                        <th>{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordonnances.length === 0 ? (
                        <tr>
                          <td colSpan={5}>
                            <div className="empty-page">
                              <FileText size={38} />
                              <h3>{t.noOrdonnances}</h3>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        [...ordonnances]
                          .sort(
                            (a, b) =>
                              new Date(b.created_at || b.date_prescription || 0) -
                              new Date(a.created_at || a.date_prescription || 0)
                          )
                          .slice(0, 5)
                          .map((ordo, idx) => (
                            <tr key={ordo.id}>
                              <td>
                                <strong>{idx + 1}</strong>
                              </td>
                              <td>
                                <strong>
                                  {(
                                    (ordo.medecin?.user?.prenom || "") +
                                    " " +
                                    (ordo.medecin?.user?.nom || "")
                                  ).trim() || "—"}
                                </strong>
                              </td>
                              <td>
                                {ordo.date_prescription
                                  ? ordo.date_prescription.slice(0, 10)
                                  : ordo.created_at?.slice(0, 10) || "—"}
                              </td>
                              <td>
                                <span
                                  className={`status ${
                                    STATUT_TO_UI[ordo.statut] || "approved"
                                  }`}
                                >
                                  {ordo.statut_label || t.approved}
                                </span>
                              </td>
                              <td>
                                <div className="action-buttons">
                                  <button
                                    className="view-button"
                                    onClick={() => handleViewOrdonnance(ordo)}
                                  >
                                    <Eye size={16} />
                                    {t.viewOrdonnance}
                                  </button>
                                  <button
                                    className="view-button"
                                    onClick={() => fetchPharmaciesDisponibles(ordo.id)}
                                    disabled={loadingPharmaciesDisponibles}
                                  >
                                    <Building2 size={16} />
                                    {language === "ar" ? "إرسال إلى صيدلية" : "Envoyer à une pharmacie"}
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
            </>
          )}

          {/* ============ ORDONNANCES ============ */}
          {activePage === "ordonnances" && (
            <div className="page-card">

              <div className="page-card-header">
                <div>
                  <h2>{t.ordonnances}</h2>
                  <p>{t.receivedOrdonnances}</p>
                </div>
                <FileText size={30} />
              </div>

              <div className="messenger-tabs">
                <button
                  className={ordonnanceFilter === "recues" ? "active" : ""}
                  onClick={() => setOrdonnanceFilter("recues")}
                >
                  {t.receivedOrdonnances}
                </button>
                <button
                  className={ordonnanceFilter === "historique" ? "active" : ""}
                  onClick={() => setOrdonnanceFilter("historique")}
                >
                  {t.ordonnanceHistory}
                </button>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>{t.prescribedBy}</th>
                      <th>{t.date}</th>
                      <th>{t.status}</th>
                      <th>{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
  {ordonnances.length === 0 ? (
    <tr>
      <td colSpan={4}>
        <div className="empty-page">
          <FileText size={45} />
          <h3>{t.noOrdonnances}</h3>
        </div>
      </td>
    </tr>
  ) : (
    (
     ordonnanceFilter === "recues"
  ? ordonnances.filter(
      (ordo) => !ordo.lue_par_patient
    )
  : ordonnances.filter(
      (ordo) => ordo.lue_par_patient
    )
    ).map((ordo) => (
      <tr key={ordo.id}>
        <td>
          <strong>
            {ordo.medecin?.user?.prenom || ""}{" "}
            {ordo.medecin?.user?.nom || ""}
          </strong>
        </td>

        <td>
          {ordo.date_prescription
            ? ordo.date_prescription.slice(0, 10)
            : ordo.created_at?.slice(0, 10) || "—"}
        </td>

        <td>
          <span
            className={`status ${
              STATUT_TO_UI[ordo.statut] || "approved"
            }`}
          >
            {ordo.statut_label || t.approved}
          </span>
        </td>

        <td>
          <div className="action-buttons">
            <button
              className="view-button"
             onClick={() => handleViewOrdonnance(ordo)}
            >
              <Eye size={16} />
              {t.viewOrdonnance}
            </button>
            <button
              className="view-button"
              onClick={() => fetchPharmaciesDisponibles(ordo.id)}
              disabled={loadingPharmaciesDisponibles}
            >
              <Building2 size={16} />
              {language === "ar" ? "إرسال إلى صيدلية" : "Envoyer à une pharmacie"}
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

          {activePage === "traitement" && (
  <div className="page-card">

    <div className="page-card-header">
      <div>
        <h2>💊 Mon traitement</h2>
        <p>Organisez vos prises de médicaments</p>
      </div>

      <button
        className="primary-modal-button"
        onClick={() => {
          setShowTraitementModal(true);
          setEditingTraitement(null);
        }}
      >
        <Plus size={17} />
        Ajouter un médicament
      </button>
    </div>

    {/* Progression du jour */}
    <div className="treatment-progress">
     <strong>
  Progression du jour : {prisesAujourdhui}/{totalPrises} prises
</strong>
    </div>

    {/* Tableau */}
    <div className="treatment-table-container">
      <table className="treatment-table">
        <thead>
          <tr>
            <th>Médicament</th>
            <th>Dosage</th>
            <th>Heure</th>
            <th>Fréquence</th>
            <th>Durée</th>
            <th>Note</th>
            <th>Pris</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {traitements.length === 0 ? (
            <tr>
              <td colSpan="8" className="empty-treatment">
                Aucun médicament ajouté.
              </td>
            </tr>
          ) : (
            traitements.map((traitement) => (
              <tr key={traitement.id}>
                <td>{traitement.medicament}</td>
                <td>{traitement.dosage || "-"}</td>
                <td>{traitement.heure}</td>
                <td>{traitement.frequence || "-"}</td>
                <td>{traitement.duree || "-"}</td>
                <td>{traitement.note || "-"}</td>

                <td>
              <input
  type="checkbox"
  checked={
    Boolean(traitement.pris) &&
    traitement.date_prise === new Date().toISOString().split("T")[0]
  }
  onChange={() => handleTogglePris(traitement)}
/>
                </td>

                <td>
  <div className="treatment-actions">
    <button
      className="edit-button"
      onClick={() => {
        setEditingTraitement(traitement);
        setTraitementForm({
          medicament: traitement.medicament || "",
          dosage: traitement.dosage || "",
          heure: traitement.heure || "",
          frequence: traitement.frequence || "",
          duree: traitement.duree || "",
          note: traitement.note || "",
        });
        setShowTraitementModal(true);
      }}
    >
      Modifier
    </button>

    <button
      className="delete-button"
      onClick={() => handleDeleteTraitement(traitement.id)}
    >
      Supprimer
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


{/* ============ ANALYSES MEDICALES ============ */}
{activePage === "analyses" && (
  <div className="page-card analyses-page">
    <div className="page-card-header">
      <div>
        <h2>Mes analyses médicales</h2>
        <p>Envoyez vos analyses médicales à votre médecin.</p>
      </div>
      <FileText size={30} />
    </div>

    <div className="form-group">
      <label>Choisir un médecin</label>
      <select
        value={selectedDoctorAnalyse}
        onChange={(e) => setSelectedDoctorAnalyse(e.target.value)}
      >
        <option value="">— Choisir un médecin —</option>
        {doctors.map((doctor) => (
          <option
            key={doctor.user_id}
            value={doctor.user_id}
          >
            Dr. {doctor.user?.prenom} {doctor.user?.nom}
            {doctor.specialite ? ` — ${doctor.specialite}` : ""}
          </option>
        ))}
      </select>
    </div>

    <div className="form-group">
      <label>Fichier (PDF ou image, 10 Mo maximum)</label>
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        onChange={(e) => {
          setFichierAnalyse(e.target.files?.[0] || null);
          setAnalyseError("");
          setAnalyseMessage("");
        }}
      />
      {fichierAnalyse && <p>{fichierAnalyse.name}</p>}
    </div>

    {analyseError && <p style={{ color: "red" }}>{analyseError}</p>}
    {analyseMessage && (
      <p style={{ color: "green" }}>{analyseMessage}</p>
    )}

    <button
      className="primary-modal-button"
      onClick={envoyerAnalyse}
      disabled={sendingAnalyse}
    >
      {sendingAnalyse ? "Envoi..." : "Envoyer l’analyse"}
    </button>

    <hr />

    <h2>Historique de mes analyses</h2>

    {loadingAnalyses ? (
      <p>Chargement...</p>
    ) : analyses.length === 0 ? (
      <p>Aucune analyse envoyée pour le moment.</p>
    ) : (
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Fichier</th>
              <th>Médecin</th>
              <th>Date d’envoi</th>
              <th>Statut</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {analyses.map((analyse) => (
              <tr key={analyse.id}>
                <td>{analyse.nom_fichier}</td>
                <td>
                  {analyse.medecin?.user?.prenom || ""}
                  {" "}
                  {analyse.medecin?.user?.nom || ""}
                </td>
                <td>
                  {(analyse.date_envoi || analyse.created_at || "")
                    .slice(0, 10) || "—"}
                </td>
                <td>{analyse.statut || "ENVOYEE"}</td>
                <td>
                  <a
                    href={buildDocumentUrl(analyse.chemin_fichier)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ouvrir
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
)}

{/* ============ MES RENDEZ-VOUS ============ */}
{activePage === "rendezvous" && (
  <div className="page-card">
    <div className="page-card-header">
      <div>
        <h2>Mes rendez-vous</h2>
        <p>Demandez un rendez-vous et suivez la réponse de votre médecin.</p>
      </div>

      <button className="primary-modal-button" onClick={openRdvModal}>
        <Plus size={17} />
        Prendre un rendez-vous
      </button>
    </div>

    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Médecin</th>
            <th>Spécialité</th>
            <th>Mon message</th>
            <th>Date</th>
            <th>Heure</th>
            <th>Réponse</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {loadingRdv ? (
            <tr>
              <td colSpan={7}>
                <div className="empty-page"><p>Chargement...</p></div>
              </td>
            </tr>
          ) : rendezVous.length === 0 ? (
            <tr>
              <td colSpan={7}>
                <div className="empty-page">
                  <Clock size={45} />
                  <h3>Aucun rendez-vous pour le moment.</h3>
                </div>
              </td>
            </tr>
          ) : (
           
rendezVous.map((rdv) => {
  const doctor = doctors.find(
    (d) =>
      Number(d.user_id) === Number(rdv.medecin_id)
  );

  const user = doctor?.user || rdv.medecin?.user;

  const uiStatus = STATUT_TO_UI[rdv.statut] || "pending";

  return (
    <tr key={rdv.id}>
      {/* Médecin */}
      <td>
        <strong>
          Dr. {user?.prenom || ""} {user?.nom || ""}
        </strong>
      </td>

      {/* Spécialité */}
      <td>
        {doctor?.specialite || rdv.medecin?.specialite || "—"}
      </td>

      {/* Mon message */}
      <td>{rdv.motif || "—"}</td>

      {/* Date */}
      <td>
        {rdv.date_rdv
          ? String(rdv.date_rdv).slice(0, 10)
          : "—"}
      </td>

      {/* Heure */}
      <td>
        {rdv.heure_rdv
          ? String(rdv.heure_rdv).slice(0, 5)
          : "—"}
      </td>

     {/* Réponse */}
<td>
  {rdv.statut === "PROPOSE" && (
    <div style={{ display: "flex", gap: "8px" }}>
      <button
        className="accept-button"
        onClick={() => handleRdvReponse(rdv)}
      >
        <Check size={16} />
        Confirmer
      </button>

      <button
        className="cancel-button"
        onClick={() => handleRdvAnnuler(rdv)}
      >
        Annuler
      </button>
    </div>
  )}

  {rdv.statut === "CONFIRME" && (
    <span>Rendez-vous accepté</span>
  )}

  {rdv.statut === "REFUSE" && (
    <span>Demande refusée</span>
  )}

  {rdv.statut === "ANNULE" && (
    <span>Rendez-vous annulé</span>
  )}

  {rdv.statut === "EN_ATTENTE" && (
    <span>—</span>
  )}
</td>

      {/* Statut */}
      <td>
        <span className={`status ${uiStatus}`}>
          {rdv.statut === "EN_ATTENTE"
            ? "En attente du médecin"
            : rdv.statut === "PROPOSE"
            ? "En attente de votre confirmation"
            : rdv.statut === "CONFIRME"
            ? "Rendez-vous confirmé"
            : rdv.statut === "REFUSE"
            ? "Refusé par le médecin"
            : rdv.statut === "ANNULE"
            ? "Annulé"
            : rdv.statut}
        </span>
      </td>
    </tr>
  );
})

          )}
        </tbody>
      </table>
    </div>
  </div>
)}


          {/* ============ PHARMACIES ============ */}
          {activePage === "pharmacies" && (
  <PatientLocationPage
    language={language}
    onSaved={(pos) => setPatientLocation({ latitude: pos.lat, longitude: pos.lng })}
  />
)}

         

          {/* ============ RECOMMANDATION MEDECIN ============ */}
          {activePage === "recommandation" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.recommandation}</h2>
                  <p>{t.myRequests}</p>
                </div>
                <button
                  className="primary-modal-button"
                  onClick={() => setShowRecommendationModal(true)}
                >
                  <Stethoscope size={17} />
                  {t.newRecommendationRequest}
                </button>
              </div>

              <div className="request-list">
               {messageRequests.length === 0 ? (
                  <div className="empty-page">
                    <Stethoscope size={55} />
                    <h3>{t.noRequests}</h3>
                  </div>
                ) : (
                  messageRequests.map((req) => {
                    const doctor = doctors.find(
  (d) => Number(d.user_id) === Number(req.destinataire_id)
);
                    const uiStatus = STATUT_TO_UI[req.statut] || "pending";
                    return (
                      <div className="request-item" key={req.id}>
                        <div className="request-item-top">
                          <strong>
  Dr. {doctor?.user?.prenom} {doctor?.user?.nom}
</strong>
                         <span className={`status ${uiStatus}`}>
  {req.statut === "EN_ATTENTE"
    ? "Demande envoyée"
    : req.statut === "ACCEPTEE"
    ? "Demande acceptée"
    : "Demande refusée"}
</span>
                        </div>
                        <p className="request-motif">{req.motif}</p>
                        {req.reponse && (
                          <div className="request-response">
                            <small>{t.doctorResponse}</small>
                            <p>{req.reponse}</p>
                          </div>
                          
                        )}
                        {req.statut === "REFUSEE" && (
  <button
    className="primary-modal-button"
    onClick={() => {
      setRecommendationDraft({
        medecin_id: req.destinataire_id,
        motif: req.motif || "",
      });
      setShowRecommendationModal(true);
    }}
  >
    Renvoyer la demande
  </button>
)}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
          {/* ============ PAIEMENTS ============ */}
          {activePage === "paiements" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.payments}</h2>
                  <p>{t.paymentsDesc}</p>
                </div>
                <button
                  className="primary-modal-button"
                  onClick={fetchDemandesPharmacie}
                  disabled={loadingPaiements}
                >
                  <RefreshCw size={17} />
                </button>
              </div>

              <div className="request-list">
                {loadingPaiements ? (
                  <div className="empty-page">
                    <p>...</p>
                  </div>
                ) : paiements.length === 0 ? (
                  <div className="empty-page">
                    <Wallet size={55} />
                    <h3>{t.noPayments}</h3>
                  </div>
                ) : (
                  paiements.map((d) => {
                    const uiStatus = STATUT_TO_UI[d.statut] || "pending";
                    const pharmacieNom =
                      d.pharmacie?.nom || d.pharmacie_nom || "—";

                    return (
                      <div className="request-item" key={d.id}>
                        <div className="request-item-top">
                          <strong>
                            <Landmark
                              size={18}
                              style={{ verticalAlign: -3, marginInlineEnd: 6 }}
                            />
                            {t.requestNumber} #{d.id}
                          </strong>
                          <span className={`status ${uiStatus}`}>
                            {paiementStatusLabel(d.statut)}
                          </span>
                        </div>

                        <div className="profile-details" style={{ marginTop: 14 }}>
                          <div>
                            <span>{t.pharmacyLabel}</span>
                            <strong>{pharmacieNom}</strong>
                          </div>
                          <div>
                            <span>{t.paymentAmount}</span>
                            <strong style={{ fontSize: 20 }}>
                              {Number(d.montant_total).toFixed(2)} DA
                            </strong>
                          </div>
                          <div>
                            <span>{t.accountHolder}</span>
                            <strong>{d.titulaire_ccp}</strong>
                          </div>
                          <div>
                            <span>{t.ccpAccount}</span>
                            <strong>{d.compte_ccp}</strong>
                          </div>
                          {d.instructions_paiement &&
                            String(d.instructions_paiement).trim() !== "" && (
                              <div>
                                <span>{t.paymentInstructions}</span>
                                <strong>{d.instructions_paiement}</strong>
                              </div>
                            )}
                        </div>

                        {d.statut === "ACCEPTEE" && (
                          <a
                            className="primary-modal-button"
                            href="https://eccp.poste.dz/"
                            target="_blank"
                            rel="noreferrer"
                            style={{ marginTop: 6 }}
                          >
                            <ExternalLink size={16} />
                            {t.payViaEccp}
                          </a>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
          {/* ============ MESSAGERIE ============ */}
          {activePage === "messagerie" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.messagerie}</h2>
                  <p>{t.overview}</p>
                </div>
                <MessageSquare size={30} />
              </div>

              
            

              {/* ---- MEDECINS ---- */}
            {messengerTab === "medecins" && (
  <>
    <div className="section-title">
      <h2 style={{ fontSize: 18 }}>{t.messengerDoctors}</h2>
    </div>

    <div className="documents-grid">
      {messageRequests.filter((req) => req.statut === "ACCEPTEE").length === 0 ? (
        <div className="empty-page">
          <Stethoscope size={45} />
          <h3>{t.noDoctorsFound}</h3>
        </div>
      ) : (
        messageRequests
          .filter((req) => req.statut === "ACCEPTEE")
          .map((req) => {
            const doctor = doctors.find(
              (d) => d.user_id === req.destinataire_id
            );

            if (!doctor) return null;

            return (
              <div className="document-card" key={req.id}>
                <div className="document-icon">
                  <Stethoscope size={28} />
                </div>

                <div className="document-info">
                  <strong>
                    Dr. {doctor.user?.prenom} {doctor.user?.nom}
                  </strong>

                  <span>{doctor.specialite}</span>

                  <span
                    className="status approved"
                    style={{ marginTop: 6 }}
                  >
                    {t.requestAccepted}
                  </span>
                </div>

                <div className="document-actions">
                  <button
                    className="accept-button"
                    onClick={() =>
  openChat({
    type: "medecin",
    id: doctor.user_id,
    name: `${doctor.user?.prenom} ${doctor.user?.nom}`,
    photo: doctor.user?.photo,
    conversationId: req.conversation_id,
  })
}
                  >
                    <MessageSquare size={16} />
                    {t.openChat}
                  </button>
                </div>
              </div>
            );
          })
      )}
    </div>
  </>
)}

              
            </div>
          )}
        </section>
      </main>

      {/* ================= CHATBOT FAB ================= */}
      <button className="chatbot-fab" onClick={openChatbot}>
        <Bot size={26} />
      </button>

      {/* ================= CHATBOT PANEL ================= */}
      {showChatbot && (
  <div className="chatbot-panel">
    <div className="chatbot-panel-header">
      <div className="chatbot-panel-title">
        <Bot size={18} />
        <strong>{t.chatbotTitle}</strong>
      </div>

      <button
        className="modal-close small"
        onClick={() => setShowChatbot(false)}
      >
        <X size={16} />
      </button>
    </div>

    <div className="chat-window">
      {chatbotMessages.map((msg, index) => (
        <div
          key={index}
          className={`chat-bubble ${
            msg.role === "user" ? "sent" : "received"
          }`}
        >
          <div className="chat-message-content">
            {msg.content.split("\n").map((line, i) => (
              <div key={i}>{line || "\u00A0"}</div>
            ))}
          </div>
        </div>
      ))}

      {chatbotLoading && (
        <div className="chat-bubble received">
          <div className="chat-typing">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      )}

      <div ref={chatEndRef} />
    </div>

    <div className="chat-input-row">
      <input
        type="text"
        placeholder={t.chatbotPlaceholder}
        value={chatbotInput}
        onChange={(e) => setChatbotInput(e.target.value)}
        onKeyDown={(e) =>
          e.key === "Enter" && sendChatbotMessage()
        }
      />

      <button onClick={sendChatbotMessage}>
        <Send size={17} />
      </button>
    </div>
  </div>
)}

      {/* ================= PROFILE MODAL ================= */}
      {showProfile && (
        <div className="modal-overlay" onClick={() => setShowProfile(false)}>
          <div className="modal profile-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowProfile(false)}>
              <X size={20} />
            </button>

            <div className="profile-large-avatar-wrapper">
              <div className="profile-large-avatar">
                {profileDraft.photo ? (
                  <img src={profileDraft.photo} alt={profileDraft.name} />
                ) : (
                  (profileDraft.name || "P").charAt(0).toUpperCase()
                )}
              </div>
              {editingProfile && (
                <label className="photo-upload-button">
                  <Camera size={14} />
                  <input type="file" accept="image/*" onChange={handlePhotoChange} hidden />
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
                <h2>{patientProfile.name || "Patient"}</h2>
                <p className="profile-role">Patient SinLink</p>

                <div className="profile-details">
                  <div>
                    <span>{t.fullName}</span>
                    <strong>{patientProfile.name || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.emailAddress}</span>
                    <strong>{patientProfile.email || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.phoneNumber}</span>
                    <strong>{patientProfile.telephone || "—"}</strong>
                  </div>
                </div>

                <button
                  className="primary-modal-button"
                  onClick={() => {
                    setProfileDraft({ ...patientProfile, photoFile: null });
                    setProfileMessage("");
                    setProfileError("");
                    setEditingProfile(true);
                  }}
                >
                  <UserCircle size={18} />
                  {t.editProfile}
                </button>

                <button
                  className="primary-modal-button secondary"
                  onClick={() => {
                    setShowProfile(false);
                    setShowPassword(true);
                  }}
                >
                  <Lock size={18} />
                  {t.changePassword}
                </button>
              </>
            ) : (
              <form onSubmit={handleProfileSave}>
                <div className="form-group">
                  <label>{t.fullName}</label>
                  <input
                    type="text"
                    value={profileDraft.name}
                    onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>{t.emailAddress}</label>
                  <input
                    type="email"
                    value={profileDraft.email}
                    onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>{t.phoneNumber}</label>
                  <input
                    type="tel"
                    value={profileDraft.telephone}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, telephone: e.target.value })
                    }
                  />
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    disabled={profileLoading}
                    onClick={() => {
                      setProfileDraft({ ...patientProfile, photoFile: null });
                      setEditingProfile(false);
                      setProfileError("");
                      setProfileMessage("");
                    }}
                  >
                    {t.cancel}
                  </button>
                  <button type="submit" className="primary-modal-button" disabled={profileLoading}>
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
          <div className="modal settings-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowSettings(false)}>
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Settings size={26} />
            </div>

            <h2>{t.settings}</h2>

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
          </div>
        </div>
      )}

      {/* ================= PASSWORD MODAL ================= */}
      {showPassword && (
        <div className="modal-overlay" onClick={() => setShowPassword(false)}>
          <div className="modal password-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowPassword(false)}>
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
                    setPasswordData({ ...passwordData, current_password: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>{t.newPassword}</label>
                <input
                  type="password"
                  value={passwordData.password}
                  onChange={(e) => setPasswordData({ ...passwordData, password: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>{t.confirmPassword}</label>
                <input
                  type="password"
                  value={passwordData.password_confirmation}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, password_confirmation: e.target.value })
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
                <button type="button" className="cancel-button" onClick={() => setShowPassword(false)}>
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

      {/* ================= ORDONNANCE VIEW MODAL ================= */}
    {selectedOrdonnance && (
  <div
    className="modal-overlay"
   onClick={() => {
  setSelectedOrdonnance(null);
  setPharmaciesDisponibles([]);
  setShowPharmaciesDisponibles(false);
}}
  >
    <div
      className="modal pdf-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="pdf-modal-header">
        <div>
          <h2>{t.pdfPreview}</h2>

          <p>
            Dr.{" "}
            {selectedOrdonnance.medecin?.user?.prenom || ""}{" "}
            {selectedOrdonnance.medecin?.user?.nom || ""}
          </p>

          <p>
            <strong>Code :</strong>{" "}
            {selectedOrdonnance.code_ordonnance || "—"}
          </p>

          <p>
            <strong>Date :</strong>{" "}
            {selectedOrdonnance.date_prescription
              ? selectedOrdonnance.date_prescription.slice(0, 10)
              : "—"}
          </p>
        </div>

        <button
          className="modal-close"
         onClick={() => {
  setSelectedOrdonnance(null);
  setPharmaciesDisponibles([]);
  setShowPharmaciesDisponibles(false);
}}
        >
          <X size={20} />
        </button>
      </div>

      <div className="pdf-container">
        <OrdonnanceDocument
          medecin={{
            name: selectedOrdonnance.medecin?.user
              ? `${selectedOrdonnance.medecin.user.prenom || ""} ${selectedOrdonnance.medecin.user.nom || ""}`.trim()
              : "Médecin",
            specialite: selectedOrdonnance.medecin?.specialite,
            adresse: selectedOrdonnance.medecin?.adresse_clinique || selectedOrdonnance.medecin?.user?.adresse,
            telephone: selectedOrdonnance.medecin?.telephone_professionnel || selectedOrdonnance.medecin?.user?.telephone,
            email: selectedOrdonnance.medecin?.user?.email,
            signature: selectedOrdonnance.signature_snapshot_path
              ? buildDocumentUrl(selectedOrdonnance.signature_snapshot_path)
              : selectedOrdonnance.medecin?.signature_path
              ? buildDocumentUrl(selectedOrdonnance.medecin.signature_path)
              : null,
            cachet: selectedOrdonnance.cachet_snapshot_path
              ? buildDocumentUrl(selectedOrdonnance.cachet_snapshot_path)
              : selectedOrdonnance.medecin?.cachet_path
              ? buildDocumentUrl(selectedOrdonnance.medecin.cachet_path)
              : null,
          }}
          patient={{
            nom: selectedOrdonnance.patient?.user?.nom || selectedOrdonnance.patient?.nom || JSON.parse(sessionStorage.getItem("user") || localStorage.getItem("user") || "{}").nom,
            prenom: selectedOrdonnance.patient?.user?.prenom || selectedOrdonnance.patient?.prenom || JSON.parse(sessionStorage.getItem("user") || localStorage.getItem("user") || "{}").prenom,
            age: null,
          }}
          ordonnance={{
            code: selectedOrdonnance.code_ordonnance,
            date: selectedOrdonnance.date_prescription,
            lignes: (selectedOrdonnance.lignes || []).map((l) => ({
              nom: l.medicament?.nom,
              dosage: l.medicament?.dosage,
              forme: l.medicament?.forme,
              posologie: l.frequence,
              duree: l.duree,
              nombre_boites: l.nombre_boites,
            })),
          }}
        />

        <div style={{ marginTop: "20px" }}>
          <button
            className="primary-modal-button"
            onClick={() =>
              fetchPharmaciesDisponibles(selectedOrdonnance.id)
            }
            disabled={loadingPharmaciesDisponibles}
          >
            {loadingPharmaciesDisponibles
              ? "Recherche..."
              : "Voir les pharmacies disponibles"}
          </button>
        </div>
      </div>
    </div>
  </div>
)}

{/* ================= PHARMACIES DISPONIBLES MODAL ================= */}
{showPharmaciesDisponibles && (
  <div
    className="modal-overlay"
    onClick={() => {
      setShowPharmaciesDisponibles(false);
      setPharmaciesDisponibles([]);
    }}
  >
    <div
      className="modal"
      style={{
        width: "90%",
        maxWidth: "800px",
        maxHeight: "85vh",
        overflowY: "auto",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="modal-close"
        onClick={() => {
          setShowPharmaciesDisponibles(false);
          setPharmaciesDisponibles([]);
        }}
      >
        <X size={20} />
      </button>

      <h2>Pharmacies disponibles</h2>

      {loadingPharmaciesDisponibles ? (
        <div className="empty-page">
          <p>Recherche des pharmacies...</p>
        </div>
      ) : pharmaciesDisponibles.length === 0 ? (
        <div className="empty-page">
          <p>Aucune pharmacie disponible.</p>
        </div>
      ) : (
        pharmaciesDisponibles.map((pharmacy) => (
          <div
            key={pharmacy.id}
            style={{
              marginTop: "15px",
              padding: "18px",
              border: "1px solid #ddd",
              borderRadius: "12px",
              background: "#fff",
              color: "#222",
            }}
          >
            <h3>{pharmacy.nom}</h3>

            <p>
              <strong>
                {pharmacy.medicaments_disponibles}/
                {pharmacy.total_medicaments}
              </strong>{" "}
              médicaments disponibles
            </p>

            <p>📍 {pharmacy.adresse}</p>

{pharmacy.distance_km !== null &&
 pharmacy.distance_km !== undefined && (
  <p>📏 Distance : {pharmacy.distance_km} km</p>
)}

           {pharmacy.telephone && (
  <p>📞 {pharmacy.telephone}</p>
)}

{pharmacy.statut_demande === "EN_ATTENTE" ? (
  <button
    className="primary-modal-button"
    disabled
  >
    Votre demande a déjà été envoyée
  </button>
) : pharmacy.statut_demande === "ACCEPTEE" ? (
  <button
    className="primary-modal-button"
    disabled
  >
    Demande acceptée
  </button>
  ) : pharmacy.statut_demande === "EN_PREPARATION" ? (
  <button
    className="primary-modal-button"
    disabled
  >
    Demande en préparation
  </button>
) : pharmacy.statut_demande === "PRETE" ? (
  <button
    className="primary-modal-button"
    disabled
  >
    Demande prête
  </button>
) : pharmacy.statut_demande === "REFUSEE" ? (
  <button
    className="primary-modal-button"
    onClick={() => handleDemandePreparation(pharmacy.id)}
  >
    Renvoyer la demande
  </button>
) : (
  <button
    className="primary-modal-button"
    onClick={() => handleDemandePreparation(pharmacy.id)}
  >
    Demander la préparation
  </button>
)}
          </div>
        ))
      )}
   
    </div>
     
  </div>
)}

      {/* ================= RECOMMENDATION MODAL ================= */}
      {showRecommendationModal && (
        <div className="modal-overlay" onClick={() => setShowRecommendationModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowRecommendationModal(false)}>
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Stethoscope size={26} />
            </div>

            <h2>{t.newRecommendationRequest}</h2>

            <form onSubmit={submitRecommendationRequest}>
              <div className="form-group">
                <label>{t.chooseDoctor}</label>
                <select
                  value={recommendationDraft.medecin_id}
                  onChange={(e) =>
                    setRecommendationDraft({ ...recommendationDraft, medecin_id: e.target.value })
                  }
                  className="select-input"
                  required
                >
                  <option value="">—</option>
              {doctorsWithDistance.map((doctor) => (
  <option key={doctor.user_id} value={doctor.user_id}>
    Dr. {doctor.user?.prenom} {doctor.user?.nom}
    {doctor.distance !== null
      ? ` — ${doctor.distance.toFixed(1)} km`
      : ""}
  </option>
))}
                </select>
              </div>

              <div className="form-group">
                <label>{t.reasonForContact}</label>
                <textarea
                  className="textarea-input"
                  rows={4}
                  placeholder={t.reasonPlaceholder}
                  value={recommendationDraft.motif}
                  onChange={(e) =>
                    setRecommendationDraft({ ...recommendationDraft, motif: e.target.value })
                  }
                  required
                />
              </div>

              {recommendationError && (
                <div className="error-message">
                  <AlertCircle size={17} />
                  {recommendationError}
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowRecommendationModal(false)}
                >
                  {t.cancel}
                </button>
                <button type="submit" className="primary-modal-button">
                  <Send size={17} />
                  {t.sendRequest}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MESSAGE REQUEST MODAL (PATIENT -> MEDECIN) ================= */}
      {showMessageRequestModal && messageRequestTarget && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowMessageRequestModal(false);
            setMessageRequestTarget(null);
          }}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => {
                setShowMessageRequestModal(false);
                setMessageRequestTarget(null);
              }}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Send size={26} />
            </div>

            <h2>{t.sendMessageRequest}</h2>
            <p className="profile-role">
              Dr. {messageRequestTarget.user?.prenom} {messageRequestTarget.user?.nom}
            </p>

            <div className="form-group">
              <label>{t.reasonForContact}</label>
              <textarea
                className="textarea-input"
                rows={4}
                placeholder={t.reasonPlaceholder}
                value={messageRequestMotif}
                onChange={(e) => setMessageRequestMotif(e.target.value)}
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => {
                  setShowMessageRequestModal(false);
                  setMessageRequestTarget(null);
                }}
              >
                {t.cancel}
              </button>
              <button
                type="button"
                className="primary-modal-button"
                onClick={sendMessageRequestToDoctor}
              >
                <Send size={17} />
                {t.sendTheRequest}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CHAT THREAD MODAL ================= */}
      {activeChat && (

        <div className="modal-overlay" onClick={() => setActiveChat(null)}>
          <div className="modal chat-modal" onClick={(e) => e.stopPropagation()}>
           
     <div className="chat-header">
  <div className="chat-header-user">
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

    <div className="chat-user-info">
      <h3>{activeChat.name}</h3>
      <span>Médecin</span>
    </div>
  </div>

  <div className="chat-header-actions">
  <button
    className="chat-options-button"
    onClick={() => setShowChatOptions(!showChatOptions)}
  >
    <MoreVertical size={20} />
  </button>
{showChatOptions && (
  <div className="chat-options-menu">
    <button
      onClick={() => {
        setShowDoctorProfile(true);
        setShowChatOptions(false);
      }}
    >
      <User size={16} />
      Voir le profil du médecin
    </button>
  </div>
)}

  <button
    className="modal-close"
    onClick={() => setActiveChat(null)}
  >
    <X size={20} />
  </button>
</div>
</div>
            <div className="chat-window large">
              {chatMessages.length === 0 ? (
                <div className="empty-page" style={{ minHeight: 150 }}>
                  <MessageSquare size={40} />
                </div>
              ) : (
    chatMessages.map((msg) => {
 const currentUser = JSON.parse(sessionStorage.getItem("user") || localStorage.getItem("user"));
const isMine =
  Number(msg.expediteur_id) === Number(currentUser?.id);

  console.log(
    "MESSAGE:",
    msg.contenu,
    "expediteur:",
    msg.expediteur_id,
    "currentUser:",
    currentUser?.id,
    "isMine:",
    isMine
  );
const chatWindow = document.querySelector(".chat-window.large");

console.log("CHAT WINDOW:", {
  display: chatWindow
    ? window.getComputedStyle(chatWindow).display
    : null,
  flexDirection: chatWindow
    ? window.getComputedStyle(chatWindow).flexDirection
    : null,
  alignItems: chatWindow
    ? window.getComputedStyle(chatWindow).alignItems
    : null,
  direction: chatWindow
    ? window.getComputedStyle(chatWindow).direction
    : null,
});

console.log("MESSAGE TEST:", {
  contenu: msg.contenu,
  isMine,
});

  return (
<div
  key={msg.id}
  style={{
    alignSelf: isMine ? "flex-end" : "flex-start",
    width: "fit-content",
    maxWidth: "75%",
    padding: "10px 14px",
    borderRadius: "14px",
    background: isMine ? "green" : "white",
    color: isMine ? "white" : "black",
    border: isMine ? "none" : "1px solid gray",
  }}
>
  {msg.contenu}
</div>
  );
})
)}

{chatError && (
  <div
    style={{
      color: "#dc2626",
      background: "#fef2f2",
      padding: "8px 12px",
      borderRadius: "8px",
      fontSize: "13px",
      alignSelf: "flex-end",
      maxWidth: "85%",
      marginTop: "6px",
    }}
  >
    {chatError}
  </div>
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
      

      {/* ================= MAP MODAL ================= */}
      {showMapModal && mapModalData && (
        <div className="modal-overlay" onClick={() => setShowMapModal(false)}>
          <div className="modal map-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowMapModal(false)}>
              <X size={20} />
            </button>

            <h2>{t.location}</h2>
            <p className="map-modal-hint">
              <Search size={13} />
              {t.mapVerifyHint}
            </p>

            <div className="map-search-bar">
              <MapPin size={16} />
              <input
                type="text"
                readOnly
                value={
                  mapModalData.name
                    ? `${mapModalData.name}${
                        mapModalData.address ? " — " + mapModalData.address : ""
                      }`
                    : mapModalData.query
                }
              />
            </div>

            <div className="embedded-map-container">
              <iframe
                title="map-preview"
                src={`https://www.google.com/maps?q=${encodeURIComponent(
                  mapModalData.query
                )}&output=embed`}
                loading="lazy"
              />
            </div>

            <a
              className="primary-modal-button full-map-link"
              href={`https://www.google.com/maps?q=${encodeURIComponent(mapModalData.query)}`}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={16} />
              {t.openMap}
            </a>
          </div>
        </div>
      )}
      {showTraitementModal && (
  <div
    className="modal-overlay"
    onClick={() => setShowTraitementModal(false)}
  >
    <div
      className="modal"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="modal-close"
        onClick={() => setShowTraitementModal(false)}
      >
        <X size={20} />
      </button>

      <div className="modal-icon">
        <Pill size={26} />
      </div>

      <h2>
        {editingTraitement
          ? "Modifier le médicament"
          : "Ajouter un médicament"}
      </h2>

    <form
  className="treatment-modal-form"
  onSubmit={handleSaveTraitement}
>
      <input
  type="text"
  className="text-input"
  placeholder="Nom du médicament"
  value={traitementForm.medicament}
  onChange={(e) =>
    setTraitementForm({
      ...traitementForm,
      medicament: e.target.value,
    })
  }
/>

       <input
  type="text"
  className="text-input"
  placeholder="Ex: 500 mg"
  value={traitementForm.dosage}
  onChange={(e) =>
    setTraitementForm({
      ...traitementForm,
      dosage: e.target.value,
    })
  }
/>

       <input
  type="time"
  className="text-input"
  value={traitementForm.heure}
  onChange={(e) =>
    setTraitementForm({
      ...traitementForm,
      heure: e.target.value,
    })
  }
/>



       <input
  type="text"
  className="text-input"
  placeholder="Ex: 2 fois par jour"
  value={traitementForm.frequence}
  onChange={(e) =>
    setTraitementForm({
      ...traitementForm,
      frequence: e.target.value,
    })
  }
/>

        <input
  type="text"
  className="text-input"
  placeholder="Ex: 7 jours"
  value={traitementForm.duree}
  onChange={(e) =>
    setTraitementForm({
      ...traitementForm,
      duree: e.target.value,
    })
  }
/>

        <textarea
  className="textarea-input"
  rows={3}
  placeholder="Ex: Après le repas"
  value={traitementForm.note}
  onChange={(e) =>
    setTraitementForm({
      ...traitementForm,
      note: e.target.value,
    })
  }
/>

        <div className="modal-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => setShowTraitementModal(false)}
          >
            Annuler
          </button>

          <button
            type="submit"
            className="primary-modal-button"
          >
            <Save size={17} />
            {editingTraitement ? "Modifier" : "Ajouter"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}

      {/* ================= RENDEZ-VOUS MODAL ================= */}
      {showRdvModal && (
        <div className="modal-overlay" onClick={() => setShowRdvModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowRdvModal(false)}>
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Clock size={26} />
            </div>

            <h2>Prendre un rendez-vous</h2>

            <form onSubmit={submitRendezVous}>
              {/* 1) Spécialité */}
              <div className="form-group">
                <label>Spécialité</label>
                <select
                  className="select-input"
                  value={rdvSpecialite}
                  onChange={(e) => {
                    setRdvSpecialite(e.target.value);
                    setRdvMedecinId("");
                    setRdvMessage("");
                  }}
                >
                  <option value="">— Choisir une spécialité —</option>
                  {specialitesList.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2) Médecins de cette spécialité */}
              {rdvSpecialite && (
                <div className="form-group">
                  <label>Médecin</label>
                  <select
                    className="select-input"
                    value={rdvMedecinId}
                    onChange={(e) => handleRdvDoctorChange(e.target.value)}
                  >
                    <option value="">— Choisir un médecin —</option>
                    {doctorsBySpecialite.map((doctor) => (
  <option key={doctor.user_id} value={doctor.user_id}>
    Dr. {doctor.user?.prenom} {doctor.user?.nom}
    {doctor.distance != null
      ? ` — ${doctor.distance.toFixed(1)} km`
      : ""}
  </option>
))}
                  </select>
                </div>
              )}

              {/* 3) Message */}
              {rdvMedecinId && (
                <div className="form-group">
                  <label>Message</label>
                  <textarea
                    className="textarea-input"
                    rows={5}
                    value={rdvMessage}
                    onChange={(e) => setRdvMessage(e.target.value)}
                  />
                </div>
              )}

              {rdvError && (
                <div className="error-message">
                  <AlertCircle size={17} />
                  {rdvError}
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowRdvModal(false)}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="primary-modal-button"
                  disabled={rdvSending || !rdvMedecinId}
                >
                  <Send size={17} />
                  {rdvSending ? "Envoi..." : "Envoyer la demande"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientDashboard;