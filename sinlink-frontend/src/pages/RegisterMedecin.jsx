import { useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import API_URL from "../config/api"
import ClinicLocationPicker from "../components/ClinicLocationPicker"
function RegisterMedecin() {
  const [language, setLanguage] = useState("fr")

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [clinicCoords, setClinicCoords] = useState(null)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    date_naissance: "",
    sexe: "",
    telephone: "",
    email: "",
    adresse: "",
    password: "",
    password_confirmation: "",

    numero_ordre: "",
    specialite: "",
    nom_clinique: "",
    adresse_clinique: "",
    telephone_professionnel: "",

    document_professionnel: null,
  })

  const navigate = useNavigate()

  const isArabic = language === "ar"

  // =========================================================
  // HANDLE CHANGE
  // =========================================================

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    setError("")
    setSuccess("")
  }

  // =========================================================
  // HANDLE TELEPHONE
  // =========================================================

  const handleTelephoneChange = (e) => {
    const value = e.target.value
      .replace(/\D/g, "")
      .slice(0, 10)

    setFormData((prev) => ({
      ...prev,
      telephone: value,
    }))

    setError("")
    setSuccess("")
  }

  // =========================================================
  // HANDLE TELEPHONE PROFESSIONNEL
  // =========================================================

  const handleTelephoneProfessionnelChange = (e) => {
    const value = e.target.value
      .replace(/\D/g, "")
      .slice(0, 10)

    setFormData((prev) => ({
      ...prev,
      telephone_professionnel: value,
    }))

    setError("")
    setSuccess("")
  }

  // =========================================================
  // HANDLE DOCUMENT
  // =========================================================

  const handleDocumentChange = (e) => {
    const file = e.target.files[0]

    if (!file) {
      setFormData((prev) => ({
        ...prev,
        document_professionnel: null,
      }))
      return
    }

    // Vérification PDF
    if (file.type !== "application/pdf") {
      setError(
        isArabic
          ? "يرجى اختيار وثيقة بصيغة PDF فقط."
          : "Veuillez sélectionner uniquement un document au format PDF."
      )

      e.target.value = ""

      setFormData((prev) => ({
        ...prev,
        document_professionnel: null,
      }))

      return
    }

    // Taille maximale : 5 MB
    if (file.size > 5 * 1024 * 1024) {
      setError(
        isArabic
          ? "حجم الوثيقة يجب ألا يتجاوز 5 ميغابايت."
          : "La taille du document ne doit pas dépasser 5 Mo."
      )

      e.target.value = ""

      setFormData((prev) => ({
        ...prev,
        document_professionnel: null,
      }))

      return
    }

    setFormData((prev) => ({
      ...prev,
      document_professionnel: file,
    }))

    setError("")
    setSuccess("")
  }

  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError("")
    setSuccess("")

    // ---------------------------------------------------------
    // PASSWORD
    // ---------------------------------------------------------

    if (formData.password.length < 8) {
      setError(
        isArabic
          ? "كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل."
          : "Le mot de passe doit contenir au moins 8 caractères."
      )

      return
    }

    // ---------------------------------------------------------
    // CONFIRM PASSWORD
    // ---------------------------------------------------------

    if (
      formData.password !==
      formData.password_confirmation
    ) {
      setError(
        isArabic
          ? "كلمتا المرور غير متطابقتين."
          : "Les mots de passe ne correspondent pas."
      )

      return
    }

    // ---------------------------------------------------------
    // TELEPHONE
    // ---------------------------------------------------------

    if (formData.telephone.length !== 10) {
      setError(
        isArabic
          ? "رقم الهاتف يجب أن يحتوي على 10 أرقام."
          : "Le numéro de téléphone doit contenir 10 chiffres."
      )

      return
    }

    // ---------------------------------------------------------
    // TELEPHONE PROFESSIONNEL
    // ---------------------------------------------------------

    if (
      formData.telephone_professionnel.length !== 10
    ) {
      setError(
        isArabic
          ? "رقم الهاتف المهني يجب أن يحتوي على 10 أرقام."
          : "Le téléphone professionnel doit contenir 10 chiffres."
      )

      return
    }

    // ---------------------------------------------------------
    // DOCUMENT
    // ---------------------------------------------------------

    if (!formData.document_professionnel) {
      setError(
        isArabic
          ? "يرجى تحميل الوثيقة المهنية بصيغة PDF."
          : "Veuillez télécharger votre document professionnel au format PDF."
      )

      return
    }

    // ---------------------------------------------------------
    // FORMDATA
    // ---------------------------------------------------------

    // ---------------------------------------------------------
    // LOCALISATION DE LA CLINIQUE
    // ---------------------------------------------------------

    if (!clinicCoords) {
      setError(
        isArabic
          ? "يرجى تحديد موقع العيادة على الخريطة."
          : "Veuillez indiquer la localisation de votre clinique sur la carte."
      )

      return
    }

    const data = new FormData()

    data.append("nom", formData.nom)
    data.append("prenom", formData.prenom)
    data.append(
      "date_naissance",
      formData.date_naissance
    )
    data.append("sexe", formData.sexe)
    data.append("telephone", formData.telephone)
    data.append("email", formData.email)
    data.append("adresse", formData.adresse)
    data.append("password", formData.password)
    data.append(
      "password_confirmation",
      formData.password_confirmation
    )

    data.append(
      "numero_ordre",
      formData.numero_ordre
    )

    data.append(
      "specialite",
      formData.specialite
    )

    data.append(
      "nom_clinique",
      formData.nom_clinique
    )

    data.append(
      "adresse_clinique",
      formData.adresse_clinique
    )

    data.append(
      "telephone_professionnel",
      formData.telephone_professionnel
    )

    data.append(
      "document_professionnel",
      formData.document_professionnel
    )

    if (clinicCoords) {
      data.append("latitude", clinicCoords.lat)
      data.append("longitude", clinicCoords.lng)
    }

    // ---------------------------------------------------------
    // API
    // ---------------------------------------------------------

    try {
      setLoading(true)

      const response = await axios.post(
        `${API_URL}/medecins`,
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      )

      console.log(
        "Réponse Laravel :",
        response.data
      )

      setSuccess(
        isArabic
          ? "تم إرسال طلب التسجيل بنجاح. طلبك قيد المراجعة من طرف المسؤول."
          : "Votre demande d'inscription a été envoyée avec succès. Elle est actuellement en attente de validation par l'administrateur."
      )

      // -------------------------------------------------------
      // RESET
      // -------------------------------------------------------

      setFormData({
        nom: "",
        prenom: "",
        date_naissance: "",
        sexe: "",
        telephone: "",
        email: "",
        adresse: "",
        password: "",
        password_confirmation: "",

        numero_ordre: "",
        specialite: "",
        nom_clinique: "",
        adresse_clinique: "",
        telephone_professionnel: "",

        document_professionnel: null,
      })

      setClinicCoords(null)

    } catch (err) {
      console.error(
        "Erreur inscription médecin :",
        err
      )

      if (err.response) {
        console.log(
          "Status :",
          err.response.status
        )

    console.log(
  "ERROR COMPLET :",
  JSON.stringify(err.response.data, null, 2)
);
        // -----------------------------------------------------
        // LARAVEL VALIDATION ERRORS
        // -----------------------------------------------------

        if (err.response.data.errors) {
          const errors =
            err.response.data.errors

          const firstError =
            Object.values(errors)[0]?.[0]

          setError(
            firstError ||
              (
                isArabic
                  ? "تحقق من المعلومات المدخلة."
                  : "Vérifiez les informations saisies."
              )
          )

        } else {

          setError(
            err.response.data.message ||
              (
                isArabic
                  ? "حدث خطأ أثناء إنشاء الحساب."
                  : "Une erreur est survenue lors de la création du compte."
              )
          )
        }

      } else {

        setError(
          isArabic
            ? "تعذر الاتصال بخادم Laravel."
            : "Impossible de contacter le serveur Laravel."
        )
      }

    } finally {
      setLoading(false)
    }
  }

  // =========================================================
  // RETURN
  // =========================================================

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className="
        sl-auth relative min-h-screen w-full
        overflow-x-hidden
        bg-cover bg-center bg-no-repeat
        text-[#0E3F3B]
      "
      style={{
        backgroundImage:
          "url('/background.jpg')",
      }}
    >

      {/* =====================================================
          BACKGROUND OVERLAY
      ====================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          bg-white/25
        "
      />

      {/* =====================================================
          HEADER
      ====================================================== */}

      <header
        className="
          relative
          z-10
          flex
          items-start
          justify-between
          px-5
          py-5

          sm:px-8
          sm:py-6

          md:px-10
          md:py-7

          lg:px-14
          lg:py-8
        "
      >

        {/* =================================================
            LOGO + RETURN
        ================================================== */}

        <div className="flex flex-col items-start">

          {/* LOGO */}

          <img
            src="/logo.png"
            alt="SinLink"
            className="
              h-14
              w-auto

              drop-shadow-[0_4px_12px_rgba(14,63,59,0.15)]

              sm:h-20
              md:h-22
              lg:h-24
            "
          />

          {/* RETURN */}

          <button
            type="button"
            onClick={() =>
              navigate("/register")
            }
            className="
              group
              mt-1
              flex
              items-center
              gap-2
              rounded-full
              border
              border-[#C99D45]/60
              bg-white/35
              px-3
              py-1.5
              text-xs
              font-semibold
              text-[#0E3F3B]
              backdrop-blur-md
              transition-all
              duration-300

              hover:border-[#C99D45]
              hover:bg-white/55
              hover:shadow-[0_5px_18px_rgba(201,157,69,0.18)]

              active:scale-95

              sm:px-4
              sm:py-2
              sm:text-sm
            "
          >

            <span
              className="
                text-base
                text-[#B8862D]
                transition-transform
                duration-300

                group-hover:-translate-x-1
              "
            >
              {isArabic
                ? "→"
                : "←"}
            </span>

            <span>
              {isArabic
                ? "العودة إلى الاختيار"
                : "Retour au choix"}
            </span>

          </button>

        </div>

        {/* =================================================
            LANGUAGE
        ================================================== */}

        <div
          className="
            flex
            items-center
            gap-1
            rounded-full
            border
            border-[#C99D45]/50
            bg-white/45
            p-1
            shadow-[0_4px_15px_rgba(201,157,69,0.10)]
            backdrop-blur-md
          "
        >

          {/* FR */}

          <button
            type="button"
            onClick={() =>
              setLanguage("fr")
            }
            className={`
              rounded-full
              px-3
              py-1.5
              text-xs
              font-semibold
              transition-all
              duration-300

              sm:px-4
              sm:py-2
              sm:text-sm

              ${
                language === "fr"
                  ? "bg-[#C99D45] text-white shadow-md"
                  : "text-[#0E3F3B] hover:bg-white/60"
              }
            `}
          >
            FR
          </button>

          {/* AR */}

          <button
            type="button"
            onClick={() =>
              setLanguage("ar")
            }
            className={`
              rounded-full
              px-3
              py-1.5
              text-xs
              font-semibold
              transition-all
              duration-300

              sm:px-4
              sm:py-2
              sm:text-sm

              ${
                language === "ar"
                  ? "bg-[#C99D45] text-white shadow-md"
                  : "text-[#0E3F3B] hover:bg-white/60"
              }
            `}
          >
            العربية
          </button>

        </div>

      </header>

      {/* =====================================================
          CONTENT
      ====================================================== */}

      <main
        className="
          relative
          z-10
          mx-auto
          w-full
          max-w-4xl
          px-5
          pb-12
          pt-4

          sm:px-8
          md:px-10
        "
      >

        {/* =================================================
            TITLE
        ================================================== */}

        <div className="mb-8 text-center">

          <h1
            className="
              text-3xl
              font-extrabold
              text-[#083F3A]

              sm:text-4xl
              md:text-5xl
            "
          >
            {isArabic
              ? "إنشاء حساب الطبيب"
              : "Créer votre compte médecin"}
          </h1>

          <p
            className="
              mt-3
              text-base
              leading-7
              text-[#315B56]

              sm:text-lg
            "
          >
            {isArabic
              ? "أدخل معلوماتك لإنشاء حسابك على SinLink"
              : "Renseignez vos informations pour créer votre compte médecin sur SinLink"}
          </p>

          {/* GOLD DECORATION */}

          <div
            className="
              mx-auto
              mt-4
              flex
              items-center
              justify-center
              gap-3
            "
          >

            <span
              className="
                h-px
                w-10
                bg-gradient-to-r
                from-transparent
                to-[#C99D45]

                sm:w-16
              "
            />

            <span className="text-[#C99D45]">
              ✦
            </span>

            <span
              className="
                h-px
                w-10
                bg-gradient-to-l
                from-transparent
                to-[#C99D45]

                sm:w-16
              "
            />

          </div>

        </div>

        {/* =================================================
            ERROR MESSAGE
        ================================================== */}

        {error && (
          <div
            className="
              mb-5
              rounded-xl
              border
              border-red-300
              bg-red-50/90
              px-4
              py-3
              text-center
              font-semibold
              text-red-700
              shadow-sm
            "
          >
            {error}
          </div>
        )}

        {/* =================================================
            SUCCESS MESSAGE
        ================================================== */}

        {success && (
          <div
            className="
              mb-5
              rounded-xl
              border
              border-green-300
              bg-green-50/90
              px-4
              py-3
              text-center
              font-semibold
              text-green-700
              shadow-sm
            "
          >
            {success}
          </div>
        )}

        {/* =================================================
            FORM
        ================================================== */}

        <form
          onSubmit={handleSubmit}
          encType="multipart/form-data"
          className="
            rounded-3xl
            border
            border-[#C99D45]/50
            bg-white/30
            p-5
            shadow-[0_10px_35px_rgba(14,63,59,0.08)]
            backdrop-blur-md

            sm:p-8
            md:p-10
          "
        >

          {/* =================================================
              PERSONAL INFORMATION
          ================================================== */}

          <div>

            <h2
              className="
                mb-5
                text-xl
                font-bold
                text-[#0E3F3B]

                sm:text-2xl
              "
            >
              {isArabic
                ? "المعلومات الشخصية"
                : "Informations personnelles"}
            </h2>

            <div
              className="
                grid
                grid-cols-1
                gap-5

                md:grid-cols-2
              "
            >

              {/* NOM */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "الاسم"
                    : "Nom"}
                </label>

                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  placeholder={
                    isArabic
                      ? "أدخل اسمك"
                      : "Votre nom"
                  }
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                />

              </div>

              {/* PRENOM */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "الاسم الأول"
                    : "Prénom"}
                </label>

                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  required
                  placeholder={
                    isArabic
                      ? "أدخل اسمك الأول"
                      : "Votre prénom"
                  }
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                />

              </div>

              {/* DATE */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "تاريخ الميلاد"
                    : "Date de naissance"}
                </label>

                <input
                  type="date"
                  name="date_naissance"
                  value={formData.date_naissance}
                  onChange={handleChange}
                  required
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                />

              </div>

              {/* SEXE */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "الجنس"
                    : "Sexe"}
                </label>

                <select
                  name="sexe"
                  value={formData.sexe}
                  onChange={handleChange}
                  required
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                >

                  <option value="">
                    {isArabic
                      ? "اختر الجنس"
                      : "Sélectionnez votre sexe"}
                  </option>

                  <option value="Homme">
                    {isArabic
                      ? "ذكر"
                      : "Homme"}
                  </option>

                  <option value="Femme">
                    {isArabic
                      ? "أنثى"
                      : "Femme"}
                  </option>

                </select>

              </div>

              {/* TELEPHONE */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "رقم الهاتف"
                    : "Téléphone"}
                </label>

                <input
                  type="tel"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleTelephoneChange}
                  required
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  placeholder="0550123456"
                  dir="ltr"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                />

                <p
                  className="
                    mt-1.5
                    text-xs
                    text-[#315B56]
                  "
                >
                  {isArabic
                    ? "10 أرقام"
                    : "10 chiffres"}
                </p>

              </div>

              {/* EMAIL */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "البريد الإلكتروني"
                    : "Email"}
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="example@email.com"
                  dir="ltr"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                />

              </div>

              {/* ADRESSE */}

              <div className="md:col-span-2">

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "العنوان"
                    : "Adresse"}
                </label>

                <input
                  type="text"
                  name="adresse"
                  value={formData.adresse}
                  onChange={handleChange}
                  required
                  placeholder={
                    isArabic
                      ? "أدخل عنوانك"
                      : "Votre adresse"
                  }
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                />

              </div>

              {/* PASSWORD */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "كلمة المرور"
                    : "Mot de passe"}
                </label>

                <div className="relative">

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    placeholder="••••••••"
                    dir="ltr"
                    className="
                      w-full
                      rounded-xl
                      border
                      border-[#C99D45]/40
                      bg-white/45
                      px-4
                      py-3.5
                      pr-12
                      text-lg
                      text-[#0E3F3B]
                      outline-none
                      backdrop-blur-md
                      transition

                      focus:border-[#C99D45]
                      focus:ring-2
                      focus:ring-[#C99D45]/20
                    "
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        !showPassword
                      )
                    }
                    className="
                      absolute
                      right-3
                      top-1/2
                      -translate-y-1/2
                      text-lg
                      text-[#B8862D]
                      transition
                      hover:scale-110
                    "
                  >
                    {showPassword
                      ? "🙈"
                      : "👁️"}
                  </button>

                </div>

                <p
                  className="
                    mt-1.5
                    text-xs
                    text-[#315B56]
                  "
                >
                  {isArabic
                    ? "يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل."
                    : "Minimum 8 caractères."}
                </p>

              </div>

              {/* CONFIRM PASSWORD */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "تأكيد كلمة المرور"
                    : "Confirmation du mot de passe"}
                </label>

                <div className="relative">

                  <input
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    name="password_confirmation"
                    value={
                      formData.password_confirmation
                    }
                    onChange={handleChange}
                    required
                    minLength={8}
                    placeholder="••••••••"
                    dir="ltr"
                    className="
                      w-full
                      rounded-xl
                      border
                      border-[#C99D45]/40
                      bg-white/45
                      px-4
                      py-3.5
                      pr-12
                      text-lg
                      text-[#0E3F3B]
                      outline-none
                      backdrop-blur-md
                      transition

                      focus:border-[#C99D45]
                      focus:ring-2
                      focus:ring-[#C99D45]/20
                    "
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(
                        !showConfirmPassword
                      )
                    }
                    className="
                      absolute
                      right-3
                      top-1/2
                      -translate-y-1/2
                      text-lg
                      text-[#B8862D]
                      transition
                      hover:scale-110
                    "
                  >
                    {showConfirmPassword
                      ? "🙈"
                      : "👁️"}
                  </button>

                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              PROFESSIONAL INFORMATION
          ================================================== */}

          <div
            className="
              mt-8
              border-t
              border-[#C99D45]/20
              pt-8
            "
          >

            <h2
              className="
                mb-5
                text-xl
                font-bold
                text-[#0E3F3B]

                sm:text-2xl
              "
            >
              {isArabic
                ? "المعلومات المهنية"
                : "Informations professionnelles"}
            </h2>

            <div
              className="
                grid
                grid-cols-1
                gap-5

                md:grid-cols-2
              "
            >

              {/* NUMERO ORDRE */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "رقم التسجيل المهني"
                    : "Numéro d'ordre"}
                </label>

                <input
                  type="text"
                  name="numero_ordre"
                  value={formData.numero_ordre}
                  onChange={handleChange}
                  required
                  placeholder={
                    isArabic
                      ? "أدخل رقم التسجيل المهني"
                      : "Votre numéro d'ordre"
                  }
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                />

              </div>

              {/* SPECIALITE */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "التخصص"
                    : "Spécialité"}
                </label>

                <select
                  name="specialite"
                  value={formData.specialite}
                  onChange={handleChange}
                  required
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                >

                  <option value="">
                    {isArabic
                      ? "اختر التخصص"
                      : "Sélectionnez votre spécialité"}
                  </option>

                  <option value="Médecine générale">
                    Médecine générale
                  </option>

                  <option value="Cardiologie">
                    Cardiologie
                  </option>

                  <option value="Dermatologie">
                    Dermatologie
                  </option>

                  <option value="Pédiatrie">
                    Pédiatrie
                  </option>

                  <option value="Gynécologie">
                    Gynécologie
                  </option>

                  <option value="Neurologie">
                    Neurologie
                  </option>

                  <option value="Psychiatrie">
                    Psychiatrie
                  </option>

                  <option value="Ophtalmologie">
                    Ophtalmologie
                  </option>

                  <option value="Chirurgie">
                    Chirurgie
                  </option>

                  <option value="Autre">
                    Autre
                  </option>

                </select>

              </div>

              {/* NOM CLINIQUE */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "اسم العيادة"
                    : "Nom de la clinique"}
                </label>

                <input
                  type="text"
                  name="nom_clinique"
                  value={formData.nom_clinique}
                  onChange={handleChange}
                  placeholder={
                    isArabic
                      ? "اسم العيادة"
                      : "Nom de votre clinique"
                  }
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                />

              </div>

              {/* ADRESSE CLINIQUE */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "عنوان العيادة"
                    : "Adresse de la clinique"}
                </label>

                <input
                  type="text"
                  name="adresse_clinique"
                  value={formData.adresse_clinique}
                  onChange={handleChange}
                  placeholder={
                    isArabic
                      ? "عنوان العيادة"
                      : "Adresse de votre clinique"
                  }
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                />

              </div>

              {/* LOCALISATION CLINIQUE */}

              <div style={{ gridColumn: "1 / -1" }}>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "موقع العيادة على الخريطة"
                    : "Localisation de la clinique sur la carte"}
                </label>

                <ClinicLocationPicker
                  language={language}
                  value={clinicCoords}
                  onChange={(pos) => {
                    setClinicCoords(pos)
                    setError("")
                  }}
                />

                <p className="mt-1.5 text-xs text-[#315B56]">
                  {isArabic
                    ? "اضغط على الخريطة أو حرّك العلامة لتحديد مكان عيادتك. يتم حفظ الموقع تلقائيًا."
                    : "Cliquez sur la carte ou déplacez le marqueur pour indiquer votre clinique. La position est enregistrée automatiquement."}
                </p>

              </div>

              {/* TELEPHONE PROFESSIONNEL */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "الهاتف المهني"
                    : "Téléphone professionnel"}
                </label>

                <input
                  type="tel"
                  name="telephone_professionnel"
                  value={
                    formData.telephone_professionnel
                  }
                  onChange={
                    handleTelephoneProfessionnelChange
                  }
                  required
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  placeholder="0550123456"
                  dir="ltr"
                  className="
                    w-full
                    rounded-xl
                    border
                    border-[#C99D45]/40
                    bg-white/45
                    px-4
                    py-3.5
                    text-lg
                    text-[#0E3F3B]
                    outline-none
                    backdrop-blur-md
                    transition

                    focus:border-[#C99D45]
                    focus:ring-2
                    focus:ring-[#C99D45]/20
                  "
                />

                <p
                  className="
                    mt-1.5
                    text-xs
                    text-[#315B56]
                  "
                >
                  {isArabic
                    ? "10 أرقام"
                    : "10 chiffres"}
                </p>

              </div>

              {/* DOCUMENT PROFESSIONNEL */}

              <div>

                <label
                  className="
                    mb-2
                    block
                    text-lg
                    font-semibold
                    text-[#0E3F3B]
                  "
                >
                  {isArabic
                    ? "الوثيقة المهنية"
                    : "Document professionnel"}
                </label>

                <label
                  className="
                    flex
                    min-h-[58px]
                    w-full
                    cursor-pointer
                    items-center
                    gap-3
                    rounded-xl
                    border
                    border-dashed
                    border-[#C99D45]/60
                    bg-white/45
                    px-4
                    py-3
                    text-[#0E3F3B]
                    backdrop-blur-md
                    transition

                    hover:border-[#C99D45]
                    hover:bg-white/60
                  "
                >

                  <span
                    className="
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      bg-[#C99D45]/15
                      text-xl
                    "
                  >
                    📄
                  </span>

                  <span className="min-w-0 flex-1">

                    <span
                      className="
                        block
                        truncate
                        font-semibold
                      "
                    >
                      {formData.document_professionnel
                        ? formData.document_professionnel.name
                        : (
                          isArabic
                            ? "اختر وثيقة PDF"
                            : "Choisir un document PDF"
                        )}
                    </span>

                    <span
                      className="
                        mt-0.5
                        block
                        text-xs
                        text-[#315B56]
                      "
                    >
                      {isArabic
                        ? "PDF فقط • الحد الأقصى 5 ميغابايت"
                        : "PDF uniquement • Maximum 5 Mo"}
                    </span>

                  </span>

                  <span
                    className="
                      rounded-lg
                      bg-[#0E3F3B]
                      px-3
                      py-2
                      text-xs
                      font-semibold
                      text-white
                    "
                  >
                    {isArabic
                      ? "اختيار"
                      : "Parcourir"}
                  </span>

                  <input
                    type="file"
                    name="document_professionnel"
                    accept=".pdf,application/pdf"
                    onChange={handleDocumentChange}
                    className="hidden"
                  />

                </label>

              </div>

            </div>

          </div>

          {/* =================================================
              SUBMIT
          ================================================== */}

          <div className="mt-8 flex justify-center">

            <button
              type="submit"
              disabled={loading}
              className="
                group
                w-full
                max-w-md
                rounded-2xl
                bg-gradient-to-r
                from-[#B8862D]
                via-[#F3D58A]
                to-[#B8862D]
                p-[1.5px]
                shadow-[0_8px_25px_rgba(201,157,69,0.18)]
                transition-all
                duration-300

                hover:-translate-y-1
                hover:shadow-[0_0_30px_rgba(201,157,69,0.35)]

                active:scale-[0.98]

                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >

              <span
                className="
                  flex
                  w-full
                  items-center
                  justify-center
                  rounded-[14px]
                  bg-white/65
                  px-6
                  py-4
                  text-base
                  font-bold
                  uppercase
                  tracking-wide
                  text-[#163F3B]
                  backdrop-blur-md
                  transition-all
                  duration-300

                  group-hover:bg-white/85

                  sm:text-lg
                "
              >

                {loading
                  ? (
                    isArabic
                      ? "جاري إنشاء الحساب..."
                      : "Création en cours..."
                  )
                  : (
                    isArabic
                      ? "إرسال طلب التسجيل"
                      : "Envoyer ma demande"
                  )}

                {!loading && (
                  <span
                    className={`
                      ${
                        isArabic
                          ? "mr-3"
                          : "ml-3"
                      }
                      text-[#C99D45]
                    `}
                  >
                    {isArabic
                      ? "←"
                      : "→"}
                  </span>
                )}

              </span>

            </button>

          </div>

        </form>

      </main>

    </div>
  )
}

export default RegisterMedecin