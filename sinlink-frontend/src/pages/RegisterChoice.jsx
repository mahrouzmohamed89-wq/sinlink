import { useState } from "react"
import { useNavigate } from "react-router-dom"

const Svg = ({ children, size = 26 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

const icons = {
  patient: (
    <>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  medecin: (
    <>
      <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
      <path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" />
      <circle cx="20" cy="10" r="2" />
    </>
  ),
  pharmacien: (
    <>
      <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
      <path d="m8.5 8.5 7 7" />
    </>
  ),
  arrow: <path d="M5 12h14M12 5l7 7-7 7" />,
}

const content = {
  fr: {
    back: "Retour à l'accueil",
    badge: "Rejoignez SinLink",
    title: "Créer votre compte",
    desc: "Choisissez votre profil pour continuer. Chaque espace est pensé pour votre métier.",
    cards: [
      {
        key: "patient",
        icon: "patient",
        title: "Patient",
        desc: "Prenez rendez-vous, consultez vos ordonnances et suivez vos traitements en un clin d'œil.",
        tags: ["Rendez-vous en ligne", "Ordonnances numériques", "Suivi des traitements"],
        cta: "Continuer",
        to: "/register/patient",
      },
      {
        key: "medecin",
        icon: "medecin",
        title: "Médecin",
        desc: "Gérez votre agenda, rédigez des ordonnances sécurisées et échangez avec vos patients.",
        tags: ["Agenda intelligent", "Ordonnances sécurisées", "Dossier patients"],
        cta: "Continuer",
        to: "/register/medecin",
      },
      {
        key: "pharmacien",
        icon: "pharmacien",
        title: "Pharmacien",
        desc: "Suivez votre stock et traitez les demandes de vos patients en quelques clics.",
        tags: ["Gestion du stock", "Demandes en temps réel", "Vérification d'ordonnance"],
        cta: "Continuer",
        to: "/register/pharmacie",
      },
    ],
    haveAccount: "Vous avez déjà un compte ?",
    login: "Se connecter",
  },
  ar: {
    back: "العودة إلى الرئيسية",
    badge: "انضم إلى SinLink",
    title: "إنشاء حساب",
    desc: "اختر نوع حسابك للمتابعة. كل فضاء مصمم لمهنتك.",
    cards: [
      {
        key: "patient",
        icon: "patient",
        title: "المريض",
        desc: "احجز موعدك، اطّلع على وصفاتك وتابع علاجاتك بنظرة واحدة.",
        tags: ["حجز موعد عبر الإنترنت", "وصفات طبية رقمية", "متابعة العلاجات"],
        cta: "متابعة",
        to: "/register/patient",
      },
      {
        key: "medecin",
        icon: "medecin",
        title: "الطبيب",
        desc: "أدر مواعيدك، اكتب وصفات آمنة وتواصل مع مرضاك بسهولة.",
        tags: ["أجندة ذكية", "وصفات طبية آمنة", "ملف المرضى"],
        cta: "متابعة",
        to: "/register/medecin",
      },
      {
        key: "pharmacien",
        icon: "pharmacien",
        title: "الصيدلي",
        desc: "تابع مخزونك وعالج طلبات مرضاك بنقرات قليلة.",
        tags: ["إدارة المخزون", "طلبات في الوقت الحقيقي", "التحقق من الوصفة"],
        cta: "متابعة",
        to: "/register/pharmacie",
      },
    ],
    haveAccount: "لديك حساب بالفعل؟",
    login: "تسجيل الدخول",
  },
}

function RegisterChoice() {
  const [language, setLanguage] = useState("fr")
  const navigate = useNavigate()

  const isArabic = language === "ar"
  const t = content[language]

  return (
    <div dir={isArabic ? "rtl" : "ltr"} className="sl-auth rc-page">
      <div className="sl-auth-bg" aria-hidden="true">
        <span className="sl-blob sl-blob-1" />
        <span className="sl-blob sl-blob-2" />
        <span className="sl-blob sl-blob-3" />
      </div>

      {/* ================= HEADER ================= */}
      <header className="lg-header">
        <div className="lg-header-start">
          <img src="/logo.png" alt="SinLink" />
          <button type="button" className="lg-back" onClick={() => navigate("/")}>
            <span>{isArabic ? "→" : "←"}</span>
            <span>{t.back}</span>
          </button>
        </div>
        <div className="lg-header-end">
          <div className="lg-lang" role="group" aria-label="Language">
            <button
              type="button"
              onClick={() => setLanguage("fr")}
              className={language === "fr" ? "is-active" : ""}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => setLanguage("ar")}
              className={language === "ar" ? "is-active" : ""}
            >
              العربية
            </button>
          </div>
        </div>
      </header>

      {/* ================= CONTENT ================= */}
      <main className="rc-main">
        <div className="rc-head">
          <span className="rc-badge">{t.badge}</span>
          <h1>{t.title}</h1>
          <p>{t.desc}</p>
        </div>

        <div className="rc-grid">
          {t.cards.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => navigate(c.to)}
              className={`rc-card rc-card-role-${c.key}`}
            >
              <span className="rc-icon">
                <Svg size={26}>{icons[c.icon]}</Svg>
              </span>
              <h2>{c.title}</h2>
              <p>{c.desc}</p>
              <ul className="rc-card-tags">
                {c.tags.map((tag) => (
                  <li key={tag}>
                    <i>✓</i>
                    {tag}
                  </li>
                ))}
              </ul>
              <span className="rc-card-cta">
                {c.cta}
                <Svg size={16}>{icons.arrow}</Svg>
              </span>
            </button>
          ))}
        </div>

        <div className="rc-foot">
          {t.haveAccount}
          <button type="button" className="lg-link" onClick={() => navigate("/login")}>
            {t.login}
          </button>
        </div>
      </main>
    </div>
  )
}

export default RegisterChoice
