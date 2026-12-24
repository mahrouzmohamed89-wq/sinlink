import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

import {
  LayoutDashboard,
  Package,
  FileText,
  Inbox,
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
  Clock,
  ShieldCheck,
  Plus,
  Trash2,
  QrCode,
  Printer,
  Pencil,
  MapPin,
  PackageX,
  PackageCheck,
  AlertTriangle,
  Filter,
  Banknote,
  Landmark,
} from "lucide-react";

import "./Pharmaciendashboard.css";
import API_URL, { STORAGE_URL } from "../../config/api";

const FRONTEND_URL = window.location.origin;
/* NOTE: routes plausibles côté Laravel, à adapter aux vraies routes.

   GET  /pharmacien/profile
   POST /pharmacien/profile              (multipart, _method=PUT)
   PUT  /pharmacien/password

   GET    /pharmacien/stock
   POST   /pharmacien/stock              { medicament_id, nom, dosage, quantite, seuil_minimum }
   PUT    /pharmacien/stock/{id}         { quantite, seuil_minimum }
   DELETE /pharmacien/stock/{id}
   GET    /medicaments?search=...        (autocomplete partagée avec le médecin)

   GET /pharmacien/ordonnances           -> ordonnances reçues (demandes acceptées)
   GET /pharmacien/demandes              -> demandes de patients en attente de réponse
   PUT /pharmacien/demandes/{id}         { statut: 'ACCEPTEE' | 'REFUSEE' }
*/

const STATUT_TO_UI = {
  EN_ATTENTE: "pending",
  ACCEPTEE: "approved",
  ACCEPTE: "approved",
  PAYE: "paid",
  REFUSEE: "rejected",
  REFUSE: "rejected",
  EN_PREPARATION: "preparing",
  PRETE: "ready",
};

const buildDocumentUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${STORAGE_URL}/${path}`;
};


const emptyStockItem = () => ({
  id: null,
  medicament_id: "",
  nom: "",
  dosage: "",
  forme: "",
  quantite: 0,
  seuil_minimum: 10,
  prix: 0,
});

const getStockStatus = (item) => {
  const quantite = Number(item.quantite) || 0;
  const seuil = Number(item.seuil_minimum) || 0;
  if (quantite <= 0) return "rupture";
  if (quantite <= seuil) return "faible";
  return "disponible";
};

function PharmacienDashboard() {
  /* ================= GENERAL ================= */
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
  const [showStockModal, setShowStockModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(null); // ordonnance object
  const [showOrdonnanceViewModal, setShowOrdonnanceViewModal] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(null); // demande object

  /* ================= NOTIFICATIONS ================= */
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  /* ================= PROFILE ================= */
  const [pharmacienProfile, setPharmacienProfile] = useState({
    id: null,
    nom: "",
    prenom: "",
    name: "",
    email: "",
    telephone: "",
    photo: null,
    pharmacie: {
      nom: "",
      adresse: "",
      telephone: "",
      horaires: "",
      latitude: null,
      longitude: null,
    },
  });
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({
    id: null,
    name: "",
    prenom: "",
    email: "",
    telephone: "",
    photo: null,
    photoFile: null,
    pharmacie_nom: "",
    pharmacie_adresse: "",
    pharmacie_telephone: "",
    pharmacie_horaires: "",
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

  /* ================= STOCK ================= */
  const [stock, setStock] = useState([]);
  const [stockSearch, setStockSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all"); // all | disponible | faible | rupture
  const [stockDraft, setStockDraft] = useState(emptyStockItem());
  const [stockSaving, setStockSaving] = useState(false);
  const [stockError, setStockError] = useState("");
  const [medicamentSuggestions, setMedicamentSuggestions] = useState([]);
  const [searchingMedicaments, setSearchingMedicaments] = useState(false);
  const [showMedicamentSuggestions, setShowMedicamentSuggestions] = useState(false);


  /* ================= ORDONNANCES REÇUES ================= */
  const [ordonnances, setOrdonnances] = useState([]);
  const [ordonnanceSearch, setOrdonnanceSearch] = useState("");

  const [bonDelivrance, setBonDelivrance] = useState(null);
const [loadingBon, setLoadingBon] = useState(false);
const [showDelivranceModal, setShowDelivranceModal] = useState(false);
const [delivranceLignes, setDelivranceLignes] = useState([]);
const [savingDelivrance, setSavingDelivrance] = useState(false);

const [showBonModal, setShowBonModal] = useState(false);

  /* ================= DEMANDES ================= */
  const [demandes, setDemandes] = useState([]);

  /* ================= PAIEMENT (CCP) ================= */
  const [showPaiementModal, setShowPaiementModal] = useState(null); // demande
  const [paiementMontant, setPaiementMontant] = useState(null);
  const [paiementDraft, setPaiementDraft] = useState({
    titulaire_ccp: "",
    compte_ccp: "",
    instructions_paiement: "",
  });
  const [paiementSaving, setPaiementSaving] = useState(false);
  const [paiementError, setPaiementError] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);
const [gpsMessage, setGpsMessage] = useState("");
  /* =========================================================
     TRANSLATIONS
  ========================================================= */

  const translations = {
    fr: {
      pharmacienSpace: "ESPACE PHARMACIEN",
      menuSection: "MON ESPACE",
      dashboard: "Tableau de bord",
      stock: "Mon stock",
      ordonnances: "Ordonnances",
      demandes: "Demandes",
      notifications: "Notifications",
      profile: "Mon profil",
      settings: "Paramètres",
      logout: "Déconnexion",
      changePassword: "Modifier le mot de passe",

      welcome: "Bienvenue dans votre espace pharmacien",
      overview: "Gérez votre stock, vos ordonnances et vos demandes",

      totalStock: "Médicaments en stock",
      totalOrdonnances: "Ordonnances reçues",
      totalPending: "Demandes en attente",
      totalLowStock: "Stock faible",

      quickActions: "Actions rapides",
      addMedicament: "Ajouter un médicament",
      viewStock: "Voir mon stock",
      viewOrdonnances: "Voir les ordonnances",
      viewDemandes: "Voir les demandes",

      stockDesc: "Gérez la disponibilité de vos médicaments en temps réel.",
      searchMedicamentPlaceholder: "Rechercher un médicament...",
      search: "Rechercher",
      filterAll: "Tous",
      filterDisponible: "Disponible",
      filterFaible: "Stock faible",
      filterRupture: "Rupture",
      colMedicament: "Médicament",
      colDosage: "Dosage",
      colQuantite: "Quantité",
      colSeuil: "Seuil minimum",
      colStatut: "Statut",
      colActions: "Actions",
      noStock: "Aucun médicament dans votre stock pour le moment.",
      statDisponible: "Disponible",
      statFaible: "Stock faible",
      statRupture: "Rupture",

      newStockTitle: "Ajouter un médicament",
      editStockTitle: "Modifier le stock",
      medicamentName: "Nom du médicament",
      dosage: "Dosage",
      quantite: "Quantité",
      seuilMinimum: "Seuil minimum",
      seuilHint: "Une alerte sera déclenchée quand la quantité atteindra ce seuil.",
      save: "Enregistrer",
      cancel: "Annuler",
      delete: "Supprimer",
      edit: "Modifier",
      confirmDeleteStock: "Voulez-vous vraiment retirer ce médicament de votre stock ?",
      selectMedicamentFirst: "Veuillez choisir un médicament.",

      searchOrdonnancePlaceholder: "Rechercher une ordonnance...",
      date: "Date",
      patientName: "Patient",
      medecinName: "Médecin",
      medicament: "Médicament",
      noOrdonnances: "Aucune ordonnance reçue pour le moment.",
      view: "Voir",
      qrCode: "QR code",
      close: "Fermer",
      print: "Imprimer",

      requestFrom: "Demande de",
      requestOrdonnance: "Ordonnance",
      requestDate: "Date",
      accept: "Accepter",
      refuse: "Refuser",
      noRequests: "Aucune demande pour le moment.",
      requestAccepted: "Acceptée",
      requestRefused: "Refusée",
      requestPending: "En attente",
      confirmAccept: "Voulez-vous accepter cette demande ? Le patient sera notifié.",
      confirmRefuse: "Voulez-vous refuser cette demande ? Le patient sera notifié.",
      viewOrdonnance: "Voir l'ordonnance",

      editProfile: "Modifier le profil",
      fullName: "Nom complet",
      emailAddress: "Adresse email",
      phoneNumber: "Téléphone",
      pharmacyInfo: "Informations de la pharmacie",
      pharmacyName: "Nom de la pharmacie",
      pharmacyAddress: "Adresse",
      pharmacyPhone: "Téléphone de la pharmacie",
      pharmacyHours: "Horaires d'ouverture",
      pharmacyHoursPlaceholder: "Ex: Lun-Sam 8h-20h",
      location: "Localisation",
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
      newDemandeNotif: "Nouvelle demande d'un patient.",
      lowStockNotif: "Un médicament atteint le seuil de stock faible.",

            sendPaymentInfo: "Envoyer les coordonnées de paiement",
      confirmPayment: "Confirmer le paiement",
      startPrep: "Commencer la préparation",
      finishPrep: "Terminer la préparation",
      requestPaid: "Payée",
      requestPreparing: "En préparation",
      requestReady: "Prête",
      paymentInfo: "Coordonnées de paiement",
      paymentAmount: "Montant à payer",
      accountHolder: "Nom du titulaire du compte CCP",
      ccpAccount: "Numéro de compte CCP",
      paymentInstructions: "Instructions supplémentaires (facultatif)",
      sendToPatient: "Envoyer au patient",
      enterAccountHolder: "Veuillez saisir le nom du titulaire.",
      enterCcpAccount: "Veuillez saisir le numéro du compte CCP.",
      paymentAmountError: "Impossible de calculer le montant.",
      paymentSentToast: "Informations envoyées et montant calculé avec succès.",
      confirmPaymentReceived: "Confirmer le paiement après vérification.",
      confirmPrep: "Commencer la préparation de cette commande ?",
      confirmReady: "Marquer cette commande comme prête ?",
    },

    ar: {
      pharmacienSpace: "مساحة الصيدلي",
      menuSection: "مساحتي",
      dashboard: "لوحة التحكم",
      stock: "مخزوني",
      ordonnances: "الوصفات الطبية",
      demandes: "الطلبات",
      notifications: "الإشعارات",
      profile: "ملفي الشخصي",
      settings: "الإعدادات",
      logout: "تسجيل الخروج",
      changePassword: "تغيير كلمة المرور",

      welcome: "مرحباً بك في مساحة الصيدلي",
      overview: "أدر مخزونك ووصفاتك الطبية وطلباتك",

      totalStock: "الأدوية في المخزون",
      totalOrdonnances: "الوصفات المستلمة",
      totalPending: "الطلبات المعلقة",
      totalLowStock: "مخزون منخفض",

      quickActions: "إجراءات سريعة",
      addMedicament: "إضافة دواء",
      viewStock: "عرض مخزوني",
      viewOrdonnances: "عرض الوصفات",
      viewDemandes: "عرض الطلبات",

      stockDesc: "أدر توفر أدويتك في الوقت الفعلي.",
      searchMedicamentPlaceholder: "ابحث عن دواء...",
      search: "بحث",
      filterAll: "الكل",
      filterDisponible: "متوفر",
      filterFaible: "مخزون منخفض",
      filterRupture: "نفاد",
      colMedicament: "الدواء",
      colDosage: "الجرعة",
      colQuantite: "الكمية",
      colSeuil: "الحد الأدنى",
      colStatut: "الحالة",
      colActions: "الإجراءات",
      noStock: "لا يوجد أي دواء في مخزونك حالياً.",
      statDisponible: "متوفر",
      statFaible: "مخزون منخفض",
      statRupture: "نفاد",

      newStockTitle: "إضافة دواء",
      editStockTitle: "تعديل المخزون",
      medicamentName: "اسم الدواء",
      dosage: "الجرعة",
      quantite: "الكمية",
      seuilMinimum: "الحد الأدنى",
      seuilHint: "سيتم إرسال تنبيه عندما تصل الكمية إلى هذا الحد.",
      save: "حفظ",
      cancel: "إلغاء",
      delete: "حذف",
      edit: "تعديل",
      confirmDeleteStock: "هل تريد فعلاً إزالة هذا الدواء من مخزونك؟",
      selectMedicamentFirst: "الرجاء اختيار دواء.",

      searchOrdonnancePlaceholder: "ابحث عن وصفة...",
      date: "التاريخ",
      patientName: "المريض",
      medecinName: "الطبيب",
      medicament: "الدواء",
      noOrdonnances: "لا توجد وصفات مستلمة حالياً.",
      view: "عرض",
      qrCode: "رمز QR",
      close: "إغلاق",
      print: "طباعة",

      requestFrom: "طلب من",
      requestOrdonnance: "الوصفة",
      requestDate: "التاريخ",
      accept: "قبول",
      refuse: "رفض",
      noRequests: "لا توجد طلبات حالياً.",
      requestAccepted: "مقبولة",
      requestRefused: "مرفوضة",
      requestPending: "قيد الانتظار",
      confirmAccept: "هل تريد قبول هذا الطلب؟ سيتم إعلام المريض.",
      confirmRefuse: "هل تريد رفض هذا الطلب؟ سيتم إعلام المريض.",
      viewOrdonnance: "عرض الوصفة",

      editProfile: "تعديل الملف الشخصي",
      fullName: "الاسم الكامل",
      emailAddress: "البريد الإلكتروني",
      phoneNumber: "الهاتف",
      pharmacyInfo: "معلومات الصيدلية",
      pharmacyName: "اسم الصيدلية",
      pharmacyAddress: "العنوان",
      pharmacyPhone: "هاتف الصيدلية",
      pharmacyHours: "ساعات العمل",
      pharmacyHoursPlaceholder: "مثال: الإثنين-السبت 8ص-8م",
      location: "الموقع",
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
      newDemandeNotif: "طلب جديد من مريض.",
      lowStockNotif: "أحد الأدوية وصل إلى حد المخزون المنخفض.",
    },
          sendPaymentInfo: "إرسال معلومات الدفع",
      confirmPayment: "تأكيد الدفع",
      startPrep: "بدء التحضير",
      finishPrep: "إنهاء التحضير",
      requestPaid: "مدفوعة",
      requestPreparing: "قيد التحضير",
      requestReady: "جاهزة",
      paymentInfo: "معلومات الدفع",
      paymentAmount: "المبلغ المطلوب دفعه",
      accountHolder: "اسم صاحب حساب CCP",
      ccpAccount: "رقم حساب CCP",
      paymentInstructions: "تعليمات إضافية (اختياري)",
      sendToPatient: "إرسال للمريض",
      enterAccountHolder: "أدخل اسم صاحب الحساب.",
      enterCcpAccount: "أدخل رقم حساب CCP.",
      paymentAmountError: "تعذر حساب المبلغ.",
      paymentSentToast: "تم إرسال المعلومات وحساب المبلغ بنجاح.",
      confirmPaymentReceived: "أكد الدفع بعد التحقق منه.",
      confirmPrep: "هل تريد بدء تحضير هذا الطلب؟",
      confirmReady: "هل تريد تحديد هذا الطلب كجاهز؟",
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
  const res = await axios.get(`${API_URL}/pharmacien/profile`, {
    withCredentials: true,
    headers: { Accept: "application/json" },
  });
console.log("DEMANDES PHARMACIE :", res.data);
    console.log("========== PHARMACIEN PROFILE ==========");
    console.log(res.data);
    console.log("========================================");

    const p = res.data.pharmacien || res.data;
    const u = p.user || {};
    const pharmacie = p.pharmacie || {};

    const nom = u.nom || "";
    const prenom = u.prenom || "";
    const name = `${prenom} ${nom}`.trim() || u.name || "Pharmacien";
    const photo = u.photo ? buildDocumentUrl(u.photo) : null;

      const profile = {
        id: u.id || p.user_id || null,
        nom,
        prenom,
        name,
        email: u.email || "",
        telephone: u.telephone || "",
        photo,
        pharmacie: {
          nom: pharmacie.nom || "",
          adresse: pharmacie.adresse || "",
          telephone: pharmacie.telephone || "",
          horaires: pharmacie.horaires || "",
          latitude: pharmacie.latitude || null,
          longitude: pharmacie.longitude || null,
        },
      };

      setPharmacienProfile(profile);
      setProfileDraft({
        id: profile.id,
        name: profile.name,
        prenom: profile.prenom,
        email: profile.email,
        telephone: profile.telephone,
        photo: profile.photo,
        photoFile: null,
        pharmacie_nom: profile.pharmacie.nom,
        pharmacie_adresse: profile.pharmacie.adresse,
        pharmacie_telephone: profile.pharmacie.telephone,
        pharmacie_horaires: profile.pharmacie.horaires,
      });
    } catch (error) {
      console.error("Erreur chargement profil pharmacien:", error.response?.data || error);
    }
  };

  const getPharmacieLocation = () => {
  if (!navigator.geolocation) {
    setGpsMessage("La géolocalisation n'est pas disponible.");
    return;
  }

  setGpsLoading(true);
  setGpsMessage("");

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

   try {
  const response = await axios.put(
    `${API_URL}/pharmacien/location`,
    {
      latitude,
      longitude,
    },
    {
      withCredentials: true,
      headers: { Accept: "application/json" },
    }
  );

        const pharmacie = response.data.pharmacie;

        setPharmacienProfile((prev) => ({
          ...prev,
          pharmacie: {
            ...prev.pharmacie,
            latitude: pharmacie.latitude,
            longitude: pharmacie.longitude,
          },
        }));

        setGpsMessage("Localisation enregistrée avec succès.");
      } catch (error) {
        console.error(
          "Erreur localisation pharmacie:",
          error.response?.data || error
        );

        setGpsMessage("Erreur lors de l'enregistrement.");
      } finally {
        setGpsLoading(false);
      }
    },
    (error) => {
      console.error("GPS ERROR:", error);

      setGpsLoading(false);
      setGpsMessage(
        "Impossible de récupérer votre position."
      );
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
    }
  );
};

  /* =========================================================
     FETCH: STOCK
  ========================================================= */

  const fetchStock = async () => {
try {
  const res = await axios.get(`${API_URL}/stocks`, {
    withCredentials: true,
    headers: { Accept: "application/json" },
  });

    const data = res.data.stock || res.data || [];

    console.log("STOCK DATA:", JSON.stringify(data, null, 2));

    const stockData = data.map((item) => ({
      id: item.id,
      medicament_id: item.medicament_id || item.medicament?.id || "",
      nom: item.medicament?.nom || "",
      dosage: item.medicament?.dosage || "",
      forme: item.medicament?.forme || "",
      quantite: item.quantite ?? 0,
      seuil_minimum: 10,
      prix: item.prix ?? 0,
    }));

    setStock(stockData);
  } catch (error) {
    console.error(
      "Erreur chargement stock:",
      error.response?.data || error
    );
    setStock([]);
  }
};
  /* =========================================================
     FETCH: ORDONNANCES REÇUES
  ========================================================= */

  const fetchOrdonnances = async () => {
    try {
     const res = await axios.get(`${API_URL}/pharmacien/ordonnances`, {
  withCredentials: true,
  headers: { Accept: "application/json" },
});
      setOrdonnances(res.data.ordonnances || res.data || []);
    } catch (error) {
      console.error("Erreur chargement ordonnances:", error.response?.data || error);
      setOrdonnances([]);
    }
  };



const fetchBonDelivrance = async (ordonnanceId) => {
  // نمسحو bon القديم مباشرة قبل البحث
  console.log("FETCH BON appelée, ordonnanceId =", ordonnanceId);
  setBonDelivrance(null);

  try {
    setLoadingBon(true);

   const res = await axios.get(
  `${API_URL}/pharmacien/ordonnances/${ordonnanceId}/bon-delivrance`,
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

    // نتأكد أن الـ bon يرجع لنفس ordonnance
   console.log("BON RETOURNÉ PAR LE BACKEND :", res.data);
const bon = res.data?.bon;

    if (
      bon &&
      Number(bon.ordonnance_id) === Number(ordonnanceId)
    ) {
      setBonDelivrance(bon);
    } else {
      setBonDelivrance(null);
    }

  } catch (error) {
    console.log("ERREUR BON :", error.response?.status, error.response?.data);

    if (error.response?.status === 404) {
      setBonDelivrance(null);
    } else {
      console.error(
        "Erreur récupération bon:",
        error.response?.data || error
      );

      setBonDelivrance(null);
    }

  } finally {
    setLoadingBon(false);
  }
const res = await axios.get(
  `${API_URL}/pharmacien/ordonnances/${ordonnanceId}/bon-delivrance`,
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

console.log("BON:", res.data);

const bon = res.data?.bon;
};



const ouvrirDelivrance = () => {
  const ordo = showOrdonnanceViewModal;

  if (!ordo?.lignes?.length) {
    window.alert("Cette ordonnance ne contient aucun médicament.");
    return;
  }

  const lignesDisponibles = [];
  const medicamentsManquants = [];

  ordo.lignes.forEach((ligne) => {
    const medicamentId = Number(
      ligne.medicament_id || ligne.medicament?.id
    );

    const nom = ligne.medicament?.nom || "Médicament";
    const dosage = ligne.medicament?.dosage || "";
    const quantitePrescrite = Number(ligne.nombre_boites || 0);

    const stockMedicament = stock.filter((item) => {
      const memeId =
        Number(item.medicament_id) === medicamentId;

      const memeNom =
        item.nom.trim().toLowerCase() === nom.trim().toLowerCase();

      const memeDosage =
        item.dosage.trim().toLowerCase() === dosage.trim().toLowerCase();

      return memeId || (memeNom && memeDosage);
    });

    const quantiteStock = stockMedicament.reduce(
      (total, item) => total + Number(item.quantite || 0),
      0
    );

    if (quantiteStock <= 0) {
      medicamentsManquants.push(
        `• ${nom} ${dosage} : indisponible ou en rupture de stock`
      );
      return;
    }

    const quantiteDelivrable = Math.min(
      quantitePrescrite,
      quantiteStock
    );

    lignesDisponibles.push({
      medicament_id: medicamentId,
      nom,
      dosage,
      quantite_prescrite: quantitePrescrite,
      quantite_delivree: quantiteDelivrable,
    });

    if (quantiteStock < quantitePrescrite) {
      medicamentsManquants.push(
        `• ${nom} ${dosage} : stock disponible ${quantiteStock}, quantité prescrite ${quantitePrescrite}`
      );
    }
  });

  if (medicamentsManquants.length > 0) {
    window.alert(
      "Attention : certains médicaments sont indisponibles ou en quantité insuffisante.\\n\\n" +
      medicamentsManquants.join("\\n")
    );
  }

  if (lignesDisponibles.length === 0) {
    window.alert(
      "Aucun médicament de cette ordonnance n'est disponible en stock."
    );
    return;
  }

  setDelivranceLignes(lignesDisponibles);
  setShowDelivranceModal(true);
};





const enregistrerDelivrance = async () => {
  if (!showOrdonnanceViewModal?.id) {
    window.alert("Ordonnance introuvable.");
    return;
  }

  const quantitesInvalides = delivranceLignes.some(
    (ligne) =>
      !ligne.quantite_delivree ||
      Number(ligne.quantite_delivree) < 1 ||
      Number(ligne.quantite_delivree) >
        Number(ligne.quantite_prescrite)
  );

  if (quantitesInvalides) {
    window.alert(
      "Vérifiez les quantités délivrées. Elles doivent être comprises entre 1 et la quantité prescrite."
    );
    return;
  }

  try {
    setSavingDelivrance(true);

   const res = await axios.post(
  `${API_URL}/pharmacien/bons-delivrance/${showOrdonnanceViewModal.id}`,
  {
    lignes: delivranceLignes.map((ligne) => ({
      medicament_id: ligne.medicament_id,
      quantite_delivree: Number(ligne.quantite_delivree),
    })),
  },
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

    const bon = res.data.bon;

    if (bon) {
      setBonDelivrance(bon);
      setShowDelivranceModal(false);
      setShowBonModal(true);
    }

    if (res.data.medicaments_manquants?.length > 0) {
      const details = res.data.medicaments_manquants
        .map((m) => {
          const raison =
            m.raison || "Médicament indisponible";

          return `• ${m.nom} : ${raison}. Quantité manquante : ${m.quantite_manquante}`;
        })
        .join("\n");

      window.alert(
        `Délivrance partielle.\n\nMédicaments indisponibles ou en rupture :\n${details}`
      );
    } else {
      window.alert(
        res.data.message || "Bon de délivrance créé avec succès."
      );
    }
  } catch (error) {
    console.error(
      "Erreur délivrance:",
      error.response?.data || error
    );

    const manquants =
      error.response?.data?.medicaments_manquants || [];

    let message =
      error.response?.data?.message ||
      "Une erreur est survenue lors de la délivrance.";

    if (manquants.length > 0) {
      message += "\n\n" + manquants
        .map((m) => `• ${m.nom} : ${m.raison}`)
        .join("\n");
    }

    window.alert(message);
  } finally {
    setSavingDelivrance(false);
  }
};




const ouvrirBonDelivrance = () => {
  if (!bonDelivrance) {
    window.alert("Aucun bon de délivrance trouvé.");
    return;
  }

  setShowOrdonnanceViewModal(null);
  setShowDelivranceModal(false);
};



const getDemandeForOrdonnance = (ordonnanceId) => {
  return demandes.find(
    (demande) => Number(demande.ordonnance_id) === Number(ordonnanceId)
  );
};
  /* =========================================================
     FETCH: DEMANDES
  ========================================================= */

const fetchDemandes = async () => {
  try {
   const res = await axios.get(
  `${API_URL}/pharmacien/demandes-pharmacie`,
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

    setDemandes(res.data.demandes || []);
  } catch (error) {
    console.error(
      "Erreur chargement demandes pharmacie:",
      error.response?.data || error
    );

    setDemandes([]);
  }
};

  const respondToDemande = async (demande, statut) => {
    const confirmation = window.confirm(
      statut === "ACCEPTEE" ? t.confirmAccept : t.confirmRefuse
    );
    if (!confirmation) return;

    try {
await axios.put(
  `${API_URL}/pharmacien/demandes-pharmacie/${demande.id}`,
  { statut },
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

      setDemandes((prev) =>
        prev.map((d) => (d.id === demande.id ? { ...d, statut } : d))
      );
      setShowRequestModal(null);

     if (statut === "ACCEPTEE" || statut === "PRETE") {
  fetchOrdonnances();
}
    } catch (error) {
      console.error("Erreur réponse à la demande:", error.response?.data || error);
      window.alert(
        error.response?.data?.message || "Une erreur est survenue lors de la réponse."
      );
    }
  };

    /* ---------- Changement de statut (PAYE / EN_PREPARATION / PRETE) ---------- */
  const changeDemandeStatut = async (demande, statut, confirmMessage) => {
    if (!window.confirm(confirmMessage)) return;

    try {
     await axios.put(
  `${API_URL}/pharmacien/demandes-pharmacie/${demande.id}`,
  { statut },
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

      setDemandes((prev) =>
        prev.map((d) => (d.id === demande.id ? { ...d, statut } : d))
      );

      if (statut === "PAYE" || statut === "PRETE") {
        fetchOrdonnances();
      }
    } catch (error) {
      console.error("Erreur statut demande:", error.response?.data || error);
      window.alert(
        error.response?.data?.message || "Une erreur est survenue."
      );
    }
  };

  /* ---------- Ouvrir la fenêtre de paiement (le montant est calculé par le backend) ---------- */
  const openPaiementModal = async (demande) => {
    try {
    const res = await axios.get(
  `${API_URL}/pharmacien/demandes-pharmacie/${demande.id}/montant`,
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

      const montant = res.data?.montant_total;

      if (montant === null || montant === undefined) {
        window.alert(t.paymentAmountError);
        return;
      }

      setPaiementMontant(montant);
      setPaiementDraft({
        titulaire_ccp: "",
        compte_ccp: "",
        instructions_paiement: "",
      });
      setPaiementError("");
      setShowPaiementModal(demande);
    } catch (error) {
      console.error("Erreur calcul montant:", error.response?.data || error);
      window.alert(
        error.response?.data?.message || t.paymentAmountError
      );
    }
  };

  /* ---------- Envoyer les coordonnées de paiement au patient ---------- */
  const submitPaiement = async (e) => {
    e.preventDefault();
    setPaiementError("");

    if (!paiementDraft.titulaire_ccp.trim()) {
      setPaiementError(t.enterAccountHolder);
      return;
    }
    if (!paiementDraft.compte_ccp.trim()) {
      setPaiementError(t.enterCcpAccount);
      return;
    }

    const infos = {
      titulaire_ccp: paiementDraft.titulaire_ccp.trim(),
      compte_ccp: paiementDraft.compte_ccp.trim(),
      instructions_paiement: paiementDraft.instructions_paiement.trim(),
    };

    try {
      setPaiementSaving(true);

     const res = await axios.put(
  `${API_URL}/pharmacien/demandes-pharmacie/${showPaiementModal.id}/paiement`,
  infos,
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

      const updated = res.data?.demande;

      setDemandes((prev) =>
        prev.map((d) =>
          d.id === showPaiementModal.id
            ? updated && typeof updated === "object"
              ? { ...d, ...updated }
              : { ...d, ...infos, montant_total: paiementMontant }
            : d
        )
      );

      setShowPaiementModal(null);
      window.alert(t.paymentSentToast);
    } catch (error) {
      console.error("Erreur envoi paiement:", error.response?.data || error);
      setPaiementError(
        error.response?.data?.message || "Une erreur est survenue."
      );
    } finally {
      setPaiementSaving(false);
    }
  };
  /* =========================================================
     LOAD DATA
  ========================================================= */

  useEffect(() => {
    fetchProfile();
    setLoading(true);

    Promise.all([fetchStock(), fetchOrdonnances(), fetchDemandes()]).finally(() =>
      setLoading(false)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* =========================================================
     NOTIFICATIONS (démo locale, à remplacer par un flux réel)
  ========================================================= */

 useEffect(() => {
  const fetchNotifications = async () => {
    try {
    const response = await axios.get(
  `${API_URL}/pharmacien/notifications`,
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.notifications || [];
console.log("NOTIFICATIONS:", data);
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
        read: Boolean(notification.lu),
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
  `${API_URL}/pharmacien/notifications/read-all`,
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
        prenom = profileDraft.prenom || "Pharmacien";
      }

      formData.append("nom", nom);
      formData.append("prenom", prenom || profileDraft.name || "");
      formData.append("email", profileDraft.email);
      formData.append("telephone", profileDraft.telephone || "");
      formData.append("pharmacie_nom", profileDraft.pharmacie_nom || "");
      formData.append("pharmacie_adresse", profileDraft.pharmacie_adresse || "");
      formData.append("pharmacie_telephone", profileDraft.pharmacie_telephone || "");
      formData.append("pharmacie_horaires", profileDraft.pharmacie_horaires || "");
      formData.append("_method", "PUT");

      if (profileDraft.photoFile) {
        formData.append("photo", profileDraft.photoFile);
      }

     const res = await axios.post(
  `${API_URL}/pharmacien/profile`,
  formData,
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);

      const p = res.data.pharmacien || res.data.user || res.data;
      const pharmacie = p?.pharmacie || {};

      const updatedProfile = {
        id: p?.id ?? profileDraft.id,
        nom: p?.nom ?? nom,
        prenom: p?.prenom ?? prenom,
        name: `${p?.prenom ?? prenom} ${p?.nom ?? nom}`.trim() || profileDraft.name,
        email: p?.email ?? profileDraft.email,
        telephone: p?.telephone ?? profileDraft.telephone,
        photo: p?.photo ? buildDocumentUrl(p.photo) : profileDraft.photo,
        pharmacie: {
          nom: pharmacie.nom ?? profileDraft.pharmacie_nom,
          adresse: pharmacie.adresse ?? profileDraft.pharmacie_adresse,
          telephone: pharmacie.telephone ?? profileDraft.pharmacie_telephone,
          horaires: pharmacie.horaires ?? profileDraft.pharmacie_horaires,
          latitude: pharmacie.latitude ?? pharmacienProfile.pharmacie.latitude,
          longitude: pharmacie.longitude ?? pharmacienProfile.pharmacie.longitude,
        },
      };

      setPharmacienProfile(updatedProfile);
      setProfileDraft({
        id: updatedProfile.id,
        name: updatedProfile.name,
        prenom: updatedProfile.prenom,
        email: updatedProfile.email,
        telephone: updatedProfile.telephone,
        photo: updatedProfile.photo,
        photoFile: null,
        pharmacie_nom: updatedProfile.pharmacie.nom,
        pharmacie_adresse: updatedProfile.pharmacie.adresse,
        pharmacie_telephone: updatedProfile.pharmacie.telephone,
        pharmacie_horaires: updatedProfile.pharmacie.horaires,
      });
      setProfileMessage(t.profileUpdated);
      setEditingProfile(false);
   } catch (error) {

  console.error(
    "Erreur modification profil pharmacien:",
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
  `${API_URL}/pharmacien/password`,
  {
    current_password: passwordData.current_password,
    new_password: passwordData.password,
    new_password_confirmation: passwordData.password_confirmation,
  },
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
     STOCK : HELPERS
  ========================================================= */

  const openNewStock = () => {
    setStockDraft(emptyStockItem());
    setStockError("");
    setMedicamentSuggestions([]);
    setShowMedicamentSuggestions(false);
    setShowStockModal(true);
  };

  const openEditStock = (item) => {
    setStockDraft({ ...item });
    setStockError("");
    setMedicamentSuggestions([]);
    setShowMedicamentSuggestions(false);
    setShowStockModal(true);
  };

  const searchMedicaments = async (value) => {
    const search = value.trim();

    if (!search) {
      setMedicamentSuggestions([]);
      return;
    }

    try {
      setSearchingMedicaments(true);
     const res = await axios.get(`${API_URL}/medicaments`, {
  params: { search },
  withCredentials: true,
  headers: { Accept: "application/json" },
});
      console.log("MEDICAMENTS RESULT:", res.data);
      setMedicamentSuggestions(res.data || []);
    } catch (error) {
      console.error("Erreur recherche médicaments:", error.response?.data || error);
      setMedicamentSuggestions([]);
    } finally {
      setSearchingMedicaments(false);
    }
  };

const selectMedicamentSuggestion = (medicament) => {
  console.log("MEDICAMENT SELECTED:", medicament);

  setStockDraft((prev) => ({
    ...prev,
    medicament_id: medicament.id,
    nom: medicament.nom || "",
    dosage: medicament.dosage || "",
  }));

  setMedicamentSuggestions([]);
  setShowMedicamentSuggestions(false);
};

  const submitStock = async (e) => {
    e.preventDefault();
    setStockError("");

    if (!stockDraft.nom.trim()) {
      setStockError(t.selectMedicamentFirst);
      return;
    }

    setStockSaving(true);

    try {
 const payload = {
  nom: stockDraft.nom,
  dosage: stockDraft.dosage,
  forme: stockDraft.forme,
  quantite: Number(stockDraft.quantite) || 0,
  seuil_minimum: Number(stockDraft.seuil_minimum) || 0,
  prix: Number(stockDraft.prix) || 0,
};
console.log("STOCK PAYLOAD:", payload);

      if (stockDraft.id) {
  const res = await axios.put(
  `${API_URL}/stocks/${stockDraft.id}`,
  payload,
  {
    withCredentials: true,
    headers: { Accept: "application/json" },
  }
);
        const updated = res.data.stock || res.data;
        setStock((prev) =>
          prev.map((item) =>
            item.id === stockDraft.id
              ? {
                  id: stockDraft.id,
                  medicament_id: updated?.medicament_id ?? payload.medicament_id,
                  nom: updated?.medicament?.nom ?? "",
                 dosage: updated?.medicament?.dosage ?? "",
                  quantite: updated?.quantite ?? payload.quantite,
                  seuil_minimum: updated?.seuil_minimum ?? payload.seuil_minimum,
                }
              : item
          )
        );
      } else {
   const res = await axios.post(`${API_URL}/stocks`, payload, {
  withCredentials: true,
  headers: { Accept: "application/json" },
});
        const created = res.data.stock || res.data;
        setStock((prev) => [
          ...prev,
           {
  id: created.id,
  medicament_id: created.medicament_id ?? payload.medicament_id,
  nom: created.medicament?.nom ?? stockDraft.nom ?? "",
  dosage: created.medicament?.dosage ?? stockDraft.dosage ?? "",
  forme: created.medicament?.forme ?? stockDraft.forme ?? "",
  quantite: created.quantite ?? payload.quantite,
  seuil_minimum: created.seuil_minimum ?? payload.seuil_minimum,
  prix: created.prix ?? payload.prix,
}
        ]);
      }

      setShowStockModal(false);
    } catch (error) {
      console.error("Erreur enregistrement stock:", error.response?.data || error);
      setStockError(
        error.response?.data?.message || "Une erreur est survenue lors de l'enregistrement."
      );
    } finally {
      setStockSaving(false);
    }
  };

  const deleteStockItem = async (item) => {
    if (!window.confirm(t.confirmDeleteStock)) return;

    try {
  await axios.delete(`${API_URL}/stocks/${item.id}`, {
  withCredentials: true,
  headers: { Accept: "application/json" },
});
      setStock((prev) => prev.filter((s) => s.id !== item.id));
    } catch (error) {
      console.error("Erreur suppression stock:", error.response?.data || error);
      window.alert(
        error.response?.data?.message || "Une erreur est survenue lors de la suppression."
      );
    }
  };

  /* =========================================================
     STOCK : FILTRES / RECHERCHE / STATISTIQUES
  ========================================================= */

  const filteredStock = stock.filter((item) => {
    const search = stockSearch.trim().toLowerCase();
    const matchesSearch = !search || item.nom.toLowerCase().includes(search);

    if (!matchesSearch) return false;

    if (stockFilter === "all") return true;
    return getStockStatus(item) === stockFilter;
  });

  const stockStats = {
    total: stock.length,
    disponible: stock.filter((item) => getStockStatus(item) === "disponible").length,
    faible: stock.filter((item) => getStockStatus(item) === "faible").length,
    rupture: stock.filter((item) => getStockStatus(item) === "rupture").length,
  };

  /* =========================================================
     ORDONNANCES : FILTRE
  ========================================================= */

  const filteredOrdonnances = ordonnances.filter((ordo) => {
    const search = ordonnanceSearch.trim().toLowerCase();
    if (!search) return true;

    const prenom = ordo.patient?.user?.prenom || ordo.patient?.prenom || "";
    const nom = ordo.patient?.user?.nom || ordo.patient?.nom || "";
    const nomComplet = `${prenom} ${nom}`.toLowerCase();

    return (
      nomComplet.includes(search) ||
      String(ordo.code_ordonnance || "").toLowerCase().includes(search)
    );
  });

  /* =========================================================
     QR CODE
  ========================================================= */

  const getOrdonnanceUrl = (ordonnance) => `${FRONTEND_URL}/ordonnance/${ordonnance.id}`;

  const getQrImageUrl = (ordonnance) =>
    `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
      getOrdonnanceUrl(ordonnance)
    )}`;

  /* =========================================================
     SIDEBAR MENU
  ========================================================= */

  const pendingDemandesCount = demandes.filter(
    (d) => STATUT_TO_UI[d.statut] === "pending"
  ).length;

const menuItems = [
  { id: "dashboard", label: t.dashboard, icon: LayoutDashboard },
  { id: "stock", label: t.stock, icon: Package },
  { id: "ordonnances", label: t.ordonnances, icon: FileText },
  { id: "demandes", label: t.demandes, icon: Inbox, badge: pendingDemandesCount },
  { id: "localisation", label: "Localisation", icon: MapPin },
];

  /* =========================================================
     STATISTICS (DASHBOARD)
  ========================================================= */

  const statistics = [
    {
      title: t.totalStock,
      value: String(stockStats.total),
      icon: Package,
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
      value: String(pendingDemandesCount),
      icon: Clock,
      className: "stat-pharmacies",
    },
    {
      title: t.totalLowStock,
      value: String(stockStats.faible + stockStats.rupture),
      icon: AlertTriangle,
      className: "stat-patients",
    },
  ];

  const statusLabel = (statutKey) => {
    if (statutKey === "disponible") return t.statDisponible;
    if (statutKey === "faible") return t.statFaible;
    return t.statRupture;
  };

  const statusIcon = (statutKey) => {
    if (statutKey === "disponible") return <PackageCheck size={13} />;
    if (statutKey === "faible") return <AlertTriangle size={13} />;
    return <PackageX size={13} />;
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div
      className={`admin-container pharmacien-container ${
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
              <div className="admin-space-title">{t.pharmacienSpace}</div>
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
                    {!!item.badge && <span className="sidebar-item-badge">{item.badge}</span>}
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
              <Globe
  size={18}
  onClick={() => setLanguage(language === "fr" ? "ar" : "fr")}
  style={{ cursor: "pointer" }}
/>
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
              className="admin-profile-button"
              onClick={() => {
                setEditingProfile(false);
                setShowProfile(true);
              }}
            >
              <div className="admin-avatar">
                {pharmacienProfile.photo ? (
                  <img src={pharmacienProfile.photo} alt={pharmacienProfile.name} />
                ) : (
                  (pharmacienProfile.name || "P").charAt(0).toUpperCase()
                )}
              </div>
              <div className="admin-profile-info">
                <strong>{pharmacienProfile.name || "Pharmacien"}</strong>
                <span>{pharmacienProfile.pharmacie.nom || "Pharmacie"}</span>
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
                <button onClick={openNewStock}>
                  <Plus size={23} />
                  <span>{t.addMedicament}</span>
                </button>
                <button onClick={() => setActivePage("stock")}>
                  <Package size={23} />
                  <span>{t.viewStock}</span>
                </button>
                <button onClick={() => setActivePage("ordonnances")}>
                  <FileText size={23} />
                  <span>{t.viewOrdonnances}</span>
                </button>
                <button onClick={() => setActivePage("demandes")}>
                  <Inbox size={23} />
                  <span>{t.viewDemandes}</span>
                </button>
              </div>
            </>
          )}

          {/* ============ STOCK ============ */}
          {activePage === "stock" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.stock}</h2>
                  <p>{t.stockDesc}</p>
                </div>
                <button className="primary-modal-button" onClick={openNewStock}>
                  <Plus size={17} />
                  {t.addMedicament}
                </button>
              </div>

              <div className="stock-mini-stats">
                <div className="stock-mini-stat">
                  <PackageCheck size={16} />
                  <span>{t.statDisponible}</span>
                  <strong>{stockStats.disponible}</strong>
                </div>
                <div className="stock-mini-stat warning">
                  <AlertTriangle size={16} />
                  <span>{t.statFaible}</span>
                  <strong>{stockStats.faible}</strong>
                </div>
                <div className="stock-mini-stat danger">
                  <PackageX size={16} />
                  <span>{t.statRupture}</span>
                  <strong>{stockStats.rupture}</strong>
                </div>
              </div>

              <div className="stock-toolbar">
                <div className="pharmacy-search-bar stock-search">
                  <Search size={18} />
                  <input
                    type="text"
                    placeholder={t.searchMedicamentPlaceholder}
                    value={stockSearch}
                    onChange={(e) => setStockSearch(e.target.value)}
                  />
                </div>

                <div className="stock-filters">
                  <Filter size={16} />
                  {["all", "disponible", "faible", "rupture"].map((filterKey) => (
                    <button
                      key={filterKey}
                      className={`stock-filter-chip ${
                        stockFilter === filterKey ? "active" : ""
                      } ${filterKey}`}
                      onClick={() => setStockFilter(filterKey)}
                    >
                      {filterKey === "all"
                        ? t.filterAll
                        : filterKey === "disponible"
                        ? t.filterDisponible
                        : filterKey === "faible"
                        ? t.filterFaible
                        : t.filterRupture}
                    </button>
                  ))}
                </div>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>{t.colMedicament}</th>
                      <th>{t.colDosage}</th>
                      <th>Forme</th>
                      <th>{t.colQuantite}</th>
                      <th>{t.colSeuil}</th>
                      <th>Prix / boîte</th>
                      <th>{t.colStatut}</th>
                      <th>{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStock.length === 0 ? (
                      <tr>
                        <td colSpan={6}>
                          <div className="empty-page">
                            <Package size={45} />
                            <h3>{t.noStock}</h3>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredStock.map((item) => {
                        const statutKey = getStockStatus(item);
                        return (
                          <tr key={item.id}>
                            <td>
                              <strong>{item.nom}</strong>
                            </td>
                            <td>{item.dosage || "—"}</td>

<td>{item.forme || "—"}</td>

<td>
  <span className={`stock-quantite ${statutKey}`}>
    {item.quantite}
  </span>
</td>
                            <td>{item.seuil_minimum}</td>
                           <td>{Number(item.prix ?? 0).toFixed(2)} DA</td>
                            <td>
                              <span className={`stock-status ${statutKey}`}>
                                {statusIcon(statutKey)}
                                {statusLabel(statutKey)}
                              </span>
                            </td>
                            <td>
                              <div className="action-buttons">
                                <button className="view-button" onClick={() => openEditStock(item)}>
                                  <Pencil size={15} />
                                  {t.edit}
                                </button>
                                <button
                                  className="reject-button"
                                  onClick={() => deleteStockItem(item)}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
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

          {/* ============ ORDONNANCES REÇUES ============ */}
          {activePage === "ordonnances" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.ordonnances}</h2>
                  <p>{t.overview}</p>
                </div>
                <FileText size={30} />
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
                      <th>{t.medecinName}</th>
                      <th>{t.date}</th>
                      <th>{t.medicament}</th>
                      <th>{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrdonnances.length === 0 ? (
                      <tr>
                        <td colSpan={7}>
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
                              {ordo.patient?.user?.prenom || ordo.patient?.prenom || ""}{" "}
                              {ordo.patient?.user?.nom || ordo.patient?.nom || ""}
                            </strong>
                          </td>
                          <td>
                            Dr. {ordo.medecin?.user?.prenom || ordo.medecin?.prenom || ""}{" "}
                            {ordo.medecin?.user?.nom || ordo.medecin?.nom || ""}
                          </td>
                          <td>{ordo.date || ordo.created_at?.slice(0, 10) || "—"}</td>
                          <td>
                            {Array.isArray(ordo.medicaments)
                              ? ordo.medicaments.map((m) => m.nom).join(", ")
                              : Array.isArray(ordo.lignes)
                              ? ordo.lignes.map((l) => l.medicament?.nom).join(", ")
                              : "—"}
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="view-button"

onClick={async () => {
  setBonDelivrance(null);
  setShowOrdonnanceViewModal(ordo);
  await fetchBonDelivrance(ordo.id);
}}


                              >
                                <Eye size={15} />
                                {t.view}
                              </button>
                              <button className="map-button" onClick={() => setShowQrModal(ordo)}>
                                <QrCode size={15} />
                                {t.qrCode}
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

          {/* ============ DEMANDES ============ */}
          {activePage === "demandes" && (
            <div className="page-card">
              <div className="page-card-header">
                <div>
                  <h2>{t.demandes}</h2>
                  <p>{t.overview}</p>
                </div>
                <Inbox size={30} />
              </div>

              <div className="request-list">
                {demandes.length === 0 ? (
                  <div className="empty-page">
                    <Inbox size={55} />
                    <h3>{t.noRequests}</h3>
                  </div>
                ) : (
                  demandes.map((demande) => {
                    const uiStatus = STATUT_TO_UI[demande.statut] || "pending";
                    const prenom = demande.patient?.prenom || demande.demandeur?.prenom || "";
                    const nom = demande.patient?.nom || demande.demandeur?.nom || "";

                    return (
                      <div className="request-item" key={demande.id}>
                        <div className="request-item-top">
                          <strong>
                            {t.requestFrom} {prenom} {nom}
                          </strong>
                                                  <span className={`status ${uiStatus}`}>
                            {uiStatus === "pending"
                              ? t.requestPending
                              : uiStatus === "approved"
                              ? t.requestAccepted
                              : uiStatus === "paid"
                              ? t.requestPaid
                              : uiStatus === "preparing"
                              ? t.requestPreparing
                              : uiStatus === "ready"
                              ? t.requestReady
                              : t.requestRefused}
                          </span>
                        </div>

                        <p className="request-motif">
                          <strong>{t.requestOrdonnance} : </strong>
                          {demande.ordonnance?.code_ordonnance || demande.ordonnance_id || "—"}
                          {"  ·  "}
                          <strong>{t.requestDate} : </strong>
                          {demande.date || demande.created_at?.slice(0, 10) || "—"}
                        </p>
                        {demande.montant_total != null && (
                          <p className="request-motif">
                            <strong>{t.paymentAmount} : </strong>
                            {Number(demande.montant_total).toFixed(2)} DA
                          </p>
                        )}
                        <div className="action-buttons" style={{ marginTop: 12 }}>
                          {demande.ordonnance && (
                            <button
                              className="view-button"
                              onClick={() => {
  console.log("ORDONNANCE DEMANDE :", demande.ordonnance);
  setShowOrdonnanceViewModal(demande.ordonnance);
}}
                            >
                              <Eye size={16} />
                              {t.viewOrdonnance}
                            </button>
                          )}

                          {uiStatus === "pending" && (
                            <>
                              <button
                                className="accept-button"
                                onClick={() => respondToDemande(demande, "ACCEPTEE")}
                              >
                                <Check size={16} />
                                {t.accept}
                              </button>
                              <button
                                className="reject-button"
                                onClick={() => respondToDemande(demande, "REFUSEE")}
                              >
                                <XCircle size={16} />
                                {t.refuse}
                              </button>
                            </>
                          )}
                                                    {(() => {
                            const paiementEnvoye =
                              demande.montant_total != null &&
                              demande.titulaire_ccp != null &&
                              demande.compte_ccp != null;

                            return (
                              <>
                                {demande.statut === "ACCEPTEE" && !paiementEnvoye && (
                                  <button
                                    className="accept-button"
                                    onClick={() => openPaiementModal(demande)}
                                  >
                                    <Landmark size={16} />
                                    {t.sendPaymentInfo}
                                  </button>
                                )}

                                {demande.statut === "ACCEPTEE" && paiementEnvoye && (
                                  <button
                                    className="accept-button"
                                    onClick={() =>
                                      changeDemandeStatut(
                                        demande,
                                        "PAYE",
                                        t.confirmPaymentReceived
                                      )
                                    }
                                  >
                                    <Banknote size={16} />
                                    {t.confirmPayment}
                                  </button>
                                )}

                                {demande.statut === "PAYE" && (
                                  <button
                                    className="accept-button"
                                    onClick={() =>
                                      changeDemandeStatut(
                                        demande,
                                        "EN_PREPARATION",
                                        t.confirmPrep
                                      )
                                    }
                                  >
                                    <Check size={16} />
                                    {t.startPrep}
                                  </button>
                                )}

                                {demande.statut === "EN_PREPARATION" && (
                                  <button
                                    className="accept-button"
                                    onClick={() =>
                                      changeDemandeStatut(
                                        demande,
                                        "PRETE",
                                        t.confirmReady
                                      )
                                    }
                                  >
                                    <Check size={16} />
                                    {t.finishPrep}
                                  </button>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    );

                  })
                )}
              </div>
            </div>
          )}
          {/* ============ LOCALISATION PHARMACIE ============ */}
{activePage === "localisation" && (
  <div className="page-card">
    <div className="page-card-header">
      <div>
        <h2>Localisation de ma pharmacie</h2>
        <p>
          Activez la localisation pour permettre à SinLink de calculer
          la distance avec les patients.
        </p>
      </div>

      <MapPin size={30} />
    </div>

   <div className="gps-admin-box">
  <div>
    <strong>Position de la pharmacie</strong>

    <p>
      {pharmacienProfile.pharmacie.latitude !== null &&
      pharmacienProfile.pharmacie.longitude !== null
        ? `${Number(pharmacienProfile.pharmacie.latitude).toFixed(6)}, ${Number(
            pharmacienProfile.pharmacie.longitude
          ).toFixed(6)}`
        : "Localisation non activée"}
    </p>
  </div>

  <button
    className="gps-button"
    onClick={getPharmacieLocation}
    disabled={gpsLoading}
  >
    <MapPin size={18} />
    {gpsLoading ? "..." : "Activer ma localisation"}
  </button>
</div>

{gpsMessage && (
  <div className="gps-message">
    <Check size={17} />
    {gpsMessage}
  </div>
)}
  </div>
)}
        </section>
      </main>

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
                <h2>{pharmacienProfile.name || "Pharmacien"}</h2>
                <p className="profile-role">
                  {pharmacienProfile.pharmacie.nom || "Pharmacie"} — SinLink
                </p>

                <div className="profile-details">
                  <div>
                    <span>{t.fullName}</span>
                    <strong>{pharmacienProfile.name || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.emailAddress}</span>
                    <strong>{pharmacienProfile.email || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.phoneNumber}</span>
                    <strong>{pharmacienProfile.telephone || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.pharmacyName}</span>
                    <strong>{pharmacienProfile.pharmacie.nom || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.pharmacyAddress}</span>
                    <strong>{pharmacienProfile.pharmacie.adresse || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.pharmacyPhone}</span>
                    <strong>{pharmacienProfile.pharmacie.telephone || "—"}</strong>
                  </div>
                  <div>
                    <span>{t.pharmacyHours}</span>
                    <strong>{pharmacienProfile.pharmacie.horaires || "—"}</strong>
                  </div>
                  {pharmacienProfile.pharmacie.latitude && (
                    <div>
                      <span>{t.location}</span>
                      <strong>
                        <MapPin size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                        {pharmacienProfile.pharmacie.latitude.toFixed?.(4) ??
                          pharmacienProfile.pharmacie.latitude}
                        , {pharmacienProfile.pharmacie.longitude}
                      </strong>
                    </div>
                  )}
                </div>

                <button
                  className="primary-modal-button"
                  onClick={() => {
                    setProfileDraft({
                      id: pharmacienProfile.id,
                      name: pharmacienProfile.name,
                      prenom: pharmacienProfile.prenom,
                      email: pharmacienProfile.email,
                      telephone: pharmacienProfile.telephone,
                      photo: pharmacienProfile.photo,
                      photoFile: null,
                      pharmacie_nom: pharmacienProfile.pharmacie.nom,
                      pharmacie_adresse: pharmacienProfile.pharmacie.adresse,
                      pharmacie_telephone: pharmacienProfile.pharmacie.telephone,
                      pharmacie_horaires: pharmacienProfile.pharmacie.horaires,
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

                <div className="profile-section-divider">{t.pharmacyInfo}</div>

                <div className="form-group">
                  <label>{t.pharmacyName}</label>
                  <input
                    type="text"
                    value={profileDraft.pharmacie_nom}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, pharmacie_nom: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>{t.pharmacyAddress}</label>
                  <input
                    type="text"
                    value={profileDraft.pharmacie_adresse}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, pharmacie_adresse: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>{t.pharmacyPhone}</label>
                  <input
                    type="tel"
                    value={profileDraft.pharmacie_telephone}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, pharmacie_telephone: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>{t.pharmacyHours}</label>
                  <input
                    type="text"
                    placeholder={t.pharmacyHoursPlaceholder}
                    value={profileDraft.pharmacie_horaires}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, pharmacie_horaires: e.target.value })
                    }
                  />
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    disabled={profileLoading}
                    onClick={() => {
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

      {/* ================= STOCK MODAL (ADD / EDIT) ================= */}
      {showStockModal && (
        <div className="modal-overlay" onClick={() => setShowStockModal(false)}>
          <div className="modal stock-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowStockModal(false)}>
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Package size={26} />
            </div>

            <h2>{stockDraft.id ? t.editStockTitle : t.newStockTitle}</h2>

            <form onSubmit={submitStock}>
              <div className="form-group">
                <label>{t.medicamentName}</label>
                <div className="medicament-autocomplete">
                  <input
                    type="text"
                    placeholder={t.medicamentName}
                    value={stockDraft.nom}
                    onChange={(e) => {
                      const value = e.target.value;
                      setStockDraft((prev) => ({ ...prev, nom: value, medicament_id: "" }));
                      setShowMedicamentSuggestions(true);
                      searchMedicaments(value);
                    }}
                    onFocus={() => {
                      setShowMedicamentSuggestions(true);
                      if (stockDraft.nom.trim()) searchMedicaments(stockDraft.nom);
                    }}
                    onBlur={() => {
                      setTimeout(() => setShowMedicamentSuggestions(false), 200);
                    }}
                    required
                  />

                  {showMedicamentSuggestions &&
                    stockDraft.nom.trim() &&
                    (searchingMedicaments || medicamentSuggestions.length > 0) && (
                      <div className="medicament-suggestions">
                        {searchingMedicaments ? (
                          <div className="medicament-suggestion-loading">Recherche...</div>
                        ) : (
                          medicamentSuggestions.map((medicament) => (
                            <button
                              type="button"
                              key={medicament.id}
                              className="medicament-suggestion-item"
                            onMouseDown={() => selectMedicamentSuggestion(medicament)}
                            >
                              <div>
                                <strong>{medicament.nom}</strong>
                                <span>
                                  {medicament.dosage || ""}
                                  {medicament.forme ? ` — ${medicament.forme}` : ""}
                                </span>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                </div>
              </div>

              <div className="form-group">
                <label>{t.dosage}</label>
                <input
                  type="text"
                  value={stockDraft.dosage}
                  onChange={(e) => setStockDraft({ ...stockDraft, dosage: e.target.value })}
                />
              </div>
              <div className="form-group">
  <label>Forme</label>
  <input
    type="text"
    value={stockDraft.forme}
    onChange={(e) =>
      setStockDraft({ ...stockDraft, forme: e.target.value })
    }
    placeholder="Ex: Comprimé, Sirop, Gélule..."
    required
  />
</div>

              <div className="stock-form-grid">
                <div className="form-group">
                  <label>{t.quantite}</label>
                  <input
                    type="number"
                    min="0"
                    value={stockDraft.quantite}
                    onChange={(e) =>
                      setStockDraft({ ...stockDraft, quantite: Number(e.target.value) })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>{t.seuilMinimum}</label>
                  <input
                    type="number"
                    min="0"
                    value={stockDraft.seuil_minimum}
                    onChange={(e) =>
                      setStockDraft({ ...stockDraft, seuil_minimum: Number(e.target.value) })
                    }
                    required
                  />
                </div>
                <div className="form-group">
  <label>Prix de la boîte (DA)</label>

  <input
    type="number"
    min="0"
    step="0.01"
    value={stockDraft.prix}
    onChange={(e) =>
      setStockDraft({
        ...stockDraft,
        prix: e.target.value,
      })
    }
    placeholder="Ex: 250.00"
    required
  />
</div>
              </div>
              <p className="stock-hint">{t.seuilHint}</p>

              {stockError && (
                <div className="error-message">
                  <AlertCircle size={17} />
                  {stockError}
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowStockModal(false)}
                >
                  {t.cancel}
                </button>
                <button type="submit" className="primary-modal-button" disabled={stockSaving}>
                  <Check size={17} />
                  {stockSaving ? "..." : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

{/* ================= VOIR ORDONNANCE MODAL ================= */}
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

      {/* ================= INFORMATIONS ================= */}
      <div className="profile-details">
        <div>
          <span>{t.patientName}</span>
          <strong>
            {showOrdonnanceViewModal.patient?.user?.prenom ||
              showOrdonnanceViewModal.patient?.prenom ||
              ""}{" "}
            {showOrdonnanceViewModal.patient?.user?.nom ||
              showOrdonnanceViewModal.patient?.nom ||
              ""}
          </strong>
        </div>

        <div>
          <span>{t.medecinName}</span>
          <strong>
            Dr.{" "}
            {showOrdonnanceViewModal.medecin?.user?.prenom ||
              showOrdonnanceViewModal.medecin?.prenom ||
              ""}{" "}
            {showOrdonnanceViewModal.medecin?.user?.nom ||
              showOrdonnanceViewModal.medecin?.nom ||
              ""}
          </strong>
        </div>

        <div>
          <span>{t.date}</span>
          <strong>
            {showOrdonnanceViewModal.date_prescription
              ? new Date(
                  showOrdonnanceViewModal.date_prescription
                ).toLocaleDateString("fr-FR")
              : showOrdonnanceViewModal.created_at
              ? new Date(
                  showOrdonnanceViewModal.created_at
                ).toLocaleDateString("fr-FR")
              : "—"}
          </strong>
        </div>
      </div>

      {/* ================= MEDICAMENTS ================= */}
      <div style={{ marginTop: 20 }}>
        <h3>{t.medicament}</h3>

        {Array.isArray(showOrdonnanceViewModal.lignes) &&
        showOrdonnanceViewModal.lignes.length > 0 ? (
          <div className="med-rows">
            {showOrdonnanceViewModal.lignes.map((ligne, index) => (
              <div
                className="med-row"
                key={ligne.id || index}
              >
                <div className="med-row-header">
                  <strong>
                    {t.medicament} {index + 1}
                  </strong>
                </div>

                <div className="med-row-grid">

                  <div className="form-group">
                    <label>{t.medicamentName}</label>
                    <input
                      type="text"
                      value={ligne.medicament?.nom || ""}
                      readOnly
                    />
                  </div>

                  <div className="form-group">
                    <label>{t.dosage}</label>
                    <input
                      type="text"
                      value={ligne.medicament?.dosage || ""}
                      readOnly
                    />
                  </div>
              
<div className="form-group">
  <label>Forme</label>
  <input
    type="text"
    value={ligne.medicament?.forme || ""}
    readOnly
  />
</div>



                  <div className="form-group">
                    <label>Posologie</label>
                    <input
                      type="text"
                      value={ligne.frequence || ""}
                      readOnly
                    />
                  </div>

                  <div className="form-group">
                    <label>Durée</label>
                    <input
                      type="text"
                      value={ligne.duree || ""}
                      readOnly
                    />
                  </div>

                </div>

                <div className="form-group">
                  <label>Nombre de boîtes</label>
                  <input
                    type="text"
                    value={ligne.nombre_boites || 1}
                    readOnly
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-page">
            <FileText size={35} />
            <p>Aucun médicament trouvé.</p>
          </div>
        )}
      </div>

      {/* ================= ACTIONS ================= */}
      <div className="modal-actions">

        {/* Fermer */}
        <button
          className="cancel-button"
          onClick={() => setShowOrdonnanceViewModal(null)}
        >
          {t.close}
        </button>

        {/* QR Code */}
        <button
          className="map-button"
          onClick={() => {
            const ordo = showOrdonnanceViewModal;

            setShowOrdonnanceViewModal(null);
            setShowQrModal(ordo);
          }}
        >
          <QrCode size={16} />
          {t.qrCode}
        </button>

        {/* Imprimer */}
        <button
          className="primary-modal-button"
          onClick={() => window.print()}
        >
          <Printer size={16} />
          {t.print}
        </button>

        {/* ================= DELIVRER / VOIR BON ================= */}
        {(() => {
          const demande = getDemandeForOrdonnance(
            showOrdonnanceViewModal.id
          );

          const enPreparation =
            demande?.statut === "EN_PREPARATION";

          {/* Si le bon existe déjà */}
          if (bonDelivrance) {
            return (
              <button
                className="accept-button"
                onClick={() => {
                  setShowOrdonnanceViewModal(null);
                  setShowBonModal(true);
                }}
              >
                <FileText size={16} />
                Voir le bon
              </button>
            );
          }

          {/* Sinon afficher Délivrer */}
          return (
            <button
              className="accept-button"
              disabled={!enPreparation || loadingBon}
              onClick={ouvrirDelivrance}
            >
              <PackageCheck size={16} />
              Délivrer
            </button>
          );
        })()}

      </div>
    </div>
  </div>
)}





{/* ================= DELIVRANCE MODAL ================= */}
{showDelivranceModal && (
  <div
    className="modal-overlay"
    onClick={() => {
      if (!savingDelivrance) {
        setShowDelivranceModal(false);
      }
    }}
  >
    <div
      className="modal ordonnance-view-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="modal-close"
        onClick={() => {
          if (!savingDelivrance) {
            setShowDelivranceModal(false);
          }
        }}
      >
        <X size={20} />
      </button>

      <div className="modal-icon">
        <PackageCheck size={26} />
      </div>

      <h2>Délivrance des médicaments</h2>

      <p className="profile-role">
        {showOrdonnanceViewModal?.code_ordonnance || "Ordonnance"}
      </p>

      <div className="med-rows">
        {delivranceLignes.map((ligne, index) => (
          <div className="med-row" key={ligne.medicament_id || index}>
            
            <div className="med-row-header">
              <strong>
                {ligne.nom} {ligne.dosage && `- ${ligne.dosage}`}
              </strong>
            </div>

            <div className="med-row-grid">

              <div className="form-group">
                <label>Quantité prescrite</label>
                <input
                  type="number"
                  value={ligne.quantite_prescrite}
                  readOnly
                />
              </div>

              <div className="form-group">
                <label>Quantité délivrée</label>
                <input
                  type="number"
                  min="1"
                  max={ligne.quantite_prescrite}
                  value={ligne.quantite_delivree}
                  onChange={(e) => {
                    const value = Number(e.target.value);

                    setDelivranceLignes((prev) =>
                      prev.map((item, i) =>
                        i === index
                          ? {
                              ...item,
                              quantite_delivree: value,
                            }
                          : item
                      )
                    );
                  }}
                />
              </div>

            </div>

            <div
              style={{
                marginTop: "10px",
                fontSize: "13px",
                color: "#666",
              }}
            >
              La quantité délivrée ne peut pas dépasser la quantité prescrite.
            </div>

          </div>
        ))}
      </div>

      <div className="modal-actions">
        <button
          className="cancel-button"
          disabled={savingDelivrance}
          onClick={() => setShowDelivranceModal(false)}
        >
          {t.close}
        </button>

        <button
          className="accept-button"
          disabled={savingDelivrance}
         onClick={enregistrerDelivrance}
        >
          <PackageCheck size={16} />
          Délivrer
        </button>
      </div>
    </div>
  </div>
)}


{/* ================= BON DE DELIVRANCE MODAL ================= */}
{showBonModal && bonDelivrance && (
  <div
    className="modal-overlay"
    onClick={() => setShowBonModal(false)}
  >
    <div
      className="modal ordonnance-view-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="modal-close"
        onClick={() => setShowBonModal(false)}
      >
        <X size={20} />
      </button>

      <div className="modal-icon">
        <FileText size={26} />
      </div>

      <h2>Bon de délivrance</h2>

      <p className="profile-role">
        {bonDelivrance.ordonnance?.code_ordonnance || "Bon de délivrance"}
      </p>

      {/* Informations générales */}
      <div className="profile-details">

        <div>
          <span>Patient</span>
          <strong>
            {bonDelivrance.patient?.user?.prenom ||
              bonDelivrance.patient?.prenom ||
              ""}{" "}
            {bonDelivrance.patient?.user?.nom ||
              bonDelivrance.patient?.nom ||
              ""}
          </strong>
        </div>

        <div>
          <span>Pharmacie</span>
          <strong>
            {bonDelivrance.pharmacie?.nom || "—"}
          </strong>
        </div>

        <div>
          <span>Date de délivrance</span>
          <strong>
            {bonDelivrance.date_delivrance
              ? new Date(
                  bonDelivrance.date_delivrance
                ).toLocaleDateString("fr-FR")
              : "—"}
          </strong>
        </div>

      </div>

      {/* Médicaments */}
      <div style={{ marginTop: 20 }}>
        <h3>Médicaments délivrés</h3>

        {Array.isArray(bonDelivrance.lignes) &&
        bonDelivrance.lignes.length > 0 ? (

          <div className="med-rows">

            {bonDelivrance.lignes.map((ligne, index) => (

              <div
                className="med-row"
                key={ligne.id || index}
              >

                <div className="med-row-header">
                  <strong>
                    {ligne.medicament?.nom || "Médicament"}
                  </strong>
                </div>

                <div className="med-row-grid">

                  <div className="form-group">
                    <label>Dosage</label>
                    <input
                      type="text"
                      value={
                        ligne.medicament?.dosage || ""
                      }
                      readOnly
                    />
                  </div>
                  <div className="form-group">
  <label>Forme</label>
  <input
    type="text"
    value={ligne.medicament?.forme || ""}
    readOnly
  />
</div>

                  <div className="form-group">
                    <label>Quantité délivrée</label>
                    <input
                      type="text"
                      value={
                        ligne.quantite_delivree || 0
                      }
                      readOnly
                    />
                  </div>

                  <div className="form-group">
                    <label>Prix unitaire</label>
                    <input
                      type="text"
                      value={`${Number(
                        ligne.prix_unitaire || 0
                      ).toFixed(2)} DA`}
                      readOnly
                    />
                  </div>

                  <div className="form-group">
                    <label>Total</label>
                    <input
                      type="text"
                      value={`${Number(
                        ligne.total_ligne || 0
                      ).toFixed(2)} DA`}
                      readOnly
                    />
                  </div>

                </div>

              </div>

            ))}

          </div>

        ) : (

          <div className="empty-page">
            <FileText size={35} />
            <p>Aucun médicament délivré.</p>
          </div>

        )}
      </div>

      {/* Total général */}
      <div
        style={{
          marginTop: 20,
          padding: "15px",
          borderRadius: "10px",
          background: "#f5f5f5",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <strong>Total général</strong>

        <strong style={{ fontSize: "20px" }}>
          {Number(
            bonDelivrance.total_general || 0
          ).toFixed(2)}{" "}
          DA
        </strong>
      </div>

      {/* Actions */}
      <div className="modal-actions">

        <button
          className="cancel-button"
          onClick={() => setShowBonModal(false)}
        >
          {t.close}
        </button>

        <button
          className="primary-modal-button"
          onClick={() => window.print()}
        >
          <Printer size={16} />
          Imprimer
        </button>

      </div>

    </div>
  </div>
)}

      {/* ================= PAIEMENT CCP MODAL ================= */}
      {showPaiementModal && (
        <div
          className="modal-overlay"
          onClick={() => !paiementSaving && setShowPaiementModal(null)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => !paiementSaving && setShowPaiementModal(null)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <Landmark size={26} />
            </div>

            <h2>{t.paymentInfo}</h2>

            <div className="profile-details" style={{ marginTop: 12 }}>
              <div>
                <span>{t.paymentAmount}</span>
                <strong style={{ fontSize: 20 }}>
                  {Number(paiementMontant).toFixed(2)} DA
                </strong>
              </div>
            </div>

            <form onSubmit={submitPaiement}>
              <div className="form-group">
                <label>{t.accountHolder}</label>
                <input
                  type="text"
                  value={paiementDraft.titulaire_ccp}
                  onChange={(e) =>
                    setPaiementDraft({ ...paiementDraft, titulaire_ccp: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>{t.ccpAccount}</label>
                <input
                  type="text"
                  value={paiementDraft.compte_ccp}
                  onChange={(e) =>
                    setPaiementDraft({ ...paiementDraft, compte_ccp: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>{t.paymentInstructions}</label>
                <textarea
                  className="textarea-input"
                  rows={3}
                  value={paiementDraft.instructions_paiement}
                  onChange={(e) =>
                    setPaiementDraft({
                      ...paiementDraft,
                      instructions_paiement: e.target.value,
                    })
                  }
                />
              </div>

              {paiementError && (
                <div className="error-message">
                  <AlertCircle size={17} />
                  {paiementError}
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  disabled={paiementSaving}
                  onClick={() => setShowPaiementModal(null)}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="primary-modal-button"
                  disabled={paiementSaving}
                >
                  <Check size={17} />
                  {paiementSaving ? "..." : t.sendToPatient}
                </button>
              </div>
            </form>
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

            <h2>{t.qrCode}</h2>
            <p className="profile-role">{getOrdonnanceUrl(showQrModal)}</p>

            <div className="qr-image-wrapper">
              <img src={getQrImageUrl(showQrModal)} alt="QR code ordonnance" />
            </div>

            <p className="qr-link">{getOrdonnanceUrl(showQrModal)}</p>

            <div className="modal-actions">
              <button className="cancel-button" onClick={() => setShowQrModal(null)}>
                {t.close}
              </button>
              <button className="primary-modal-button" onClick={() => window.print()}>
                <Printer size={16} />
                {t.print}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PharmacienDashboard;