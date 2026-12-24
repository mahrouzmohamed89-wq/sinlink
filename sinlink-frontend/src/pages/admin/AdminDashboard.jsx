import React, { useEffect, useState } from "react";
import axios from "axios";

import {
LayoutDashboard,
Users,
Stethoscope,
Pill,
Building2,
FileText,
MapPin,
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
ShieldCheck,
AlertCircle,
Camera,
Sun,
Moon,
Phone,
Search,
PieChart as PieChartIcon,
} from "lucide-react";

import {
PieChart,
Pie,
Cell,
Tooltip,
ResponsiveContainer,
} from "recharts";

import "./AdminDashboard.css";
import API_URL, { STORAGE_URL } from "../../config/api";

/* =========================================================
STATUT
========================================================= */

const STATUT_TO_UI = {
EN_ATTENTE: "pending",
ACTIF: "approved",
REFUSE: "rejected",
SUSPENDU: "rejected",
};

const UI_TO_STATUT = {
approved: "ACTIF",
rejected: "REFUSE",
};

/* =========================================================
DOCUMENT URL
========================================================= */

const buildDocumentUrl = (path) => {
  if (!path) return null;

  if (
    path.startsWith("http://") ||
    path.startsWith("https://")
  ) {
    return path;
  }

  return `${STORAGE_URL}/${path}`;
};

/* =========================================================
COMPONENT
========================================================= */

