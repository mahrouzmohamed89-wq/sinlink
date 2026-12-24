import { useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import API_URL from "../../config/api"
import doctorImg from "../../assets/home/doctor-hero-opt.jpg"

/* ---------- small inline icons ---------- */
const Svg = ({ children, size = 20, className = "" }) => (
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
    {children}
  </svg>
)
const MailIcon = (p) => (
  <Svg {...p}>
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </Svg>
)
const LockIcon = (p) => (
  <Svg {...p}>
    <rect width="18" height="11" x="3" y="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Svg>
)
const ShieldIcon = (p) => (
  <Svg {...p}>
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <path d="m9 12 2 2 4-4" />
  </Svg>
)
const KeyIcon = (p) => (
  <Svg {...p}>
    <path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4" />
    <path d="m21 2-9.6 9.6" />
    <circle cx="7.5" cy="15.5" r="5.5" />
  </Svg>
)
const ArrowIcon = ({ dir = "right", ...p }) => (
  <Svg {...p} className={`lg-arrow-${dir === "left" ? "left" : "right"} ${p.className || ""}`}>
    <path d={dir === "left" ? "M19 12H5M12 19l-7-7 7-7" : "M5 12h14M12 5l7 7-7 7"} />
  </Svg>
)

const text = {
  fr: {
    back: "Retour à l'accueil",
    badge: "Plateforme de santé digitale",
    showcaseTitle: <>Votre santé, <em>enfin connectée.</em></>,
    showcaseDesc:
      "Retrouvez vos rendez-vous, vos ordonnances et vos échanges avec vos médecins et votre pharmacien dans un espace unique et sécurisé.",
    showcaseList: ["Ordonnances numériques vérifiées", "Rendez-vous et suivi en temps réel", "Données protégées et confidentielles"],
    chipTitle: "Ordonnance numérique",
    chipSub: "Vérifiée par le médecin",
    kicker: "Espace sécurisé",
    loginTitle: "Bon retour parmi nous",
    loginDesc: "Connectez-vous à votre compte SinLink pour continuer.",
    email: "Adresse email",
    emailPh: "exemple@email.com",
    password: "Mot de passe",
    forgot: "Mot de passe oublié ?",
    submit: "Se connecter",
    submitting: "Connexion en cours...",
    noAccount: "Vous n'avez pas encore de compte ?",
    create: "Créer un compte",
    connectTitle: "Connexion",
    connectDesc: "Connectez-vous à votre compte SinLink",
    // forgot flow
    forgotTitles: { email: "Mot de passe oublié", code: "Confirmation du code", password: "Nouveau mot de passe" },
    forgotDescs: {
      email: "Entrez votre email pour récupérer votre compte.",
      code: "Entrez le code à 6 chiffres envoyé à votre adresse email.",
      password: "Entrez et confirmez votre nouveau mot de passe.",
    },
    forgotBtn: { email: "Envoyer le code", code: "Vérifier le code", password: "Réinitialiser le mot de passe" },
    sending: "Traitement...",
    backLogin: "← Retour à la connexion",
    codeLabel: "Code de vérification",
    sentTo: (mail) => `Le code a été envoyé à ${mail}`,
    newPass: "Nouveau mot de passe",
    newPassPh: "Entrez votre nouveau mot de passe",
    confirmPass: "Confirmer le mot de passe",
    confirmPassPh: "Confirmez votre mot de passe",
    // validation & errors
    vEmail: "Veuillez saisir votre adresse email.",
    vPass: "Veuillez saisir votre mot de passe.",
    vCode: "Veuillez saisir le code de vérification à 6 chiffres.",
    vPassEmpty: "Veuillez saisir et confirmer votre nouveau mot de passe.",
    vPassShort: "Le mot de passe doit contenir au moins 8 caractères.",
    vPassMatch: "Les mots de passe ne correspondent pas.",
    eLogin: "Échec de la connexion.",
    eNoUser: "Les informations de l'utilisateur sont introuvables.",
    eRole: (r) => `Type de compte inconnu : ${r}`,
    e422: "Veuillez vérifier les informations saisies.",
    e401: "Email ou mot de passe incorrect.",
    e403: "Votre compte n'est pas actif.",
    e500: "Une erreur est survenue sur le serveur.",
    eNet: "Impossible de contacter le serveur. Vérifiez que Laravel est démarré.",
    eOther: "Une erreur est survenue lors de la connexion.",
    eForgotSend: "Une erreur est survenue lors de l'envoi du code.",
    eForgotBadEmail: "Veuillez saisir une adresse email valide.",
    eForgotNoAccount: "Aucun compte associé à cette adresse email.",
    okForgot: "Le code de récupération a été généré avec succès.",
    eCode: "Le code de vérification est incorrect.",
    eCodeInvalid: "Le code de vérification est invalide.",
    eCodeExpired: "Le code est incorrect ou expiré.",
    okCode: "Code vérifié avec succès.",
    eReset: "Une erreur est survenue lors du changement du mot de passe.",
    eBadPass: "Le mot de passe est invalide.",
    okReset: "Mot de passe réinitialisé avec succès.",
    eVerify: "Une erreur est survenue lors de la vérification du code.",
  },
  ar: {
    back: "العودة إلى الرئيسية",
    badge: "منصة صحية رقمية",
    showcaseTitle: <>صحتك، <em>أصبحت متصلة.</em></>,
    showcaseDesc:
      "تابع مواعيدك ووصفاتك ومحادثاتك مع أطبائك وصيدليتك في فضاء واحد وآمن.",
    showcaseList: ["وصفات طبية رقمية موثّقة", "مواعيد ومتابعة في الوقت الحقيقي", "بيانات محمية وسرية"],
    chipTitle: "وصفة طبية رقمية",
    chipSub: "تم التحقق من الطبيب",
    kicker: "فضاء آمن",
    loginTitle: "مرحبًا بعودتك",
    loginDesc: "سجّل الدخول إلى حسابك في SinLink للمتابعة.",
    email: "البريد الإلكتروني",
    emailPh: "exemple@email.com",
    password: "كلمة المرور",
    forgot: "نسيت كلمة المرور؟",
    submit: "تسجيل الدخول",
    submitting: "جاري تسجيل الدخول...",
    noAccount: "ليس لديك حساب؟",
    create: "إنشاء حساب",
    connectTitle: "تسجيل الدخول",
    connectDesc: "سجّل الدخول إلى حسابك في SinLink",
    forgotTitles: { email: "نسيت كلمة المرور", code: "تأكيد الرمز", password: "كلمة مرور جديدة" },
    forgotDescs: {
      email: "أدخل بريدك الإلكتروني لاستعادة حسابك.",
      code: "أدخل رمز التحقق المكوّن من 6 أرقام المرسل إلى بريدك.",
      password: "أدخل كلمة المرور الجديدة وأكّدها.",
    },
    forgotBtn: { email: "إرسال الرمز", code: "تأكيد الرمز", password: "تغيير كلمة المرور" },
    sending: "جاري المعالجة...",
    backLogin: "→ العودة إلى تسجيل الدخول",
    codeLabel: "رمز التحقق",
    sentTo: (mail) => `تم إرسال الرمز إلى ${mail}`,
    newPass: "كلمة المرور الجديدة",
    newPassPh: "أدخل كلمة المرور الجديدة",
    confirmPass: "تأكيد كلمة المرور",
    confirmPassPh: "أعد إدخال كلمة المرور",
    vEmail: "يرجى إدخال البريد الإلكتروني.",
    vPass: "يرجى إدخال كلمة المرور.",
    vCode: "يرجى إدخال رمز التحقق المكوّن من 6 أرقام.",
    vPassEmpty: "يرجى إدخال كلمة المرور الجديدة وتأكيدها.",
    vPassShort: "كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل.",
    vPassMatch: "كلمتا المرور غير متطابقتين.",
    eLogin: "فشل تسجيل الدخول.",
    eNoUser: "لم يتم العثور على معلومات المستخدم.",
    eRole: (r) => `نوع الحساب غير معروف: ${r}`,
    e422: "يرجى التحقق من المعلومات المدخلة.",
    e401: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    e403: "حسابك غير نشط.",
    e500: "حدث خطأ في الخادم.",
    eNet: "تعذر الاتصال بالخادم. تأكد من تشغيل Laravel.",
    eOther: "حدث خطأ أثناء تسجيل الدخول.",
    eForgotSend: "حدث خطأ أثناء إرسال الرمز.",
    eForgotBadEmail: "يرجى إدخال بريد إلكتروني صحيح.",
    eForgotNoAccount: "لا يوجد حساب مرتبط بهذا البريد الإلكتروني.",
    okForgot: "تم إنشاء رمز الاستعادة بنجاح.",
    eCode: "رمز التحقق غير صحيح.",
    eCodeInvalid: "رمز التحقق غير صالح.",
    eCodeExpired: "رمز التحقق غير صحيح أو منتهي الصلاحية.",
    okCode: "تم تأكيد الرمز بنجاح.",
    eReset: "حدث خطأ أثناء تغيير كلمة المرور.",
    eBadPass: "كلمة المرور غير صالحة.",
    okReset: "تم تغيير كلمة المرور بنجاح.",
    eVerify: "حدث خطأ أثناء التحقق من الرمز.",
  },
}

function Login() {
  const navigate = useNavigate()

  const [language, setLanguage] = useState("fr")
  const [showPassword, setShowPassword] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [formData, setFormData] = useState({ email: "", password: "" })

  const [forgotEmail, setForgotEmail] = useState("")
  const [resetStep, setResetStep] = useState("email")
  const [resetCode, setResetCode] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const isArabic = language === "ar"
  const t = text[language]

  const clearMsgs = () => {
    setError("")
    setSuccess("")
  }

  /* ---------- LOGIN ---------- */

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    clearMsgs()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearMsgs()

    if (!formData.email.trim()) {
      setError(t.vEmail)
      return
    }
    if (!formData.password) {
      setError(t.vPass)
      return
    }

    try {
      setLoading(true)

      // CSRF cookie before login
      await axios.get(`${API_URL.replace(/\/api$/, "")}/sanctum/csrf-cookie`, {
        withCredentials: true,
        headers: { Accept: "application/json" },
      })

      const response = await axios.post(
        `${API_URL}/login`,
        { email: formData.email.trim(), password: formData.password },
        {
          withCredentials: true,
          withXSRFToken: true,
          headers: { Accept: "application/json", "Content-Type": "application/json" },
        }
      )

      if (!response.data?.success) {
        setError(response.data?.message || t.eLogin)
        return
      }

      const user = response.data?.user
      const token = response.data?.token

      if (!user) {
        setError(t.eNoUser)
        return
      }

      const role = String(user.role || "").trim().toUpperCase()

      sessionStorage.setItem("user", JSON.stringify(user))
      sessionStorage.setItem("token", token)
      sessionStorage.setItem("role", role)
      localStorage.setItem("user", JSON.stringify(user))
      localStorage.setItem("token", token)
      localStorage.setItem("role", role)

      delete axios.defaults.headers.common["Authorization"]
      axios.defaults.headers.common["Accept"] = "application/json"
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`

      setTimeout(() => {
        if (role === "ADMIN") {
          window.location.href = "/admin"
          return
        }
        if (role === "MEDECIN") {
          navigate("/medecin")
          return
        }
        if (role === "PHARMACIEN" || role === "PHARMACIENNE") {
          navigate("/pharmacien")
          return
        }
        if (role === "PATIENT") {
          navigate("/patient")
          return
        }
        setError(t.eRole(role))
      }, 400)
    } catch (err) {
      if (err.response?.status === 422) {
        setError(t.e422)
        return
      }
      if (err.response?.status === 401) {
        setError(t.e401)
        return
      }
      if (err.response?.status === 403) {
        setError(err.response?.data?.message || t.e403)
        return
      }
      if (err.response?.status === 500) {
        setError(t.e500)
        return
      }
      if (!err.response) {
        setError(t.eNet)
        return
      }
      setError(err.response?.data?.message || t.eOther)
    } finally {
      setLoading(false)
    }
  }

  /* ---------- FORGOT PASSWORD ---------- */

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    clearMsgs()

    if (!forgotEmail.trim()) {
      setError(t.vEmail)
      return
    }

    try {
      setLoading(true)
      const response = await axios.post(
        `${API_URL}/forgot-password`,
        { email: forgotEmail.trim() },
        { headers: { Accept: "application/json", "Content-Type": "application/json" } }
      )

      if (!response.data?.success) {
        setError(response.data?.message || t.eForgotSend)
        return
      }

      setSuccess(t.okForgot)
      setResetStep("code")
    } catch (err) {
      if (err.response?.status === 422) {
        setError(t.eForgotBadEmail)
        return
      }
      if (err.response?.status === 404) {
        setError(t.eForgotNoAccount)
        return
      }
      if (!err.response) {
        setError(t.eNet)
        return
      }
      setError(err.response?.data?.message || t.eForgotSend)
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyResetCode = async (e) => {
    e.preventDefault()
    clearMsgs()

    if (!resetCode.trim() || resetCode.length !== 6) {
      setError(t.vCode)
      return
    }

    try {
      setLoading(true)
      const response = await axios.post(
        `${API_URL}/verify-reset-code`,
        { email: forgotEmail.trim(), code: resetCode },
        { headers: { Accept: "application/json", "Content-Type": "application/json" } }
      )

      if (!response.data?.success) {
        setError(response.data?.message || t.eCode)
        return
      }

      setSuccess(t.okCode)
      setResetStep("password")
    } catch (err) {
      if (err.response?.status === 422) {
        setError(t.eCodeInvalid)
        return
      }
      if (err.response?.status === 400) {
        setError(err.response?.data?.message || t.eCodeExpired)
        return
      }
      if (!err.response) {
        setError(t.eNet)
        return
      }
      setError(err.response?.data?.message || t.eVerify)
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    clearMsgs()

    if (!newPassword || !confirmPassword) {
      setError(t.vPassEmpty)
      return
    }
    if (newPassword.length < 8) {
      setError(t.vPassShort)
      return
    }
    if (newPassword !== confirmPassword) {
      setError(t.vPassMatch)
      return
    }

    try {
      setLoading(true)
      const response = await axios.post(
        `${API_URL}/reset-password`,
        {
          email: forgotEmail.trim(),
          code: resetCode,
          password: newPassword,
          password_confirmation: confirmPassword,
        },
        { headers: { Accept: "application/json", "Content-Type": "application/json" } }
      )

      if (!response.data?.success) {
        setError(response.data?.message || t.eReset)
        return
      }

      setSuccess(t.okReset)
      setNewPassword("")
      setConfirmPassword("")
      setResetStep("email")
      setForgotEmail("")
      setResetCode("")
    } catch (err) {
      if (err.response?.status === 422) {
        setError(t.eBadPass)
        return
      }
      if (err.response?.status === 400) {
        setError(err.response?.data?.message || t.eCodeExpired)
        return
      }
      if (!err.response) {
        setError(t.eNet)
        return
      }
      setError(err.response?.data?.message || t.eReset)
    } finally {
      setLoading(false)
    }
  }

  const backToLogin = () => {
    setShowForgotPassword(false)
    setResetStep("email")
    setForgotEmail("")
    setResetCode("")
    setNewPassword("")
    setConfirmPassword("")
    clearMsgs()
  }

  const handleForgotSubmit = (e) => {
    if (resetStep === "email") handleForgotPassword(e)
    else if (resetStep === "code") handleVerifyResetCode(e)
    else handleResetPassword(e)
  }

  return (
    <div dir={isArabic ? "rtl" : "ltr"} className="sl-auth lg-page">
      {/* decorative background */}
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

      {/* ================= MAIN ================= */}
      <main className="lg-main">
        {/* --- Showcase --- */}
        <section className="lg-showcase">
          <span className="lg-showcase-badge">
            <ShieldIcon size={14} />
            {t.badge}
          </span>
          <h1>{t.showcaseTitle}</h1>
          <p>{t.showcaseDesc}</p>

          <ul className="lg-showcase-list">
            {t.showcaseList.map((item) => (
              <li key={item}>
                <i>✓</i>
                {item}
              </li>
            ))}
          </ul>

          <div className="lg-showcase-photo">
            <img src={doctorImg} alt="" />
            <div className="lg-showcase-chip">
              <span>✓</span>
              <div>
                <b>{t.chipTitle}</b>
                <small>{t.chipSub}</small>
              </div>
            </div>
          </div>
        </section>

        {/* --- Glass card --- */}
        <section className="lg-card">
          {!showForgotPassword ? (
            <>
              <div className="lg-card-head">
                <span className="lg-kicker">
                  <KeyIcon size={14} />
                  {t.kicker}
                </span>
                <h2>{t.loginTitle}</h2>
                <p>{t.loginDesc}</p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="lg-field">
                  <label htmlFor="lg-email">{t.email}</label>
                  <div className="lg-input-wrap">
                    <MailIcon size={18} />
                    <input
                      id="lg-email"
                      className="lg-input"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder={t.emailPh}
                      dir="ltr"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="lg-field">
                  <label htmlFor="lg-password">{t.password}</label>
                  <div className="lg-input-wrap">
                    <LockIcon size={18} />
                    <input
                      id="lg-password"
                      className="lg-input"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      dir="ltr"
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      className="lg-eye"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={t.password}
                    >
                      {showPassword ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>

                <div className="lg-row">
                  <button
                    type="button"
                    className="lg-link"
                    onClick={() => {
                      setShowForgotPassword(true)
                      clearMsgs()
                    }}
                  >
                    {t.forgot}
                  </button>
                </div>

                {error && <div className="lg-msg lg-msg-error">{error}</div>}
                {success && <div className="lg-msg lg-msg-ok">{success}</div>}

                <button type="submit" className="lg-submit" disabled={loading}>
                  {loading ? t.submitting : t.submit}
                  {!loading && <ArrowIcon dir={isArabic ? "left" : "right"} size={19} />}
                </button>
              </form>

              <div className="lg-alt">
                {t.noAccount}
                <button type="button" className="lg-link" onClick={() => navigate("/register")}>
                  {t.create}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="lg-card-head">
                <span className="lg-kicker">
                  <KeyIcon size={14} />
                  {t.kicker}
                </span>
                <h2>{t.forgotTitles[resetStep]}</h2>
                <p>{t.forgotDescs[resetStep]}</p>
              </div>

              <div className="lg-steps" aria-hidden="true">
                <span className={`lg-step-dot ${resetStep !== "email" ? "is-done" : "is-done"}`} />
                <span className={`lg-step-dot ${resetStep === "password" ? "is-done" : ""}`} />
                <span className={`lg-step-dot ${resetStep === "password" ? "is-done" : ""}`} />
              </div>

              <form onSubmit={handleForgotSubmit} noValidate>
                {resetStep === "email" && (
                  <div className="lg-field">
                    <label htmlFor="lg-forgot-email">{t.email}</label>
                    <div className="lg-input-wrap">
                      <MailIcon size={18} />
                      <input
                        id="lg-forgot-email"
                        className="lg-input"
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => {
                          setForgotEmail(e.target.value)
                          clearMsgs()
                        }}
                        placeholder={t.emailPh}
                        dir="ltr"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>
                )}

                {resetStep === "code" && (
                  <div className="lg-field">
                    <label htmlFor="lg-code">{t.codeLabel}</label>
                    <div className="lg-input-wrap">
                      <LockIcon size={18} />
                      <input
                        id="lg-code"
                        className="lg-input lg-code"
                        type="text"
                        value={resetCode}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "").slice(0, 6)
                          setResetCode(value)
                          clearMsgs()
                        }}
                        maxLength={6}
                        inputMode="numeric"
                        placeholder="••••••"
                        dir="ltr"
                        required
                      />
                    </div>
                    <p className="lg-hint">{t.sentTo(forgotEmail)}</p>
                  </div>
                )}

                {resetStep === "password" && (
                  <>
                    <div className="lg-field">
                      <label htmlFor="lg-new-pass">{t.newPass}</label>
                      <div className="lg-input-wrap">
                        <LockIcon size={18} />
                        <input
                          id="lg-new-pass"
                          className="lg-input"
                          type="password"
                          value={newPassword}
                          onChange={(e) => {
                            setNewPassword(e.target.value)
                            clearMsgs()
                          }}
                          placeholder={t.newPassPh}
                          dir="ltr"
                          autoComplete="new-password"
                          required
                        />
                      </div>
                    </div>
                    <div className="lg-field">
                      <label htmlFor="lg-confirm-pass">{t.confirmPass}</label>
                      <div className="lg-input-wrap">
                        <LockIcon size={18} />
                        <input
                          id="lg-confirm-pass"
                          className="lg-input"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value)
                            clearMsgs()
                          }}
                          placeholder={t.confirmPassPh}
                          dir="ltr"
                          autoComplete="new-password"
                          required
                        />
                      </div>
                    </div>
                  </>
                )}

                {error && <div className="lg-msg lg-msg-error">{error}</div>}
                {success && <div className="lg-msg lg-msg-ok">{success}</div>}

                <button type="submit" className="lg-submit" disabled={loading}>
                  {loading ? t.sending : t.forgotBtn[resetStep]}
                  {!loading && <ArrowIcon dir={isArabic ? "left" : "right"} size={19} />}
                </button>
              </form>

              <div className="lg-alt">
                <button type="button" className="lg-link" onClick={backToLogin}>
                  {t.backLogin}
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default Login
