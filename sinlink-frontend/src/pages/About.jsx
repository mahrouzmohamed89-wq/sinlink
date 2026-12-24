import { useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import {
  Heart, Stethoscope, Pill, Calendar, MapPin, Shield, Users, Mail, Phone, Send, Sparkles, ArrowRight, CheckCircle2,
} from "lucide-react";
import aboutHero from "../assets/about/about-hero.jpg";
import doctorHero from "../assets/home/doctor-hero-opt.jpg";
import pharmHero from "../assets/home/pharmacien-hero-opt.jpg";
import "./About.css";

const TIARET = { lat: 35.3711, lng: 1.317 };

const tiaretIcon = L.divIcon({
  className: "ab-marker",
  html: `
    <span class="ab-marker-pulse"></span>
    <span class="ab-marker-pin">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
        <circle cx="12" cy="10" r="3"></circle>
      </svg>
    </span>`,
  iconSize: [36, 44],
  iconAnchor: [18, 42],
});

const txt = {
  fr: {
    brand: "SinLink",
    nav: { home: "Accueil", about: "À propos", contact: "Contact" },
    lang: "العربية",
    hero: {
      badge: "À propos de SinLink",
      titleA: "Une santé",
      titleB: "enfin connectée.",
      desc: "SinLink est une plateforme de santé digitale qui réunit patients, médecins et pharmaciens dans un espace unique, sécurisé et accessible à tous, partout en Algérie.",
      cta: "Découvrir",
      stat1: "3 espaces dédiés",
      stat2: "100% numérique",
      stat3: "24/7 accès",
    },
    mission: {
      tag: "Notre mission",
      title: "Rendre le parcours de soins simple, rapide et transparent",
      desc: "Nous croyons qu'un bon soin commence par une bonne connexion. SinLink supprime les obstacles entre le patient, son médecin et sa pharmacie pour que chacun puisse se concentrer sur l'essentiel : la santé.",
      points: [
        "Rendez-vous pris en quelques clics",
        "Ordonnances vérifiées et envoyées",
        "Stock de médicaments en temps réel",
      ],
    },
    features: {
      tag: "Ce que nous offrons",
      title: "Tout ce dont vous avez besoin, au même endroit",
      items: [
        { icon: Calendar, title: "Rendez-vous en ligne", desc: "Prenez rendez-vous avec votre médecin en quelques clics, sans attente." },
        { icon: Stethoscope, title: "Ordonnances numériques", desc: "Des ordonnances vérifiées, envoyées directement à votre pharmacie." },
        { icon: Pill, title: "Stock en temps réel", desc: "Vérifiez la disponibilité des médicaments dans les pharmacies proches." },
        { icon: MapPin, title: "Localisation", desc: "Trouvez les médecins et pharmaciens autour de vous sur la carte." },
        { icon: Shield, title: "Données sécurisées", desc: "Vos informations de santé sont protégées et confidentielles." },
        { icon: Users, title: "Trois espaces dédiés", desc: "Un tableau de bord pour chaque rôle : patient, médecin, pharmacien." },
      ],
    },
    team: {
      tag: "Notre équipe",
      title: "Des passionnés au service de votre santé",
      desc: "Une équipe pluridisciplinaire réunie autour d'un même objectif : améliorer l'accès aux soins.",
      members: [
        { name: "Équipe SinLink", role: "Fondateurs & développeurs", img: doctorHero },
        { name: "Réseau médical", role: "Médecins partenaires", img: aboutHero },
        { name: "Réseau pharmaceutique", role: "Pharmaciens partenaires", img: pharmHero },
      ],
    },
    map: {
      tag: "Où nous trouver",
      title: "SinLink à Tiaret",
      desc: "Notre équipe est basée à Tiaret, au cœur de l'Algérie. Nous servons tout le pays, mais notre ancrage reste ici.",
      popup: "SinLink · Tiaret",
    },
    contact: {
      tag: "Contact",
      title: "Parlons de votre projet",
      desc: "Une question, une suggestion ou un partenariat ? Écrivez-nous, nous vous répondrons rapidement.",
      fields: {
        name: "Votre nom",
        email: "Votre email",
        phone: "Votre téléphone",
        subject: "Sujet",
        message: "Votre message",
      },
      submit: "Envoyer le message",
      note: "Les champs sont vides pour le moment — à compléter.",
    },
    footer: "© 2026 SinLink. Tous droits réservés.",
  },
  ar: {
    brand: "SinLink",
    nav: { home: "الرئيسية", about: "من نحن", contact: "تواصل" },
    lang: "Français",
    hero: {
      badge: "من نحن — SinLink",
      titleA: "صحة",
      titleB: "متصلة أخيرًا.",
      desc: "SinLink هي منصة صحية رقمية تجمع المرضى والأطباء والصيادلة في فضاء واحد، آمن ومتاح للجميع، في كل أنحاء الجزائر.",
      cta: "اكتشف",
      stat1: "3 فضاءات مخصصة",
      stat2: "100% رقمي",
      stat3: "وصول 24/7",
    },
    mission: {
      tag: "مهمتنا",
      title: "جعل مسار الرعاية بسيطًا، سريعًا وشفافًا",
      desc: "نعتقد أن الرعاية الجيدة تبدأ باتصال جيد. SinLink يزيل الحواجز بين المريض وطبيبه وصيدليته ليتمكن كل واحد من التركيز على الأهم: الصحة.",
      points: [
        "مواعيد بنقرات قليلة",
        "وصفات موثّقة ومُرسلة",
        "مخزون الأدوية في الوقت الفعلي",
      ],
    },
    features: {
      tag: "ما نقدمه",
      title: "كل ما تحتاجه، في مكان واحد",
      items: [
        { icon: Calendar, title: "مواعيد عبر الإنترنت", desc: "احجز موعدًا مع طبيبك بنقرات قليلة، دون انتظار." },
        { icon: Stethoscope, title: "وصفات رقمية", desc: "وصفات موثّقة، تُرسل مباشرة إلى صيدليتك." },
        { icon: Pill, title: "مخزون في الوقت الفعلي", desc: "تحقق من توفر الأدوية في الصيدليات القريبة." },
        { icon: MapPin, title: "تحديد الموقع", desc: "اعثر على الأطباء والصيادلة حولك على الخريطة." },
        { icon: Shield, title: "بيانات آمنة", desc: "معلوماتك الصحية محمية وسرية." },
        { icon: Users, title: "ثلاثة فضاءات مخصصة", desc: "لوحة تحكم لكل دور: مريض، طبيب، صيدلي." },
      ],
    },
    team: {
      tag: "فريقنا",
      title: "شغوفون في خدمة صحتك",
      desc: "فريق متعدد التخصصات يجمعه هدف واحد: تحسين الوصول إلى الرعاية.",
      members: [
        { name: "فريق SinLink", role: "المؤسسون والمطورون", img: doctorHero },
        { name: "الشبكة الطبية", role: "الأطباء الشركاء", img: aboutHero },
        { name: "الشبكة الصيدلانية", role: "الصيادلة الشركاء", img: pharmHero },
      ],
    },
    map: {
      tag: "أين نجدنا",
      title: "SinLink في تيارت",
      desc: "فريقنا متمركز في تيارت، في قلب الجزائر. نخدم كامل التراب الوطني، لكن جذورنا تبقى هنا.",
      popup: "SinLink · تيارت",
    },
    contact: {
      tag: "تواصل",
      title: "لنتحدث عن مشروعك",
      desc: "سؤال، اقتراح أو شراكة؟ اكتب لنا، سنرد عليك بسرعة.",
      fields: {
        name: "اسمك",
        email: "بريدك الإلكتروني",
        phone: "هاتفك",
        subject: "الموضوع",
        message: "رسالتك",
      },
      submit: "إرسال الرسالة",
      note: "الحقول فارغة حاليًا — لملئها لاحقًا.",
    },
    footer: "© 2026 SinLink. جميع الحقوق محفوظة.",
  },
};

export default function About() {
  const [language, setLanguage] = useState("fr");
  const isArabic = language === "ar";
  const t = txt[language];

  return (
    <div className="ab-page" dir={isArabic ? "rtl" : "ltr"}>
      {/* ---------- Header ---------- */}
      <header className="ab-header">
        <div className="ab-header-start">
          <span className="ab-logo">SinLink</span>
        </div>
        <nav className="ab-nav">
          <a href="/">{t.nav.home}</a>
          <a href="/about" className="is-active">{t.nav.about}</a>
          <a href="#contact">{t.nav.contact}</a>
        </nav>
        <div className="ab-header-end">
          <button
            type="button"
            className="ab-lang"
            onClick={() => setLanguage(isArabic ? "fr" : "ar")}
          >
            {t.lang}
          </button>
        </div>
      </header>

      <main className="ab-main">
        {/* ---------- Hero ---------- */}
        <section className="ab-hero">
          <div className="ab-hero-text">
            <span className="ab-badge">
              <Sparkles size={14} />
              {t.hero.badge}
            </span>
            <h1 className="ab-title">
              {t.hero.titleA}
              <br />
              <span className="ab-title-accent">{t.hero.titleB}</span>
            </h1>
            <p className="ab-hero-desc">{t.hero.desc}</p>
            <div className="ab-hero-actions">
              <a href="#mission" className="ab-cta">
                {t.hero.cta}
                <ArrowRight size={16} />
              </a>
            </div>
            <div className="ab-hero-stats">
              <div className="ab-stat">
                <strong>3</strong>
                <span>{t.hero.stat1}</span>
              </div>
              <div className="ab-stat">
                <strong>100%</strong>
                <span>{t.hero.stat2}</span>
              </div>
              <div className="ab-stat">
                <strong>24/7</strong>
                <span>{t.hero.stat3}</span>
              </div>
            </div>
          </div>
          <div className="ab-hero-media">
            <div className="ab-hero-frame">
              <img src={aboutHero} alt="SinLink" loading="eager" />
              <span className="ab-hero-chip">
                <Heart size={14} />
                Santé connectée
              </span>
            </div>
          </div>
        </section>

        {/* ---------- Mission ---------- */}
        <section className="ab-section" id="mission">
          <div className="ab-mission-grid">
            <div className="ab-mission-media">
              <img src={doctorHero} alt="Médecin" loading="lazy" />
            </div>
            <div className="ab-glass ab-mission">
              <span className="ab-tag">{t.mission.tag}</span>
              <h2>{t.mission.title}</h2>
              <p>{t.mission.desc}</p>
              <ul className="ab-points">
                {t.mission.points.map((p, i) => (
                  <li key={i}>
                    <CheckCircle2 size={16} />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ---------- Features ---------- */}
        <section className="ab-section">
          <div className="ab-section-head">
            <span className="ab-tag">{t.features.tag}</span>
            <h2>{t.features.title}</h2>
          </div>
          <div className="ab-grid">
            {t.features.items.map((f, i) => {
              const Icon = f.icon;
              return (
                <article key={i} className="ab-glass ab-feature">
                  <span className="ab-feature-icon">
                    <Icon size={22} />
                  </span>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* ---------- Team ---------- */}
        <section className="ab-section">
          <div className="ab-section-head">
            <span className="ab-tag">{t.team.tag}</span>
            <h2>{t.team.title}</h2>
            <p className="ab-section-desc">{t.team.desc}</p>
          </div>
          <div className="ab-team">
            {t.team.members.map((m, i) => (
              <div key={i} className="ab-glass ab-member">
                <div className="ab-member-photo">
                  <img src={m.img} alt={m.name} loading="lazy" />
                </div>
                <strong>{m.name}</strong>
                <span className="ab-role">{m.role}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Map ---------- */}
        <section className="ab-section">
          <div className="ab-section-head">
            <span className="ab-tag">{t.map.tag}</span>
            <h2>{t.map.title}</h2>
            <p className="ab-section-desc">{t.map.desc}</p>
          </div>
          <div className="ab-glass ab-map-wrap">
            <MapContainer
              center={[TIARET.lat, TIARET.lng]}
              zoom={13}
              scrollWheelZoom={false}
              dragging={false}
              touchZoom={false}
              doubleClickZoom={false}
              zoomControl={false}
              className="ab-map"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap'
                maxZoom={19}
              />
              <Marker position={[TIARET.lat, TIARET.lng]} icon={tiaretIcon}>
                <Popup>{t.map.popup}</Popup>
              </Marker>
            </MapContainer>
          </div>
        </section>

        {/* ---------- Contact ---------- */}
        <section className="ab-section" id="contact">
          <div className="ab-section-head">
            <span className="ab-tag">{t.contact.tag}</span>
            <h2>{t.contact.title}</h2>
            <p className="ab-section-desc">{t.contact.desc}</p>
          </div>
          <div className="ab-glass ab-contact">
            <div className="ab-contact-grid">
              <div className="ab-field">
                <label>{t.contact.fields.name}</label>
                <input type="text" placeholder={t.contact.fields.name} />
              </div>
              <div className="ab-field">
                <label>{t.contact.fields.email}</label>
                <input type="email" placeholder={t.contact.fields.email} />
              </div>
              <div className="ab-field">
                <label>{t.contact.fields.phone}</label>
                <input type="tel" placeholder={t.contact.fields.phone} />
              </div>
              <div className="ab-field">
                <label>{t.contact.fields.subject}</label>
                <input type="text" placeholder={t.contact.fields.subject} />
              </div>
              <div className="ab-field ab-field-full">
                <label>{t.contact.fields.message}</label>
                <textarea rows={5} placeholder={t.contact.fields.message} />
              </div>
            </div>
            <div className="ab-contact-actions">
              <button type="button" className="ab-submit">
                <Send size={16} />
                {t.contact.submit}
              </button>
              <span className="ab-note">{t.contact.note}</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="ab-footer">
        <span>{t.footer}</span>
      </footer>
    </div>
  );
}