function AdminDashboard() {

/* =======================================================
GENERAL
======================================================= */

const [language, setLanguage] = useState("fr");
const [sidebarOpen, setSidebarOpen] = useState(true);
const [activePage, setActivePage] = useState("dashboard");

/* =======================================================
MODALS
======================================================= */

const [showProfile, setShowProfile] = useState(false);
const [showPassword, setShowPassword] = useState(false);
const [showSettings, setShowSettings] = useState(false);

/* =======================================================
SETTINGS
======================================================= */

const [soundEnabled, setSoundEnabled] = useState(true);
const [darkMode, setDarkMode] = useState(false);

/* =======================================================
NOTIFICATIONS
======================================================= */

const [notifications, setNotifications] = useState([]);
const [showNotifications, setShowNotifications] = useState(false);

/* =======================================================
DATA
======================================================= */

const [pharmacies, setPharmacies] = useState([]);
const [doctors, setDoctors] = useState([]);
const [pharmacists, setPharmacists] = useState([]);
const [patients, setPatients] = useState([]);
const [selectedPatient, setSelectedPatient] = useState(null);

/* =======================================================
SELECTED
======================================================= */

const [selectedDocument, setSelectedDocument] = useState(null);
const [selectedPharmacy, setSelectedPharmacy] = useState(null);

/* =======================================================
LOADING
======================================================= */

const [loading, setLoading] = useState(false);
const [profileLoading, setProfileLoading] = useState(false);

/* =======================================================
PASSWORD
======================================================= */

const [passwordData, setPasswordData] = useState({
current_password: "",
password: "",
password_confirmation: "",
});

const [passwordMessage, setPasswordMessage] = useState("");
const [passwordError, setPasswordError] = useState("");

/* =======================================================
GPS
======================================================= */

const [adminLocation, setAdminLocation] = useState(null);
const [gpsLoading, setGpsLoading] = useState(false);
const [gpsMessage, setGpsMessage] = useState("");

/* =======================================================
ADMIN PROFILE
======================================================= */

const [adminProfile, setAdminProfile] = useState({
id: null,
nom: "",
prenom: "",
name: "",
email: "",
photo: null,
});

const [editingProfile, setEditingProfile] = useState(false);

const [profileDraft, setProfileDraft] = useState({
id: null,
nom: "",
prenom: "",
name: "",
email: "",
photo: null,
photoFile: null,
});

const [profileMessage, setProfileMessage] = useState("");
const [profileError, setProfileError] = useState("");

/* =======================================================
MAP
======================================================= */

const [showMapModal, setShowMapModal] = useState(false);
const [mapModalData, setMapModalData] = useState(null);

/* =======================================================
TRANSLATIONS
======================================================= */

const translations = {

fr: {

  adminSpace: "ESPACE ADMINISTRATEUR",
  administration: "ADMINISTRATION",

  dashboard: "Tableau de bord",
  doctors: "Médecins",
  pharmacists: "Pharmaciens",
  pharmacies: "Pharmacies",
  patients: "Patients",
  documents: "Dossiers professionnels",

  notifications: "Notifications",
  profile: "Mon profil",
  settings: "Paramètres",
  logout: "Déconnexion",

  welcome:
    "Bienvenue dans votre espace administrateur",

  overview:
    "Vue générale de la plateforme",

  totalDoctors:
    "Total médecins",

  totalPharmacists:
    "Total pharmaciens",

  totalPharmacies:
    "Total pharmacies",

  totalPatients:
    "Total patients",

  pending:
    "En attente",

  approved:
    "Approuvé",

  rejected:
    "Refusé",

  pharmacyVerification:
    "Vérification des pharmacies",

  professionalDocuments:
    "Dossiers des professionnels",

  pharmacyName:
    "Pharmacie",

  pharmacistName:
    "Pharmacien",

  doctorName:
    "Médecin",

  address:
    "Adresse",

  status:
    "Statut",

  actions:
    "Actions",

  location:
    "Localisation",

  verifyLocation:
    "Vérifier la localisation",

  openMap:
    "Ouvrir dans Google Maps",

  mapVerifyHint:
    "Vérifiez que cette pharmacie existe réellement à cette adresse.",

  phone:
    "Téléphone",

  useGps:
    "Utiliser mon GPS",

  gpsActive:
    "Localisation GPS active",

  gpsUnavailable:
    "Aucune position détectée",

  viewDocument:
    "Voir le dossier",

  accept:
    "Accepter",

  reject:
    "Refuser",

  close:
    "Fermer",

  changePassword:
    "Modifier le mot de passe",

  currentPassword:
    "Mot de passe actuel",

  newPassword:
    "Nouveau mot de passe",

  confirmPassword:
    "Confirmer le mot de passe",

  change:
    "Modifier",

  cancel:
    "Annuler",

  passwordSuccess:
    "Mot de passe modifié avec succès.",

  passwordMismatch:
    "Les mots de passe ne correspondent pas.",

  passwordShort:
    "Le mot de passe doit contenir au moins 8 caractères.",

  language:
    "Langue",

  soundNotifications:
    "Son des notifications",

  soundOn:
    "Activé",

  soundOff:
    "Désactivé",

  appearance:
    "Apparence",

  appearanceDesc:
    "Basculer entre le mode clair et le mode sombre",

  editProfile:
    "Modifier le profil",

  fullName:
    "Nom complet",

  emailAddress:
    "Adresse email",

  save:
    "Enregistrer",

  profileUpdated:
    "Profil mis à jour avec succès.",

  profileError:
    "Erreur lors de la mise à jour du profil.",

  noNotifications:
    "Aucune notification",

  newNotification:
    "Nouvelle notification",

  doctorRequest:
    "Nouveau dossier médecin en attente.",

  pharmacistRequest:
    "Nouveau dossier pharmacien en attente.",

  pharmacyRequest:
    "Nouvelle pharmacie en attente de vérification.",

  document:
    "Document professionnel",

  pdfPreview:
    "Aperçu du document PDF",

  confirmAccept:
    "Voulez-vous accepter cette demande ?",

  confirmReject:
    "Voulez-vous refuser cette demande ?",

  verified:
    "Vérifiée",

  notVerified:
    "Non vérifiée",

  recentRequests:
    "Demandes récentes",

  quickActions:
    "Actions rapides",

  manageDoctors:
    "Gérer les médecins",

  managePharmacists:
    "Gérer les pharmaciens",

  managePharmacies:
    "Vérifier les pharmacies",

  manageDocuments:
    "Vérifier les dossiers",

  distribution:
    "Répartition de la plateforme",

  distributionDesc:
    "Part de chaque catégorie",

  requestedPharmacy:
    "Pharmacie demandée",

  pharmacyToVerify:
    "Pharmacie à vérifier",

  requester:
    "Demandée par",

  noPharmacies:
    "Aucune pharmacie à vérifier.",
},

ar: {

  adminSpace:
    "مساحة المسؤول",

  administration:
    "الإدارة",

  dashboard:
    "لوحة التحكم",

  doctors:
    "الأطباء",

  pharmacists:
    "الصيادلة",

  pharmacies:
    "الصيدليات",

  patients:
    "المرضى",

  documents:
    "الملفات المهنية",

  notifications:
    "الإشعارات",

  profile:
    "ملفي الشخصي",

  settings:
    "الإعدادات",

  logout:
    "تسجيل الخروج",

  welcome:
    "مرحباً بك في مساحة المسؤول",

  overview:
    "نظرة عامة على المنصة",

  totalDoctors:
    "إجمالي الأطباء",

  totalPharmacists:
    "إجمالي الصيادلة",

  totalPharmacies:
    "إجمالي الصيدليات",

  totalPatients:
    "إجمالي المرضى",

  pending:
    "قيد الانتظار",

  approved:
    "مقبول",

  rejected:
    "مرفوض",

  pharmacyVerification:
    "التحقق من الصيدليات",

  professionalDocuments:
    "ملفات المهنيين",

  pharmacyName:
    "الصيدلية",

  pharmacistName:
    "الصيدلي",

  doctorName:
    "الطبيب",

  address:
    "العنوان",

  status:
    "الحالة",

  actions:
    "الإجراءات",

  location:
    "الموقع",

  verifyLocation:
    "التحقق من الموقع",

  openMap:
    "فتح في خرائط Google",

  mapVerifyHint:
    "تحقق من وجود هذه الصيدلية فعلاً في هذا العنوان.",

  phone:
    "الهاتف",

  useGps:
    "استخدام موقعي GPS",

  gpsActive:
    "موقع GPS مفعل",

  gpsUnavailable:
    "لم يتم رصد أي موقع",

  viewDocument:
    "عرض الملف",

  accept:
    "قبول",

  reject:
    "رفض",

  close:
    "إغلاق",

  changePassword:
    "تغيير كلمة المرور",

  currentPassword:
    "كلمة المرور الحالية",

  newPassword:
    "كلمة المرور الجديدة",

  confirmPassword:
    "تأكيد كلمة المرور",

  change:
    "تغيير",

  cancel:
    "إلغاء",

  passwordSuccess:
    "تم تغيير كلمة المرور بنجاح.",

  passwordMismatch:
    "كلمتا المرور غير متطابقتين.",

  passwordShort:
    "يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل.",

  language:
    "اللغة",

  soundNotifications:
    "صوت الإشعارات",

  soundOn:
    "مفعل",

  soundOff:
    "متوقف",

  appearance:
    "المظهر",

  appearanceDesc:
    "التبديل بين الوضع الفاتح والوضع الداكن",

  editProfile:
    "تعديل الملف الشخصي",

  fullName:
    "الاسم الكامل",

  emailAddress:
    "البريد الإلكتروني",

  save:
    "حفظ",

  profileUpdated:
    "تم تحديث الملف الشخصي بنجاح.",

  profileError:
    "حدث خطأ أثناء تحديث الملف الشخصي.",

  noNotifications:
    "لا توجد إشعارات",

  newNotification:
    "إشعار جديد",

  doctorRequest:
    "ملف طبيب جديد في انتظار المراجعة.",

  pharmacistRequest:
    "ملف صيدلي جديد في انتظار المراجعة.",

  pharmacyRequest:
    "صيدلية جديدة في انتظار التحقق.",

  document:
    "الوثيقة المهنية",

  pdfPreview:
    "معاينة ملف PDF",

  confirmAccept:
    "هل تريد قبول هذا الطلب؟",

  confirmReject:
    "هل تريد رفض هذا الطلب؟",

  verified:
    "تم التحقق",

  notVerified:
    "لم يتم التحقق",

  recentRequests:
    "الطلبات الأخيرة",

  quickActions:
    "إجراءات سريعة",

  manageDoctors:
    "إدارة الأطباء",

  managePharmacists:
    "إدارة الصيادلة",

  managePharmacies:
    "التحقق من الصيدليات",

  manageDocuments:
    "التحقق من الملفات",

  distribution:
    "توزيع المنصة",

  distributionDesc:
    "نسبة كل فئة",

  requestedPharmacy:
    "الصيدلية المطلوبة",

  pharmacyToVerify:
    "صيدلية في انتظار التحقق",

  requester:
    "طالبها",

  noPharmacies:
    "لا توجد صيدليات للتحقق.",
},

};

const t = translations[language];

/* =======================================================
LANGUAGE
======================================================= */

useEffect(() => {

document.documentElement.lang = language;

document.documentElement.dir =
  language === "ar"
    ? "rtl"
    : "ltr";

}, [language]);

/* =======================================================
FETCH ADMIN PROFILE
======================================================= */

const fetchAdminProfile = async () => {

try {

const res = await axios.get(
  `${API_URL}/admin/profile`,
  {
    withCredentials: true,
  }
);
  console.log(
    "ADMIN PROFILE:",
    res.data
  );

  const admin =
    res.data.admin ||
    res.data.user ||
    res.data;

  if (!admin) return;

  const nom =
    admin.nom || "";

  const prenom =
    admin.prenom || "";

  const name =
    `${prenom} ${nom}`.trim() ||
    admin.name ||
    "Admin";

  const photo =
    admin.photo
      ? buildDocumentUrl(admin.photo)
      : null;

  const profile = {
    id: admin.id || null,
    nom,
    prenom,
    name,
    email: admin.email || "",
    photo,
  };

  setAdminProfile(profile);

  setProfileDraft({
    ...profile,
    photoFile: null,
  });

} catch (error) {

  console.error(
    "Erreur chargement profil admin:",
    error.response?.data || error
  );

  /*
   * Si le backend refuse le GET,
   * on garde le profil local par défaut.
   */

  if (!adminProfile.name) {

    const fallback = {
      id: null,
      nom: "Admin",
      prenom: "",
      name: "Admin",
      email: "admin@sinlink.com",
      photo: null,
    };

    setAdminProfile(fallback);

    setProfileDraft({
      ...fallback,
      photoFile: null,
    });
  }
}

};

/* =======================================================
FETCH DOCTORS
======================================================= */

const fetchDoctors = async () => {

try {

  const res =
    await axios.get(
      `${API_URL}/medecins`
    );

  setDoctors(
    res.data.medecins || []
  );

} catch (error) {

  console.error(
    "Erreur chargement médecins:",
    error
  );
}

};

/* =======================================================
FETCH PHARMACISTS
======================================================= */

const fetchPharmacists = async () => {

try {

  const res =
    await axios.get(
      `${API_URL}/pharmaciens`
    );

  console.log(
    "PHARMACIENS ADMIN:",
    res.data
  );

  setPharmacists(
    res.data.pharmaciens || []
  );

} catch (error) {

  console.error(
    "Erreur chargement pharmaciens:",
    error
  );
}

};

/* =======================================================
FETCH PATIENTS
======================================================= */

const fetchPatients = async () => {

try {

  const res =
    await axios.get(
      `${API_URL}/patients`
    );

  setPatients(
    Array.isArray(res.data)
      ? res.data
      : res.data.patients || []
  );

} catch (error) {

  console.error(
    "Erreur chargement patients:",
    error
  );

  setPatients([]);
}

};

const deletePatientFromDatabase = async () => {
  if (!selectedPatient) return;

  try {

  await axios.delete(
  `${API_URL}/patients/${selectedPatient.id}`,
  {
    withCredentials: true,
    headers: {
      Accept: "application/json",
    },
  }
);

    // نحيوه مباشرة من القائمة
    setPatients((prev) =>
      prev.filter(
        (patient) =>
          patient.id !== selectedPatient.id
      )
    );

    setSelectedPatient(null);

    console.log("Patient supprimé définitivement");

  } catch (error) {

    console.error(
      "Erreur suppression patient:",
      error
    );

    alert(
      error.response?.data?.message ||
      "Erreur lors de la suppression du patient."
    );
  }
};


/* =======================================================
FETCH PHARMACIES
======================================================= */


/* FETCH PHARMACIES */
const fetchPharmacies = async () => {
  try {
    const res = await axios.get(
      `${API_URL}/pharmacies`,
      {
        withCredentials: true,
        headers: {
          Accept: "application/json",
        },
      }
    );

    console.log("PHARMACIES ADMIN:", res.data);

    const data = res.data;

    const list = Array.isArray(data)
      ? data
      : Array.isArray(data.pharmacies)
      ? data.pharmacies
      : Array.isArray(data.data)
      ? data.data
      : [];

    setPharmacies(list);

  } catch (error) {
    console.error(
      "Erreur chargement pharmacies:",
      error.response?.status,
      error.response?.data || error.message
    );

    setPharmacies([]);
  }
};

/* =======================================================
LOAD DATA
======================================================= */

useEffect(() => {

fetchAdminProfile();

setLoading(true);

Promise.all([
  fetchDoctors(),
  fetchPharmacists(),
  fetchPatients(),
  fetchPharmacies(),
]).finally(() => {

  setLoading(false);

});

}, []);

/* =======================================================
NOTIFICATIONS
======================================================= */

useEffect(() => {
  const fetchNotifications = async () => {
    try {
     const response = await axios.get(
  `${API_URL}/admin/notifications`,
  {
    withCredentials: true,
    headers: {
      Accept: "application/json",
    },
  }
);
      const data = Array.isArray(response.data)
        ? response.data
        : response.data.notifications || [];

      const formattedNotifications = data.map((notification) => ({
        id: notification.id,
        message:
          notification.contenu || notification.titre,
        title: notification.titre,
        time: new Date(
          notification.created_at
        ).toLocaleString(
          language === "fr"
            ? "fr-FR"
            : "ar-DZ",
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
        "Erreur lors du chargement des notifications admin:",
        error
      );
    }
  };

  fetchNotifications();
}, [language]);

/* =======================================================
NOTIFICATION SOUND
======================================================= */

const playNotificationSound = () => {

if (!soundEnabled) return;

try {

  const AudioContext =
    window.AudioContext ||
    window.webkitAudioContext;

  if (!AudioContext) return;

  const audioContext =
    new AudioContext();

  const oscillator =
    audioContext.createOscillator();

  const gainNode =
    audioContext.createGain();

  oscillator.type = "sine";

  oscillator.frequency.setValueAtTime(
    700,
    audioContext.currentTime
  );

  gainNode.gain.setValueAtTime(
    0.15,
    audioContext.currentTime
  );

  oscillator.connect(gainNode);

  gainNode.connect(
    audioContext.destination
  );

  oscillator.start();

  oscillator.frequency.exponentialRampToValueAtTime(
    1000,
    audioContext.currentTime + 0.15
  );

  gainNode.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + 0.5
  );

  oscillator.stop(
    audioContext.currentTime + 0.5
  );

} catch (error) {

  console.log(
    "Notification sound unavailable."
  );
}

};

/* =======================================================
GPS
======================================================= */

const getAdminLocation = () => {

if (!navigator.geolocation) {

  setGpsMessage(
    t.gpsUnavailable
  );

  return;
}

setGpsLoading(true);
setGpsMessage("");

navigator.geolocation.getCurrentPosition(

  (position) => {

    const location = {
      latitude:
        position.coords.latitude,

      longitude:
        position.coords.longitude,
    };

    setAdminLocation(location);

    setGpsLoading(false);

    setGpsMessage(
      t.gpsActive
    );
  },

  () => {

    setGpsLoading(false);

    setGpsMessage(
      t.gpsUnavailable
    );
  },

  {
    enableHighAccuracy: true,
    timeout: 10000,
  }
);

};

/* =======================================================
GOOGLE MAPS
======================================================= */

const openGoogleMaps = (pharmacy) => {

const name =
  pharmacy.name ||
  pharmacy.nom ||
  "";

const address =
  pharmacy.address ||
  pharmacy.adresse ||
  "";

const query = [
  name,
  address,
]
  .filter(Boolean)
  .join(", ");

setMapModalData({
  name,
  address,
  query,
});

setShowMapModal(true);

};

/* =======================================================
UPDATE PROFESSIONAL STATUS
======================================================= */

const updateProfessionalStatus = async (
type,
userId,
status
) => {

const confirmation =
  status === "approved"
    ? window.confirm(
        t.confirmAccept
      )
    : window.confirm(
        t.confirmReject
      );

if (!confirmation) return;

const statut =
  UI_TO_STATUT[status];

try {

  if (type === "doctor") {

    await axios.put(
      `${API_URL}/medecins/${userId}/status`,
      {
        statut,
      }
    );

    setDoctors((prev) =>
      prev.map((doctor) =>
        doctor.user_id === userId
          ? {
              ...doctor,
              user: {
                ...doctor.user,
                statut,
              },
            }
          : doctor
      )
    );
  }

  if (type === "pharmacist") {

    await axios.put(
      `${API_URL}/pharmaciens/${userId}/status`,
      {
        statut,
      }
    );

    setPharmacists((prev) =>
      prev.map((pharmacist) =>
        pharmacist.user_id === userId
          ? {
              ...pharmacist,
              user: {
                ...pharmacist.user,
                statut,
              },
            }
          : pharmacist
      )
    );
  }

} catch (error) {

  console.error(
    "Erreur statut:",
    error.response?.data || error
  );

  window.alert(
    error.response?.data?.message ||
    "Une erreur est survenue lors de la mise à jour du statut."
  );
}

};

/* =======================================================
PASSWORD
======================================================= */

const handlePasswordChange = async (e) => {

e.preventDefault();

setPasswordError("");
setPasswordMessage("");

if (
  passwordData.password.length < 8
) {

  setPasswordError(
    t.passwordShort
  );

  return;
}

if (
  passwordData.password !==
  passwordData.password_confirmation
) {

  setPasswordError(
    t.passwordMismatch
  );

  return;
}
try {
  /*
   * إذا عندك route password في Laravel
   * بدليه هنا إذا كان مختلف.
   */
  await axios.put(
    `${API_URL}/admin/password`,
    passwordData,
    {
      withCredentials: true,
      headers: {
        Accept: "application/json",
      },
    }
  );

  setPasswordMessage(
    t.passwordSuccess
  );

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

  console.error(
    "Erreur password:",
    error.response?.data || error
  );

  setPasswordError(
    error.response?.data?.message ||
    "Une erreur est survenue."
  );
}

};

/* =======================================================
PROFILE MODAL
======================================================= */

const openProfileModal = async () => {



setEditingProfile(false);
setProfileMessage("");
setProfileError("");

setShowProfile(true);

};

/* =======================================================
PHOTO CHANGE
======================================================= */

const handlePhotoChange = (e) => {

const file =
  e.target.files?.[0];

if (!file) return;

if (
  !file.type.startsWith("image/")
) {

  alert(
    "Veuillez sélectionner une image."
  );

  return;
}

if (
  file.size > 5 * 1024 * 1024
) {

  alert(
    "La taille de l'image ne doit pas dépasser 5 MB."
  );

  return;
}

const reader =
  new FileReader();

reader.onload = () => {

  setProfileDraft((prev) => ({
    ...prev,

    photo:
      reader.result,

    photoFile:
      file,
  }));
};

reader.readAsDataURL(file);

};

/* =======================================================
SAVE ADMIN PROFILE
======================================================= */

const handleProfileSave = async (e) => {

e.preventDefault();

setProfileMessage("");
setProfileError("");
setProfileLoading(true);

try {

  const formData =
    new FormData();

  /*
   * On sépare prénom et nom.
   *
   * Si le champ name contient par exemple:
   * "Sina Admin"
   *
   * on garde le nom actuel et le prénom actuel
   * si les deux existent.
   */

 let nom = "";
let prenom = "";

const parts = profileDraft.name
  .trim()
  .split(/\s+/);

if (parts.length > 1) {
  prenom = parts.shift();
  nom = parts.join(" ");
} else {
  nom = profileDraft.name.trim();
  prenom = profileDraft.prenom || "Admin";
}

  /*
   * Si on n'a pas nom/prenom séparés,
   * on utilise le champ name.
   */

  if (!nom && !prenom) {

    const parts =
      profileDraft.name
        .trim()
        .split(/\s+/);

    if (parts.length > 1) {

      prenom =
        parts.shift();

      nom =
        parts.join(" ");

    } else {

      nom =
        profileDraft.name.trim();
    }
  }

 formData.append("nom", nom);
formData.append("prenom", prenom || profileDraft.name || "");
formData.append("email", profileDraft.email);
  formData.append("_method", "PUT");

  /*
   * IMPORTANT:
   * On envoie le vrai fichier.
   * Pas seulement le preview Base64.
   */

 if (profileDraft.photoFile) {
  console.log("PHOTO ENVOYEE:", profileDraft.photoFile);

  formData.append(
    "photo",
    profileDraft.photoFile
  );
}

  /*
   * Laravel route = PUT
   */
const res = await axios.post(
  `${API_URL}/admin/profile`,
  formData,
  {
    withCredentials: true,
    headers: {
      Accept: "application/json",
      "Content-Type": "multipart/form-data",
    },
  }
);

  console.log(
    "PROFILE UPDATED:",
    res.data
  );
  console.log("PHOTO RETOURNEE:", res.data.admin?.photo);

  const admin =
    res.data.admin ||
    res.data.user ||
    res.data;

  /*
   * تحديث الواجهة مباشرة
   */

  if (admin) {

    const newNom =
      admin.nom ??
      nom;

    const newPrenom =
      admin.prenom ??
      prenom;

    const newName =
      `${newPrenom} ${newNom}`.trim() ||
      profileDraft.name;

    const newPhoto =
      admin.photo
        ? buildDocumentUrl(
            admin.photo
          )
        : profileDraft.photo;
          alert("PHOTO URL:\n" + newPhoto);

    const updatedProfile = {

      id:
        admin.id ??
        profileDraft.id,

      nom:
        newNom,

      prenom:
        newPrenom,

      name:
        newName,

      email:
        admin.email ??
        profileDraft.email,

      photo:
        newPhoto,
    };

    setAdminProfile(
      updatedProfile
    );

    setProfileDraft({
      ...updatedProfile,
      photoFile: null,
    });

  } else {

    /*
     * إذا Laravel ما رجعش admin
     * نحدث الواجهة بالبيانات المرسلة.
     */

    const updatedProfile = {

      ...profileDraft,

      nom,

      prenom,

      name:
        `${prenom} ${nom}`.trim() ||
        profileDraft.name,

    };

    delete updatedProfile.photoFile;

    setAdminProfile(
      updatedProfile
    );

    setProfileDraft({
      ...updatedProfile,
      photoFile: null,
    });
  }

  setProfileMessage(
    t.profileUpdated
  );

  setEditingProfile(false);

  /*
   * نعاودو GET باش نتأكدو أن البيانات
   * جاية فعلاً من قاعدة البيانات.
   */


} catch (error) {

  console.error(
    "Erreur modification profil admin:",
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

/* =======================================================
NOTIFICATIONS
======================================================= */

const unreadNotifications =
notifications.filter(
(notification) =>
!notification.read
).length;

const markNotificationsAsRead = async () => {
  try {
    await axios.put(
      `${API_URL}/admin/notifications/read-all`,
      {},
    {
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
}
    );

    // تحديث الواجهة مباشرة
    setNotifications((prev) =>
      prev.map((notification) => ({
        ...notification,
        read: true,
      }))
    );

  } catch (error) {
    console.error(
      "Erreur lors de la lecture des notifications admin:",
      error
    );
  }
};

/* =======================================================
STATISTICS
======================================================= */

const statistics = [

{
  title:
    t.totalDoctors,

  value:
    String(
      doctors.length
    ),

  icon:
    Stethoscope,

  className:
    "stat-doctors",
},

{
  title:
    t.totalPharmacists,

  value:
    String(
      pharmacists.length
    ),

  icon:
    Pill,

  className:
    "stat-pharmacists",
},

{
  title:
    t.totalPharmacies,

  value:
    String(
      pharmacies.length
    ),

  icon:
    Building2,

  className:
    "stat-pharmacies",
},

{
  title:
    t.totalPatients,

  value:
    String(
      patients.length
    ),

  icon:
    Users,

  className:
    "stat-patients",
},

];

/* =======================================================
DISTRIBUTION
======================================================= */

const distributionData =
statistics.map((stat) => ({

  name:
    stat.title,

  value:
    Number(
      String(stat.value)
        .replace(
          /[^0-9]/g,
          ""
        )
    ),
}));

const distributionColors = [
"#075b55",
"#c5a35b",
"#3f6294",
"#765a91",
];

const distributionTotal =
distributionData.reduce(
(sum, item) =>
sum + item.value,
0
);

/* =======================================================
SIDEBAR
======================================================= */

const menuItems = [

{
  id:
    "dashboard",

  label:
    t.dashboard,

  icon:
    LayoutDashboard,
},

{
  id:
    "doctors",

  label:
    t.doctors,

  icon:
    Stethoscope,
},

{
  id:
    "pharmacists",

  label:
    t.pharmacists,

  icon:
    Pill,
},

{
  id:
    "pharmacies",

  label:
    t.pharmacies,

  icon:
    Building2,
},

{
  id:
    "patients",

  label:
    t.patients,

  icon:
    Users,
},

{
  id:
    "documents",

  label:
    t.documents,

  icon:
    FileText,
},

];

/* =======================================================
RENDER
======================================================= */

return (

<div
  className={
    `admin-container ${
      language === "ar"
        ? "rtl"
        : "ltr"
    } ${
      darkMode
        ? "dark-mode"
        : ""
    }`
  }
>

  {/* =================================================
      SIDEBAR
  ================================================= */}

  <aside
    className={
      `admin-sidebar ${
        sidebarOpen
          ? "sidebar-open"
          : "sidebar-closed"
      }`
    }
  >

    <div className="sidebar-top">

      <button
        className="sidebar-toggle"
        onClick={() =>
          setSidebarOpen(
            !sidebarOpen
          )
        }
      >

        {sidebarOpen ? (
          <X size={18} />
        ) : (
          <Menu size={20} />
        )}

      </button>

      {sidebarOpen && (

        <div className="logo-section">

          <div className="logo-wrapper">

            <img
              src="/logo.png"
              alt="SinLink"
              className="admin-logo"

              onError={(e) => {
                e.currentTarget.style.display =
                  "none";
              }}
            />

            <div className="logo-fallback">

              <span className="logo-cross">
                ✚
              </span>

              <span>
                SinLink
              </span>

            </div>

          </div>

          <div className="admin-space-title">
            {t.adminSpace}
          </div>

        </div>

      )}

    </div>

    {sidebarOpen && (

      <div className="sidebar-content">

        <div className="sidebar-section-title">
          {t.administration}
        </div>

        <nav className="sidebar-menu">

          {menuItems.map(
            (item) => {

              const Icon =
                item.icon;

              return (

                <button
                  key={item.id}
                  className={
                    `sidebar-item ${
                      activePage ===
                      item.id
                        ? "active"
                        : ""
                    }`
                  }

                  onClick={() =>
                    setActivePage(
                      item.id
                    )
                  }
                >

                  <Icon size={20} />

                  <span>
                    {item.label}
                  </span>

                </button>
              );
            }
          )}

        </nav>

        <div className="sidebar-bottom">

          <button
            className="sidebar-item"
            onClick={
              openProfileModal
            }
          >

            <UserCircle size={20} />

            <span>
              {t.profile}
            </span>

          </button>

          <button
            className="sidebar-item"
            onClick={() =>
              setShowPassword(
                true
              )
            }
          >

            <Lock size={20} />

            <span>
              {t.changePassword}
            </span>

          </button>

          <button
            className="sidebar-item"
            onClick={() =>
              setShowSettings(
                true
              )
            }
          >

            <Settings size={20} />

            <span>
              {t.settings}
            </span>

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

            <span>
              {t.logout}
            </span>

          </button>

        </div>

      </div>

    )}

  </aside>

  {/* =================================================
      MAIN
  ================================================= */}

  <main className="admin-main">

    {/* =================================================
        HEADER
    ================================================= */}

    <header className="admin-header">

      <div className="header-left">

        {!sidebarOpen && (

          <button
            className="mobile-menu-button"
            onClick={() =>
              setSidebarOpen(
                true
              )
            }
          >

            <Menu size={22} />

          </button>
        )}

        <div>

          <h1>
            {t.dashboard}
          </h1>

          <p>
            {t.overview}
          </p>

        </div>

      </div>

      <div className="header-right">

        <div className="language-box">

          <Globe size={18} />

          <select
            value={language}
            onChange={(e) =>
              setLanguage(
                e.target.value
              )
            }
          >

            <option value="fr">
              Français
            </option>

            <option value="ar">
              العربية
            </option>

          </select>

        </div>

        <div className="notification-container">

          <button
            className="icon-button"

            onClick={() => {

              setShowNotifications(
                !showNotifications
              );

              if (
                !showNotifications
              ) {

                markNotificationsAsRead();

                playNotificationSound();
              }

            }}
          >

            <Bell size={21} />

            {unreadNotifications >
              0 && (

              <span className="notification-badge">
                {
                  unreadNotifications
                }
              </span>

            )}

          </button>

          {showNotifications && (

            <div className="notification-dropdown">

              <div className="notification-header">

                <strong>
                  {t.notifications}
                </strong>

                <button
                  onClick={() =>
                    setSoundEnabled(
                      !soundEnabled
                    )
                  }
                >

                  {soundEnabled ? (
                    <Volume2
                      size={18}
                    />
                  ) : (
                    <VolumeX
                      size={18}
                    />
                  )}

                </button>

              </div>

              {notifications.length ===
              0 ? (

                <div className="empty-notifications">
                  {t.noNotifications}
                </div>

              ) : (

                notifications.map(
                  (notification) => (

                    <div
                      className="notification-item"
                      key={
                        notification.id
                      }
                    >

                      <div className="notification-icon">

                        <Bell
                          size={17}
                        />

                      </div>

                      <div>

                        <p>
                          {
                            notification.message
                          }
                        </p>

                        <small>
                          {
                            notification.time
                          }
                        </small>

                      </div>

                    </div>
                  )
                )
              )}

            </div>
          )}

        </div>

        <button
          className="admin-profile-button"
          onClick={
            openProfileModal
          }
        >

          <div className="admin-avatar">

            {adminProfile.photo ? (

              <img
                src={
                  adminProfile.photo
                }
                alt={
                  adminProfile.name
                }
              />

            ) : (

              (
                adminProfile.name ||
                "A"
              )
                .charAt(0)
                .toUpperCase()

            )}

          </div>

          <div className="admin-profile-info">

            <strong>
              {
                adminProfile.name ||
                "Admin"
              }
            </strong>

            <span>
              Administrateur
            </span>

          </div>

          <ChevronDown
            size={17}
          />

        </button>

      </div>

    </header>

    {/* =================================================
        CONTENT
    ================================================= */}

    <section className="admin-content">

      {/* =================================================
          DASHBOARD
      ================================================= */}

      {activePage ===
        "dashboard" && (

        <>

          <div className="welcome-card">

            <div>

              <span className="welcome-label">
                SinLink
              </span>

              <h2>
                {t.welcome}
              </h2>

              <p>
                {t.overview}
              </p>

            </div>

            <ShieldCheck
              size={70}
            />

          </div>

          <div className="stats-grid">

            {statistics.map(
              (stat) => {

                const Icon =
                  stat.icon;

                return (

                  <div
                    className={
                      `stat-card ${
                        stat.className
                      }`
                    }
                    key={
                      stat.title
                    }
                  >

                    <div className="stat-icon">

                      <Icon
                        size={24}
                      />

                    </div>

                    <div>

                      <span>
                        {
                          stat.title
                        }
                      </span>

                      <strong>
                        {
                          stat.value
                        }
                      </strong>

                    </div>

                  </div>
                );
              }
            )}

          </div>

          <div className="stats-chart-row">

            <div className="chart-card">

              <div className="chart-card-header">

                <h3>
                  {t.distribution}
                </h3>

                <span>
                  {
                    t.distributionDesc
                  }
                </span>

              </div>

              <ResponsiveContainer
                width="100%"
                height={240}
              >

                <PieChart>

                  <Pie
                    data={
                      distributionData
                    }
                    dataKey="value"
                    nameKey="name"
                    innerRadius="62%"
                    outerRadius="90%"
                    paddingAngle={3}
                    stroke="none"
                  >

                    {distributionData.map(
                      (
                        entry,
                        index
                      ) => (

                        <Cell
                          key={`cell-${index}`}
                          fill={
                            distributionColors[
                              index %
                                distributionColors.length
                            ]
                          }
                        />
                      )
                    )}

                  </Pie>

                  <Tooltip
                    formatter={(
                      value
                    ) => [
                      value,
                      "",
                    ]}
                  />

                </PieChart>

              </ResponsiveContainer>

            </div>

            <div className="chart-card">

              <div className="chart-card-header">

                <h3>

                  <PieChartIcon
                    size={16}
                    style={{
                      marginRight: 6,
                      verticalAlign:
                        "-3px",
                    }}
                  />

                  {t.overview}

                </h3>

              </div>

              <div className="chart-legend-list">

                {distributionData.map(
                  (
                    entry,
                    index
                  ) => {

                    const percent =
                      distributionTotal
                        ? Math.round(
                            (entry.value /
                              distributionTotal) *
                              100
                          )
                        : 0;

                    return (

                      <div
                        className="chart-legend-item"
                        key={
                          entry.name
                        }
                      >

                        <div className="chart-legend-item-left">

                          <span
                            className="chart-legend-dot"
                            style={{
                              background:
                                distributionColors[
                                  index %
                                    distributionColors.length
                                ],
                            }}
                          />

                          <span>
                            {
                              entry.name
                            }
                          </span>

                        </div>

                        <strong>
                          {percent}%
                        </strong>

                      </div>
                    );
                  }
                )}

              </div>

            </div>

          </div>

          <div className="section-title">

            <h2>
              {t.quickActions}
            </h2>

          </div>

          <div className="quick-actions">

            <button
              onClick={() =>
                setActivePage(
                  "doctors"
                )
              }
            >

              <Stethoscope
                size={23}
              />

              <span>
                {
                  t.manageDoctors
                }
              </span>

            </button>

            <button
              onClick={() =>
                setActivePage(
                  "pharmacists"
                )
              }
            >

              <Pill size={23} />

              <span>
                {
                  t.managePharmacists
                }
              </span>

            </button>

            <button
              onClick={() =>
                setActivePage(
                  "pharmacies"
                )
              }
            >

              <MapPin size={23} />

              <span>
                {
                  t.managePharmacies
                }
              </span>

            </button>

            <button
              onClick={() =>
                setActivePage(
                  "documents"
                )
              }
            >

              <FileText
                size={23}
              />

              <span>
                {
                  t.manageDocuments
                }
              </span>

            </button>

          </div>

        </>
      )}

      {/* =================================================
          DOCTORS
      ================================================= */}

      {activePage ===
        "doctors" && (

        <div className="page-card">

          <div className="page-card-header">

            <div>

              <h2>
                {t.doctors}
              </h2>

              <p>
                {
                  t.professionalDocuments
                }
              </p>

            </div>

            <Stethoscope
              size={30}
            />

          </div>

          <div className="table-container">

            <table>

              <thead>

                <tr>

                  <th>
                    {
                      t.doctorName
                    }
                  </th>

                  <th>
                    Spécialité
                  </th>

                  <th>
                    N° ordre
                  </th>

                  <th>
                    {t.status}
                  </th>

                  <th>
                    {t.actions}
                  </th>

                </tr>

              </thead>

              <tbody>

                {doctors.map(
                  (doctor) => {

                    const uiStatus =
                      STATUT_TO_UI[
                        doctor.user
                          ?.statut
                      ] ||
                      "pending";

                    return (

                      <tr
                        key={
                          doctor.user_id
                        }
                      >

                        <td>

                          <strong>

                            {
                              doctor
                                .user
                                ?.prenom
                            }{" "}

                            {
                              doctor
                                .user
                                ?.nom
                            }

                          </strong>

                        </td>

                        <td>
                          {
                            doctor.specialite
                          }
                        </td>

                        <td>
                          {
                            doctor.numero_ordre
                          }
                        </td>

                        <td>

                          <span
                            className={
                              `status ${
                                uiStatus
                              }`
                            }
                          >

                            {uiStatus ===
                            "pending"
                              ? t.pending
                              : uiStatus ===
                                "approved"
                              ? t.approved
                              : t.rejected}

                          </span>

                        </td>

                        <td>

                          <div className="action-buttons">

                            <button
                              className="view-button"
                              onClick={() =>
                                setSelectedDocument(
                                  {
                                    type:
                                      "doctor",
                                    data:
                                      doctor,
                                  }
                                )
                              }
                            >

                              <Eye
                                size={16}
                              />

                              {
                                t.viewDocument
                              }

                            </button>

                            {uiStatus ===
                              "pending" && (

                              <>

                                <button
                                  className="accept-button"
                                  onClick={() =>
                                    updateProfessionalStatus(
                                      "doctor",
                                      doctor.user_id,
                                      "approved"
                                    )
                                  }
                                >

                                  <Check
                                    size={
                                      16
                                    }
                                  />

                                </button>

                                <button
                                  className="reject-button"
                                  onClick={() =>
                                    updateProfessionalStatus(
                                      "doctor",
                                      doctor.user_id,
                                      "rejected"
                                    )
                                  }
                                >

                                  <XCircle
                                    size={
                                      16
                                    }
                                  />

                                </button>

                              </>
                            )}

                          </div>

                        </td>

                      </tr>
                    );
                  }
                )}

              </tbody>

            </table>

          </div>

        </div>
      )}

      {/* =================================================
          PHARMACISTS
      ================================================= */}

      {activePage ===
        "pharmacists" && (

        <div className="page-card">

          <div className="page-card-header">

            <div>

              <h2>
                {t.pharmacists}
              </h2>

              <p>
                {
                  t.professionalDocuments
                }
              </p>

            </div>

            <Pill size={30} />

          </div>

          <div className="table-container">

            <table>

              <thead>

                <tr>

                  <th>
                    {
                      t.pharmacistName
                    }
                  </th>

                  <th>
                    {
                      t.requestedPharmacy
                    }
                  </th>

                  <th>
                    N° agrément
                  </th>

                  <th>
                    {t.status}
                  </th>

                  <th>
                    {t.actions}
                  </th>

                </tr>

              </thead>

              <tbody>

                {pharmacists.map(
                  (pharmacist) => {

                    const uiStatus =
                      STATUT_TO_UI[
                        pharmacist.user
                          ?.statut
                      ] ||
                      "pending";

                    return (

                      <tr
                        key={
                          pharmacist.user_id
                        }
                      >

                        <td>

                          <strong>

                            {
                              pharmacist
                                .user
                                ?.prenom
                            }{" "}

                            {
                              pharmacist
                                .user
                                ?.nom
                            }

                          </strong>

                        </td>

                        <td>

                          <strong>

                            {
                              pharmacist
                                .nom_pharmacie_demande ||
                              pharmacist
                                .pharmacie
                                ?.nom ||
                              "—"
                            }

                          </strong>

                        </td>

                        <td>
                          {
                            pharmacist.numero_agrement
                          }
                        </td>

                        <td>

                          <span
                            className={
                              `status ${
                                uiStatus
                              }`
                            }
                          >

                            {uiStatus ===
                            "pending"
                              ? t.pending
                              : uiStatus ===
                                "approved"
                              ? t.approved
                              : t.rejected}

                          </span>

                        </td>

                        <td>

                          <div className="action-buttons">

                            <button
                              className="view-button"
                              onClick={() =>
                                setSelectedDocument(
                                  {
                                    type:
                                      "pharmacist",
                                    data:
                                      pharmacist,
                                  }
                                )
                              }
                            >

                              <Eye
                                size={16}
                              />

                              {
                                t.viewDocument
                              }

                            </button>

                            {uiStatus ===
                              "pending" && (

                              <>

                                <button
                                  className="accept-button"
                                  onClick={() =>
                                    updateProfessionalStatus(
                                      "pharmacist",
                                      pharmacist.user_id,
                                      "approved"
                                    )
                                  }
                                >

                                  <Check
                                    size={
                                      16
                                    }
                                  />

                                </button>

                                <button
                                  className="reject-button"
                                  onClick={() =>
                                    updateProfessionalStatus(
                                      "pharmacist",
                                      pharmacist.user_id,
                                      "rejected"
                                    )
                                  }
                                >

                                  <XCircle
                                    size={
                                      16
                                    }
                                  />

                                </button>

                              </>
                            )}

                          </div>

                        </td>

                      </tr>
                    );
                  }
                )}

              </tbody>

            </table>

          </div>

        </div>
      )}

      {/* =================================================
          PHARMACIES
      ================================================= */}

      {activePage ===
        "pharmacies" && (

        <div className="page-card">

          <div className="page-card-header">

            <div>

              <h2>
                {
                  t.pharmacyVerification
                }
              </h2>

              <p>
                {
                  t.mapVerifyHint
                }
              </p>

            </div>

            <MapPin size={30} />

          </div>

          <div className="gps-admin-box">

            <div>

              <strong>
                {t.location}
              </strong>

              <p>

                {adminLocation
                  ? `${adminLocation.latitude.toFixed(
                      6
                    )}, ${adminLocation.longitude.toFixed(
                      6
                    )}`
                  : t.gpsUnavailable}

              </p>

            </div>

            <button
              className="gps-button"
              onClick={
                getAdminLocation
              }
              disabled={
                gpsLoading
              }
            >

              <Navigation
                size={18}
              />

              {gpsLoading
                ? "..."
                : t.useGps}

            </button>

          </div>

          {gpsMessage && (

            <div className="gps-message">

              <Check
                size={17}
              />

              {gpsMessage}

            </div>

          )}

          <div className="pharmacy-grid">

            {pharmacies.length ===
            0 ? (

              <div className="empty-page">

                <Building2
                  size={55}
                />

                <h3>
                  {
                    t.noPharmacies
                  }
                </h3>

              </div>

            ) : (

              pharmacies.map(
                (pharmacy) => {

                  const isDemand =
                    pharmacy
                      .pharmacie_demandee ===
                    true;

                  return (

                    <div
                      className="pharmacy-card"
                      key={
                        pharmacy.id
                      }
                    >

                      <div className="pharmacy-card-top">

                        <div className="pharmacy-icon">

                          <Building2
                            size={24}
                          />

                        </div>

                        {isDemand ? (

                          <span className="status pending">

                            {
                              t.pharmacyToVerify
                            }

                          </span>

                        ) : pharmacy.est_garde ? (

                          <span className="status approved">

                            {
                              t.verified
                            }

                          </span>

                        ) : null}

                      </div>

                      <h3>

                        {
                          pharmacy.nom ||
                          "—"
                        }

                      </h3>

                      {isDemand &&
                        pharmacy.pharmacien_demandeur && (

                        <p>

                          <Users
                            size={15}
                          />

                          {
                            pharmacy
                              .pharmacien_demandeur
                              .prenom
                          }{" "}

                          {
                            pharmacy
                              .pharmacien_demandeur
                              .nom
                          }

                        </p>

                      )}

                      {pharmacy.telephone && (

                        <p>

                          <Phone
                            size={15}
                          />

                          {
                            pharmacy.telephone
                          }

                        </p>

                      )}

                      {pharmacy.adresse && (

                        <p>

                          <MapPin
                            size={15}
                          />

                          {
                            pharmacy.adresse
                          }

                        </p>

                      )}

                      <div className="pharmacy-actions">

                        <button
                          className="map-button"

                          onClick={() => {

                            setSelectedPharmacy(
                              pharmacy
                            );

                            openGoogleMaps({
                              name:
                                pharmacy.nom,
                              address:
                                pharmacy.adresse,
                            });

                          }}
                        >

                          <ExternalLink
                            size={16}
                          />

                          {
                            t.openMap
                          }

                        </button>

                      </div>

                    </div>
                  );
                }
              )
            )}

          </div>

        </div>
      )}

      {/* =================================================
          PATIENTS
      ================================================= */}

     {activePage === "patients" && (

  <div className="page-card">

    <div className="page-card-header">

      <div>

        <h2>
          {t.patients}
        </h2>

        <p>
          Gestion des patients
        </p>

      </div>

      <Users size={30} />

    </div>

    <div className="table-container">

      <table>

        <thead>

          <tr>

            <th>
              Nom complet
            </th>

            <th>
              Groupe sanguin
            </th>

            <th>
              Allergies
            </th>

            <th>
              Maladies chroniques
            </th>

            <th>
              {t.actions}
            </th>

          </tr>

        </thead>

        <tbody>

          {patients.map((patient) => (

            <tr key={patient.id}>

              <td>

                <strong>

                  {patient.user?.prenom ||
                    patient.prenom ||
                    ""}{" "}

                  {patient.user?.nom ||
                    patient.nom ||
                    ""}

                </strong>

              </td>

              <td>

                {patient.groupe_sanguin ||
                  "Non renseigné"}

              </td>

              <td>

                {patient.allergies ||
                  "Aucune"}

              </td>

              <td>

                {patient.maladies_chroniques ||
                  "Aucune"}

              </td>

              <td>

                <div className="action-buttons">

                 <button
  className="view-button"
  onClick={() => setSelectedPatient(patient)}
>
  <XCircle size={16} />
  Supprimer
</button>

                </div>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  </div>

)}

{selectedPatient && (
  <div className="modal-overlay">

    <div className="modal-content">

      <div className="modal-header">
        <h3>Supprimer le patient</h3>

        <button
          className="modal-close"
          onClick={() => setSelectedPatient(null)}
        >
          <X size={20} />
        </button>
      </div>

      <div className="modal-body">

        <p>
          Voulez-vous supprimer ce patient de la liste ?
        </p>

        <div className="delete-options">

          <button
            className="delete-option"
            onClick={() => {

              setPatients((prev) =>
                prev.filter(
                  (p) => p.id !== selectedPatient.id
                )
              );

              setSelectedPatient(null);

            }}
          >
            <XCircle size={20} />

            <div>
              <strong>
                Supprimer de la liste
              </strong>

              <span>
                Le patient restera enregistré dans la base de données.
              </span>
            </div>

          </button>

        </div>

        <div className="modal-actions">

          <button
            className="cancel-button"
            onClick={() => setSelectedPatient(null)}
          >
            Annuler
          </button>

        </div>

      </div>

    </div>

  </div>
)}

      {/* =================================================
          DOCUMENTS
      ================================================= */}

      {activePage ===
        "documents" && (

        <div className="page-card">

          <div className="page-card-header">

            <div>

              <h2>
                {t.documents}
              </h2>

              <p>
                Vérification des documents professionnels
              </p>

            </div>

            <FileText
              size={30}
            />

          </div>

          <div className="documents-grid">

            {doctors.map(
              (doctor) => (

                <div
                  className="document-card"
                  key={`doctor-${doctor.user_id}`}
                >

                  <div className="document-icon">

                    <FileText
                      size={28}
                    />

                  </div>

                  <div className="document-info">

                    <strong>

                      Dr.{" "}

                      {
                        doctor.user
                          ?.prenom
                      }{" "}

                      {
                        doctor.user
                          ?.nom
                      }

                    </strong>

                    <span>
                      {
                        doctor.specialite
                      }
                    </span>

                    <small>
                      PDF professionnel
                    </small>

                  </div>

                  <div className="document-actions">

                    <button
                      className="view-button"

                      onClick={() =>
                        setSelectedDocument(
                          {
                            type:
                              "doctor",
                            data:
                              doctor,
                          }
                        )
                      }
                    >

                      <Eye
                        size={16}
                      />

                      {
                        t.viewDocument
                      }

                    </button>

                  </div>

                </div>
              )
            )}

            {pharmacists.map(
              (pharmacist) => (

                <div
                  className="document-card"
                  key={`pharmacist-${pharmacist.user_id}`}
                >

                  <div className="document-icon">

                    <FileText
                      size={28}
                    />

                  </div>

                  <div className="document-info">

                    <strong>

                      {
                        pharmacist.user
                          ?.prenom
                      }{" "}

                      {
                        pharmacist.user
                          ?.nom
                      }

                    </strong>

                    <span>
                      Pharmacien
                    </span>

                    <small>
                      PDF professionnel
                    </small>

                  </div>

                  <div className="document-actions">

                    <button
                      className="view-button"

                      onClick={() =>
                        setSelectedDocument(
                          {
                            type:
                              "pharmacist",
                            data:
                              pharmacist,
                          }
                        )
                      }
                    >

                      <Eye
                        size={16}
                      />

                      {
                        t.viewDocument
                      }

                    </button>

                  </div>

                </div>
              )
            )}

          </div>

        </div>
      )}

    </section>

  </main>

  {/* =====================================================
      PROFILE MODAL
  ===================================================== */}

  {showProfile && (

    <div
      className="modal-overlay"
      onClick={() =>
        setShowProfile(false)
      }
    >

      <div
        className="modal profile-modal"
        onClick={(e) =>
          e.stopPropagation()
        }
      >

        <button
          className="modal-close"
          onClick={() =>
            setShowProfile(false)
          }
        >

          <X size={20} />

        </button>

        <div className="profile-large-avatar-wrapper">

          <div className="profile-large-avatar">

            {profileDraft.photo ? (

              <img
                src={
                  profileDraft.photo
                }
                alt={
                  profileDraft.name
                }
              />

            ) : (

              (
                profileDraft.name ||
                "A"
              )
                .charAt(0)
                .toUpperCase()

            )}

          </div>

          {editingProfile && (

            <label className="photo-upload-button">

              <Camera size={14} />

              <input
                type="file"
                accept="image/*"
                onChange={
                  handlePhotoChange
                }
                hidden
              />

            </label>

          )}

        </div>

        {profileMessage && (

          <div className="success-message">

            <Check
              size={17}
            />

            {profileMessage}

          </div>

        )}

        {profileError && (

          <div className="error-message">

            <AlertCircle
              size={17}
            />

            {profileError}

          </div>

        )}

        {!editingProfile ? (

          <>

            <h2>
              {
                adminProfile.name ||
                "Admin"
              }
            </h2>

            <p className="profile-role">
              Administrateur SinLink
            </p>

            <div className="profile-details">

              <div>

                <span>
                  Nom
                </span>

                <strong>
                  {
                    adminProfile.name ||
                    "—"
                  }
                </strong>

              </div>

              <div>

                <span>
                  Email
                </span>

                <strong>
                  {
                    adminProfile.email ||
                    "—"
                  }
                </strong>

              </div>

            </div>

            <button
              className="primary-modal-button"
              onClick={() => {

                setProfileDraft({
                  ...adminProfile,
                  photoFile: null,
                });

                setProfileMessage("");
                setProfileError("");

                setEditingProfile(
                  true
                );

              }}
            >

              <UserCircle
                size={18}
              />

              {
                t.editProfile
              }

            </button>

            <button
              className="primary-modal-button secondary"

              onClick={() => {

                setShowProfile(
                  false
                );

                setShowPassword(
                  true
                );

              }}
            >

              <Lock
                size={18}
              />

              {
                t.changePassword
              }

            </button>

          </>

        ) : (

          <form
            onSubmit={
              handleProfileSave
            }
          >

            <div className="form-group">

              <label>
                {t.fullName}
              </label>

              <input
                type="text"

                value={
                  profileDraft.name
                }

                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,

                    name:
                      e.target
                        .value,
                  })
                }

                required
              />

            </div>

            <div className="form-group">

              <label>
                {
                  t.emailAddress
                }
              </label>

              <input
                type="email"

                value={
                  profileDraft.email
                }

                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,

                    email:
                      e.target
                        .value,
                  })
                }

                required
              />

            </div>

            <div className="modal-actions">

              <button
                type="button"
                className="cancel-button"

                disabled={
                  profileLoading
                }

                onClick={() => {

                  setProfileDraft({
                    ...adminProfile,
                    photoFile: null,
                  });

                  setEditingProfile(
                    false
                  );

                  setProfileError("");
                  setProfileMessage("");

                }}
              >

                {t.cancel}

              </button>

              <button
                type="submit"
                className="primary-modal-button"

                disabled={
                  profileLoading
                }
              >

                <Check
                  size={17}
                />

                {profileLoading
                  ? "..."
                  : t.save}

              </button>

            </div>

          </form>
        )}

      </div>

    </div>
  )}

  {/* =====================================================
      SETTINGS
  ===================================================== */}

  {showSettings && (

    <div
      className="modal-overlay"
      onClick={() =>
        setShowSettings(false)
      }
    >

      <div
        className="modal settings-modal"
        onClick={(e) =>
          e.stopPropagation()
        }
      >

        <button
          className="modal-close"
          onClick={() =>
            setShowSettings(false)
          }
        >

          <X size={20} />

        </button>

        <div className="modal-icon">

          <Settings
            size={26}
          />

        </div>

        <h2>
          {t.settings}
        </h2>

        <div className="settings-row">

          <div>

            <strong>
              {t.appearance}
            </strong>

            <p>
              {
                t.appearanceDesc
              }
            </p>

          </div>

          <button
            className={
              `theme-toggle ${
                darkMode
                  ? "active"
                  : ""
              }`
            }

            onClick={() =>
              setDarkMode(
                !darkMode
              )
            }
          >

            <span className="theme-toggle-thumb">

              {darkMode ? (
                <Moon
                  size={12}
                />
              ) : (
                <Sun
                  size={12}
                />
              )}

            </span>

          </button>

        </div>

        <div className="settings-row">

          <div>

            <strong>
              {
                t.soundNotifications
              }
            </strong>

            <p>

              {soundEnabled
                ? t.soundOn
                : t.soundOff}

            </p>

          </div>

          <button
            className={
              `theme-toggle ${
                soundEnabled
                  ? "active"
                  : ""
              }`
            }

            onClick={() =>
              setSoundEnabled(
                !soundEnabled
              )
            }
          >

            <span className="theme-toggle-thumb">

              {soundEnabled ? (
                <Volume2
                  size={12}
                />
              ) : (
                <VolumeX
                  size={12}
                />
              )}

            </span>

          </button>

        </div>

      </div>

    </div>
  )}

  {/* =====================================================
      PASSWORD
  ===================================================== */}

  {showPassword && (

    <div
      className="modal-overlay"
      onClick={() =>
        setShowPassword(
          false
        )
      }
    >

      <div
        className="modal password-modal"
        onClick={(e) =>
          e.stopPropagation()
        }
      >

        <button
          className="modal-close"
          onClick={() =>
            setShowPassword(
              false
            )
          }
        >

          <X size={20} />

        </button>

        <div className="modal-icon">

          <Lock
            size={26}
          />

        </div>

        <h2>
          {
            t.changePassword
          }
        </h2>

        <form
          onSubmit={
            handlePasswordChange
          }
        >

          <div className="form-group">

            <label>
              {
                t.currentPassword
              }
            </label>

            <input
              type="password"
              value={
                passwordData.current_password
              }

              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  current_password:
                    e.target
                      .value,
                })
              }

              required
            />

          </div>

          <div className="form-group">

            <label>
              {
                t.newPassword
              }
            </label>

            <input
              type="password"
              value={
                passwordData.password
              }

              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  password:
                    e.target
                      .value,
                })
              }

              required
            />

          </div>

          <div className="form-group">

            <label>
              {
                t.confirmPassword
              }
            </label>

            <input
              type="password"
              value={
                passwordData.password_confirmation
              }

              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  password_confirmation:
                    e.target
                      .value,
                })
              }

              required
            />

          </div>

          {passwordError && (

            <div className="error-message">

              <AlertCircle
                size={17}
              />

              {
                passwordError
              }

            </div>

          )}

          {passwordMessage && (

            <div className="success-message">

              <Check
                size={17}
              />

              {
                passwordMessage
              }

            </div>

          )}

          <div className="modal-actions">

            <button
              type="button"
              className="cancel-button"

              onClick={() =>
                setShowPassword(
                  false
                )
              }
            >

              {t.cancel}

            </button>

            <button
              type="submit"
              className="primary-modal-button"
            >

              <Lock
                size={17}
              />

              {t.change}

            </button>

          </div>

        </form>

      </div>

    </div>
  )}

  {/* =====================================================
      PDF MODAL
  ===================================================== */}

  {selectedDocument && (

    <div
      className="modal-overlay"
      onClick={() =>
        setSelectedDocument(
          null
        )
      }
    >

      <div
        className="modal pdf-modal"
        onClick={(e) =>
          e.stopPropagation()
        }
      >

        <div className="pdf-modal-header">

          <div>

            <h2>
              {
                t.pdfPreview
              }
            </h2>

            <p>

              {
                selectedDocument
                  .data
                  .user
                  ?.prenom
              }{" "}

              {
                selectedDocument
                  .data
                  .user
                  ?.nom
              }

            </p>

          </div>

          <button
            className="modal-close"
            onClick={() =>
              setSelectedDocument(
                null
              )
            }
          >

            <X size={20} />

          </button>

        </div>

        <div className="pdf-container">

          {selectedDocument
            .data
            .document_professionnel ? (

            <iframe
              src={buildDocumentUrl(
                selectedDocument
                  .data
                  .document_professionnel
              )}

              title="Document professionnel"
            />

          ) : (

            <div className="empty-page">

              <FileText
                size={50}
              />

              <p>
                Aucun document disponible.
              </p>

            </div>

          )}

        </div>

        <div className="pdf-bottom-actions">

          <button
            className="reject-button large"

            onClick={async () => {

              await updateProfessionalStatus(
                selectedDocument.type,
                selectedDocument.data.user_id,
                "rejected"
              );

              setSelectedDocument(
                null
              );

            }}
          >

            <XCircle
              size={18}
            />

            {t.reject}

          </button>

          <button
            className="accept-button large"

            onClick={async () => {

              await updateProfessionalStatus(
                selectedDocument.type,
                selectedDocument.data.user_id,
                "approved"
              );

              setSelectedDocument(
                null
              );

            }}
          >

            <Check
              size={18}
            />

            {t.accept}

          </button>

        </div>

      </div>

    </div>
  )}

  {/* =====================================================
      GOOGLE MAPS MODAL
  ===================================================== */}

  {showMapModal &&
    mapModalData && (

      <div
        className="modal-overlay"
        onClick={() =>
          setShowMapModal(
            false
          )
        }
      >

        <div
          className="modal map-modal"
          onClick={(e) =>
            e.stopPropagation()
          }
        >

          <button
            className="modal-close"
            onClick={() =>
              setShowMapModal(
                false
              )
            }
          >

            <X size={20} />

          </button>

          <h2>
            {t.location}
          </h2>

          <p className="map-modal-hint">

            <Search size={13} />

            {
              t.mapVerifyHint
            }

          </p>

          <div className="map-search-bar">

            <MapPin
              size={16}
            />

            <input
              type="text"
              readOnly
              value={
                mapModalData.name
                  ? `${mapModalData.name}${
                      mapModalData.address
                        ? " — " +
                          mapModalData.address
                        : ""
                    }`
                  : mapModalData.query
              }
            />

          </div>

          <div className="embedded-map-container">

            <iframe
              title="map-preview"

              src={
                `https://www.google.com/maps?q=${encodeURIComponent(
                  mapModalData.query
                )}&output=embed`
              }

              loading="lazy"
            />

          </div>

          <a
            className="primary-modal-button full-map-link"

            href={
              `https://www.google.com/maps?q=${encodeURIComponent(
                mapModalData.query
              )}`
            }

            target="_blank"
            rel="noreferrer"
          >

            <ExternalLink
              size={16}
            />

            {
              t.openMap
            }

          </a>

        </div>

      </div>
    )}

</div>

);
}

export default AdminDashboard;