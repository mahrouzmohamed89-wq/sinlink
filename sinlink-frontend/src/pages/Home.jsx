import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import "./Home.css"
import doctorImg from "../assets/home/doctor-hero-opt.jpg"
import pharmacienImg from "../assets/home/pharmacien-hero-opt.jpg"

/* Small inline icon set (lucide-style paths) */
const Icon = ({ d, size = 20, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {typeof d === "string" ? <path d={d} /> : d}
  </svg>
)

const icons = {
  activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  calendar: (
    <>
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  pill: (
    <>
      <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
      <path d="m8.5 8.5 7 7" />
    </>
  ),
  shield: (
    <>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  stethoscope: (
    <>
      <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
      <path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" />
      <circle cx="20" cy="10" r="2" />
    </>
  ),
  user: (
    <>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </>
  ),
  arrow: <path d="M5 12h14M12 5l7 7-7 7" />,
  check: <path d="M20 6 9 17l-5-5" />,
  mail: (
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
  phone: (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  ),
  pin: (
    <>
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  sparkles: (
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
  ),
  lock: (
    <>
      <rect width="18" height="11" x="3" y="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </>
  ),
  box: (
    <>
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
    </>
  ),
};

/* ------------------------------------------------------------------ */
/* Translations                                                        */
/* ------------------------------------------------------------------ */

const content = {
  fr: {
    nav: { home: "Accueil", about: "À propos", roles: "Espaces", how: "Fonctionnement", platform: "Plateforme", contact: "Contact" },
    login: "Se connecter",
    register: "Créer un compte",
    hero: {
      badge: "Plateforme de santé digitale · Algérie",
      titleA: "Votre santé,",
      titleB: "enfin connectée.",
      desc: "SinLink réunit patients, médecins et pharmaciens dans un espace unique et sécurisé : rendez-vous, ordonnances numériques et stock de médicaments en temps réel.",
      primary: "Se connecter",
      secondary: "Créer un compte",
      note: "Gratuit · Sécurisé · Disponible 24/7",
      cardRx: "Ordonnance numérique",
      cardRxSub: "Vérifiée par le médecin",
      cardRdv: "Rendez-vous confirmé",
      cardRdvSub: "Aujourd'hui · 10:30",
      cardStock: "Stock disponible",
      cardStockSub: "Pharmacie centrale",
    },
    stats: [
      { value: "3", label: "Espaces dédiés" },
      { value: "100%", label: "Ordonnances numériques" },
      { value: "24/7", label: "Accès sécurisé" },
      { value: "1", label: "Dossier santé unifié" },
    ],
    roles: {
      tag: "Pour chacun",
      title: "Un espace pensé pour votre rôle",
      desc: "Trois tableaux de bord, une même vision : rendre le parcours de soins simple, rapide et transparent.",
      cards: [
        {
          key: "patient",
          icon: "user",
          title: "Patient",
          desc: "Prenez rendez-vous, consultez vos ordonnances et suivez vos traitements en un clin d'œil.",
          items: ["Rendez-vous en ligne", "Ordonnances numériques", "Suivi des traitements", "Analyses médicales"],
          cta: "Espace patient",
          to: "/register/patient",
        },
        {
          key: "medecin",
          icon: "stethoscope",
          title: "Médecin",
          desc: "Gérez votre agenda, rédigez des ordonnances sécurisées et échangez avec vos patients.",
          items: ["Agenda intelligent", "Ordonnances sécurisées", "Dossier patients", "Messagerie intégrée"],
          cta: "Espace médecin",
          to: "/register/medecin",
        },
        {
          key: "pharmacien",
          icon: "pill",
          title: "Pharmacien",
          desc: "Suivez votre stock et traitez les demandes de vos patients en quelques clics.",
          items: ["Gestion du stock", "Demandes en temps réel", "Vérification d'ordonnance", "Notifications"],
          cta: "Espace pharmacien",
          to: "/register/pharmacie",
        },
      ],
    },
    how: {
      tag: "Simple comme bonjour",
      title: "Comment ça marche ?",
      desc: "Trois étapes suffisent pour relier votre santé à votre pharmacie et à votre médecin.",
      steps: [
        { n: "01", icon: "user", title: "Créez votre compte", text: "Choisissez votre profil : patient, médecin ou pharmacien." },
        { n: "02", icon: "calendar", title: "Accédez à votre espace", text: "Chaque rôle dispose d'un tableau de bord clair et dédié." },
        { n: "03", icon: "shield", title: "Échangez en confiance", text: "Rendez-vous, ordonnances et médicaments en toute sécurité." },
      ],
    },
    platform: {
      tag: "Stock & ordonnances",
      title: "Un stock toujours à jour, des ordonnances toujours lisibles",
      desc: "La pharmacie est prévenue en temps réel et le patient sait exactement où trouver son traitement. Fini les appels et les déplacements inutiles.",
      items: [
        { title: "Stock en temps réel", text: "Le pharmacien met à jour les quantités ; les patients voient la disponibilité." },
        { title: "Alertes de seuil minimum", text: "Une notification arrive avant que le stock ne manque." },
        { title: "Demandes centralisées", text: "Chaque demande de médicament est traitée depuis un seul écran." },
      ],
      badgeTitle: "Stock disponible",
      badgeSub: "Mis à jour à l'instant",
      badgeValue: "+10",
      badgeValueLabel: "références en ligne",
    },
    cta: {
      title: "Prêt à simplifier votre santé ?",
      desc: "Rejoignez SinLink et découvrez une nouvelle façon de coordonner les soins.",
      primary: "Créer un compte",
      secondary: "Se connecter",
    },
    footer: {
      about: "SinLink relie les patients, les médecins et les pharmacies d'Algérie sur une seule plateforme.",
      linksTitle: "Navigation",
      contactTitle: "Contact",
      rights: "Tous droits réservés.",
      made: "Conçu avec soin pour la santé en Algérie.",
    },
  },
  ar: {
    nav: { home: "الرئيسية", about: "من نحن", roles: "الفضاءات", how: "كيف يعمل", platform: "المنصة", contact: "اتصل بنا" },
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    hero: {
      badge: "منصة صحية رقمية · الجزائر",
      titleA: "صحتك،",
      titleB: "أصبحت متصلة.",
      desc: "تجمع SinLink المرضى والأطباء والصيادلة في فضاء واحد وآمن: مواعيد، وصفات طبية رقمية، ومخزون أدوية في الوقت الحقيقي.",
      primary: "تسجيل الدخول",
      secondary: "إنشاء حساب",
      note: "مجاني · آمن · متاح 24/7",
      cardRx: "وصفة طبية رقمية",
      cardRxSub: "تم التحقق من الطبيب",
      cardRdv: "تم تأكيد الموعد",
      cardRdvSub: "اليوم · 10:30",
      cardStock: "المخزون متوفر",
      cardStockSub: "الصيدلية المركزية",
    },
    stats: [
      { value: "3", label: "فضاءات مخصصة" },
      { value: "100%", label: "وصفات رقمية" },
      { value: "24/7", label: "وصول آمن" },
      { value: "1", label: "ملف صحي موحّد" },
    ],
    roles: {
      tag: "لكل واحد",
      title: "فضاء مصمم لدورك",
      desc: "ثلاث لوحات تحكم، ورؤية واحدة: جعل مسار العلاج بسيطًا وسريعًا وشفافًا.",
      cards: [
        {
          key: "patient",
          icon: "user",
          title: "المريض",
          desc: "احجز موعدك، اطّلع على وصفاتك وتابع علاجاتك بنظرة واحدة.",
          items: ["حجز موعد عبر الإنترنت", "وصفات طبية رقمية", "متابعة العلاجات", "التحاليل الطبية"],
          cta: "فضاء المريض",
          to: "/register/patient",
        },
        {
          key: "medecin",
          icon: "stethoscope",
          title: "الطبيب",
          desc: "أدر مواعيدك، اكتب وصفات آمنة وتواصل مع مرضاك بسهولة.",
          items: ["أجندة ذكية", "وصفات طبية آمنة", "ملف المرضى", "مراسلة مدمجة"],
          cta: "فضاء الطبيب",
          to: "/register/medecin",
        },
        {
          key: "pharmacien",
          icon: "pill",
          title: "الصيدلي",
          desc: "تابع مخزونك وعالج طلبات مرضاك بنقرات قليلة.",
          items: ["إدارة المخزون", "طلبات في الوقت الحقيقي", "التحقق من الوصفة", "الإشعارات"],
          cta: "فضاء الصيدلي",
          to: "/register/pharmacie",
        },
      ],
    },
    how: {
      tag: "بسيط جدًا",
      title: "كيف تعمل المنصة؟",
      desc: "ثلاث خطوات فقط لربط صحتك بصيدليتك وطبيبك.",
      steps: [
        { n: "01", icon: "user", title: "أنشئ حسابك", text: "اختر ملفك: مريض، طبيب أو صيدلي." },
        { n: "02", icon: "calendar", title: "ادخل إلى فضائك", text: "لكل دور لوحة تحكم واضحة ومخصصة." },
        { n: "03", icon: "shield", title: "تواصل بثقة", text: "مواعيد ووصفات وأدوية بكل أمان." },
      ],
    },
    platform: {
      tag: "المخزون والوصفات",
      title: "مخزون محدّث دائمًا ووصفات واضحة دائمًا",
      desc: "تُبلَّغ الصيدلية في الوقت الحقيقي، ويعرف المريض بالضبط أين يجد علاجه. لا مزيد من المكالمات والتنقلات غير الضرورية.",
      items: [
        { title: "مخزون في الوقت الحقيقي", text: "يحدّث الصيدلي الكميات، ويرى المرضى التوفر." },
        { title: "تنبيه الحد الأدنى", text: "يصلك إشعار قبل نفاد المخزون." },
        { title: "طلبات مركزية", text: "كل طلب دواء يُعالج من شاشة واحدة." },
      ],
      badgeTitle: "المخزون متوفر",
      badgeSub: "تم التحديث الآن",
      badgeValue: "+10",
      badgeValueLabel: "مرجعًا متوفرًا",
    },
    cta: {
      title: "جاهز لتبسيط صحتك؟",
      desc: "انضم إلى SinLink واكتشف طريقة جديدة لتنسيق العلاج.",
      primary: "إنشاء حساب",
      secondary: "تسجيل الدخول",
    },
    footer: {
      about: "تربط SinLink المرضى والأطباء والصيدليات في الجزائر على منصة واحدة.",
      linksTitle: "التنقل",
      contactTitle: "اتصل بنا",
      rights: "جميع الحقوق محفوظة.",
      made: "صُمّم بعناية من أجل الصحة في الجزائر.",
    },
  },
}

/* ------------------------------------------------------------------ */
/* Reveal on scroll hook                                               */
/* ------------------------------------------------------------------ */

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]")
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible")
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

function Home() {
  const [language, setLanguage] = useState("fr")
  const navigate = useNavigate()
  const isArabic = language === "ar"
  const t = content[language]
  const Arrow = isArabic ? "←" : "→"

  useReveal()

  const go = (path) => {
    navigate(path)
    window.scrollTo({ top: 0, behavior: "instant" })
  }

  return (
    <div dir={isArabic ? "rtl" : "ltr"} className="sl-page">
      {/* Decorative background orbs */}
      <div className="sl-orb sl-orb-1" aria-hidden="true" />
      <div className="sl-orb sl-orb-2" aria-hidden="true" />
      <div className="sl-orb sl-orb-3" aria-hidden="true" />
      <div className="sl-grid" aria-hidden="true" />

      {/* ============================ NAV ============================ */}
      <header className="sl-nav-wrap">
        <nav className="sl-nav">
          <a href="#top" className="sl-brand" aria-label="SinLink">
            <img src="/logo.png" alt="SinLink" className="sl-logo" />
          </a>

          <div className="sl-nav-links">
            <a href="#top">{t.nav.home}</a>
            <a href="/about">{t.nav.about}</a>
            <a href="#roles">{t.nav.roles}</a>
            <a href="#how">{t.nav.how}</a>
            <a href="#platform">{t.nav.platform}</a>
            <a href="#contact">{t.nav.contact}</a>
          </div>

          <div className="sl-nav-actions">
            <div className="sl-lang" role="group" aria-label="Language">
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
            <button type="button" className="u-btn sl-nav-cta" onClick={() => go("/login")}>
              {t.login}
              <Icon d={icons.arrow} size={16} className="sl-arrow" />
            </button>
          </div>
        </nav>
      </header>

      {/* ============================ HERO ============================ */}
      <main id="top">
        <section className="sl-hero">
          <div className="sl-hero-text">
            <span className="sl-badge" data-reveal>
              <span className="sl-badge-dot" />
              {t.hero.badge}
            </span>

            <h1 className="sl-hero-title" data-reveal>
              {t.hero.titleA}{" "}
              <span className="sl-gold-text">{t.hero.titleB}</span>
            </h1>

            <p className="sl-hero-desc" data-reveal>
              {t.hero.desc}
            </p>

            <div className="sl-hero-actions" data-reveal>
              <button type="button" className="u-btn u-btn-lg" onClick={() => go("/login")}>
                {t.hero.primary}
                <Icon d={icons.arrow} size={20} className="sl-arrow" />
              </button>
              <button
                type="button"
                className="u-btn-ghost u-btn-lg"
                onClick={() => go("/register")}
              >
                {t.hero.secondary}
              </button>
            </div>

            <p className="sl-hero-note" data-reveal>
              <Icon d={icons.lock} size={15} />
              {t.hero.note}
            </p>
          </div>

          <div className="sl-hero-visual" data-reveal>
            <div className="sl-ring sl-ring-1" aria-hidden="true" />
            <div className="sl-ring sl-ring-2" aria-hidden="true" />

            <figure className="sl-photo">
              <img src={doctorImg} alt="Médecin SinLink" />
              <span className="sl-photo-fade" aria-hidden="true" />
            </figure>

            {/* Floating card: ordonnance */}
            <div className="sl-float sl-float-rx">
              <span className="sl-float-icon">
                <Icon d={icons.shield} size={18} />
              </span>
              <div>
                <strong>{t.hero.cardRx}</strong>
                <small>{t.hero.cardRxSub}</small>
              </div>
            </div>

            {/* Floating card: rendez-vous */}
            <div className="sl-float sl-float-rdv">
              <span className="sl-float-icon sl-float-icon-gold">
                <Icon d={icons.calendar} size={18} />
              </span>
              <div>
                <strong>{t.hero.cardRdv}</strong>
                <small>{t.hero.cardRdvSub}</small>
              </div>
            </div>

            {/* Pulse line */}
            <svg className="sl-pulse" viewBox="0 0 220 60" aria-hidden="true">
              <path
                d="M0 30 H45 l10 -22 l12 44 l10 -34 l8 12 H220"
                fill="none"
                stroke="url(#slPulseGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="slPulseGrad" x1="0" x2="1">
                  <stop offset="0%" stopColor="#C99D45" />
                  <stop offset="100%" stopColor="#0E7C6B" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </section>

        {/* ============================ STATS ============================ */}
        <section className="sl-stats" data-reveal>
          {t.stats.map((s) => (
            <div className="sl-stat" key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </section>

        {/* ============================ ROLES ============================ */}
        <section id="roles" className="sl-section">
          <div className="sl-head" data-reveal>
            <span className="sl-tag">{t.roles.tag}</span>
            <h2>{t.roles.title}</h2>
            <p>{t.roles.desc}</p>
          </div>

          <div className="sl-roles">
            {t.roles.cards.map((c, i) => (
              <article
                key={c.key}
                className={`sl-role sl-role-${c.key}`}
                data-reveal
                style={{ transitionDelay: `${i * 90}ms` }}
              >
                <span className="sl-role-glow" aria-hidden="true" />
                <span className="sl-role-icon">
                  <Icon d={icons[c.icon]} size={26} />
                </span>
                <h3>{c.title}</h3>
                <p className="sl-role-desc">{c.desc}</p>
                <ul>
                  {c.items.map((it) => (
                    <li key={it}>
                      <span className="sl-check">
                        <Icon d={icons.check} size={12} />
                      </span>
                      {it}
                    </li>
                  ))}
                </ul>
                <button type="button" className="sl-role-cta" onClick={() => go(c.to)}>
                  {c.cta}
                  <Icon d={icons.arrow} size={16} className="sl-arrow" />
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* ============================ HOW ============================ */}
        <section id="how" className="sl-section sl-how-section">
          <div className="sl-head" data-reveal>
            <span className="sl-tag">{t.how.tag}</span>
            <h2>{t.how.title}</h2>
            <p>{t.how.desc}</p>
          </div>

          <div className="sl-steps">
            <span className="sl-steps-line" aria-hidden="true" />
            {t.how.steps.map((s, i) => (
              <div
                key={s.n}
                className="sl-step"
                data-reveal
                style={{ transitionDelay: `${i * 110}ms` }}
              >
                <span className="sl-step-num">{s.n}</span>
                <span className="sl-step-icon">
                  <Icon d={icons[s.icon]} size={22} />
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================ PLATFORM ============================ */}
        <section id="platform" className="sl-section">
          <div className="sl-platform">
            <div className="sl-platform-visual" data-reveal>
              <div className="sl-platform-frame">
                <img src={pharmacienImg} alt="Pharmacien SinLink" />
              </div>

              <div className="sl-float sl-float-stock">
                <span className="sl-float-icon">
                  <Icon d={icons.box} size={18} />
                </span>
                <div>
                  <strong>{t.platform.badgeValue}</strong>
                  <small>{t.platform.badgeValueLabel}</small>
                </div>
              </div>

              <div className="sl-float sl-float-live">
                <span className="sl-live-dot" />
                <div>
                  <strong>{t.platform.badgeTitle}</strong>
                  <small>{t.platform.badgeSub}</small>
                </div>
              </div>
            </div>

            <div className="sl-platform-text">
              <span className="sl-tag" data-reveal>
                {t.platform.tag}
              </span>
              <h2 data-reveal>{t.platform.title}</h2>
              <p className="sl-platform-desc" data-reveal>
                {t.platform.desc}
              </p>

              <ul className="sl-features">
                {t.platform.items.map((it, i) => (
                  <li key={it.title} data-reveal style={{ transitionDelay: `${i * 90}ms` }}>
                    <span className="sl-feature-icon">
                      <Icon d={icons.check} size={14} />
                    </span>
                    <div>
                      <strong>{it.title}</strong>
                      <span>{it.text}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ============================ CTA ============================ */}
        <section className="sl-section">
          <div className="sl-cta" data-reveal>
            <span className="sl-cta-spark sl-cta-spark-1" aria-hidden="true">
              <Icon d={icons.sparkles} size={26} />
            </span>
            <span className="sl-cta-spark sl-cta-spark-2" aria-hidden="true">
              <Icon d={icons.activity} size={30} />
            </span>

            <h2>{t.cta.title}</h2>
            <p>{t.cta.desc}</p>

            <div className="sl-cta-actions">
              <button type="button" className="u-btn u-btn-lg u-btn-light" onClick={() => go("/register")}>
                {t.cta.primary}
                <Icon d={icons.arrow} size={20} className="sl-arrow" />
              </button>
              <button
                type="button"
                className="u-btn-ghost u-btn-lg u-btn-ghost-light"
                onClick={() => go("/login")}
              >
                {t.cta.secondary}
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* ============================ FOOTER ============================ */}
      <footer id="contact" className="sl-footer">
        <div className="sl-footer-grid">
          <div className="sl-footer-brand">
            <img src="/logo.png" alt="SinLink" />
            <p>{t.footer.about}</p>
          </div>

          <div className="sl-footer-col">
            <h4>{t.footer.linksTitle}</h4>
            <a href="#top">{t.nav.home}</a>
            <a href="/about">{t.nav.about}</a>
            <a href="#roles">{t.nav.roles}</a>
            <a href="#how">{t.nav.how}</a>
            <a href="#platform">{t.nav.platform}</a>
          </div>

          <div className="sl-footer-col">
            <h4>{t.footer.contactTitle}</h4>
            <a href="mailto:contact@sinlink.com" dir="ltr">
              <Icon d={icons.mail} size={16} />
              contact@sinlink.com
            </a>
            <a href="tel:+213550112233" dir="ltr">
              <Icon d={icons.phone} size={16} />
              +213 550 11 22 33
            </a>
            <span className="sl-footer-place">
              <Icon d={icons.pin} size={16} />
              Tiaret, Algérie
            </span>
          </div>
        </div>

        <div className="sl-footer-bottom">
          <span>© {new Date().getFullYear()} SinLink. {t.footer.rights}</span>
          <span>{t.footer.made}</span>
        </div>
      </footer>
    </div>
  )
}

export default Home
