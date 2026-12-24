import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import {
  Navigation,
  Search,
  MapPin,
  Phone,
  Check,
  AlertCircle,
  Store,
  RefreshCw,
} from "lucide-react";
import API_URL from "../../config/api";
import "./PatientLocationPage.css";

/* ------------------------------------------------------------------ */
/* Fonds de carte gratuits (bascule automatique si un serveur échoue)  */
/* ------------------------------------------------------------------ */
const TILE_SOURCES = [
  {
    name: "OpenStreetMap",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    options: {
      maxZoom: 19,
      subdomains: "abc",
      attribution: "&copy; OpenStreetMap",
    },
  },
  {
    name: "Esri",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    options: {
      maxZoom: 19,
      attribution: "&copy; Esri",
    },
  },
  {
    name: "CARTO",
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    options: {
      maxZoom: 19,
      subdomains: "abcd",
      attribution: "&copy; OpenStreetMap &copy; CARTO",
    },
  },
];

const DEFAULT_CENTER = { lat: 35.3711, lng: 1.317, zoom: 12 }; // Tiaret

/* ------------------------------------------------------------------ */
/* Icônes de marqueurs                                                 */
/* ------------------------------------------------------------------ */
const patientMarkerIcon = L.divIcon({
  className: "pl-marker",
  html: `
    <span class="pl-marker-pulse"></span>
    <span class="pl-marker-me">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3"></path>
      </svg>
    </span>`,
  iconSize: [38, 38],
  iconAnchor: [19, 19],
});

const pharmacyMarkerIcon = L.divIcon({
  className: "pl-marker",
  html: `
    <span class="pl-marker-pin">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
        <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"></path>
      </svg>
    </span>`,
  iconSize: [34, 40],
  iconAnchor: [17, 38],
  popupAnchor: [0, -34],
});

/* ------------------------------------------------------------------ */
/* Helpers carte                                                       */
/* ------------------------------------------------------------------ */
function MapFocus({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyTo([target.lat, target.lng], target.zoom || 15, { duration: 0.9 });
  }, [target, map]);
  return null;
}

function MapClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function MapResize() {
  const map = useMap();
  useEffect(() => {
    const t1 = setTimeout(() => {
      try {
        map.invalidateSize();
      } catch {
        /* ignore */
      }
    }, 250);
    const t2 = setTimeout(() => {
      try {
        map.invalidateSize();
      } catch {
        /* ignore */
      }
    }, 900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [map]);
  return null;
}

function MapReady({ onReady }) {
  const map = useMap();
  useEffect(() => {
    onReady(map);
  }, [map, onReady]);
  return null;
}

function distanceKm(a, b) {
  if (!a || !b) return null;
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

/* ------------------------------------------------------------------ */
/* Textes                                                              */
/* ------------------------------------------------------------------ */
const TXT = {
  fr: {
    kicker: "Localisation",
    title: "Ma localisation",
    desc: "Activez votre position pour voir les pharmacies proches. Votre position est enregistrée automatiquement sur la carte.",
    useMyLocation: "Utiliser ma position",
    locating: "Localisation en cours...",
    myPosition: "Ma position",
    notSet: "Aucune position enregistrée. Cliquez sur la carte ou utilisez votre position.",
    coords: "Coordonnées",
    address: "Adresse",
    addressLoading: "Recherche de l'adresse...",
    clickHint: "Cliquez sur la carte ou déplacez le marqueur pour changer votre position.",
    searchPh: "Rechercher un lieu, une ville, une adresse...",
    search: "Rechercher",
    searching: "...",
    saved: "Position enregistrée automatiquement.",
    autoSaved: "Position détectée et enregistrée automatiquement.",
    saving: "Enregistrement...",
    saveError: "Impossible d'enregistrer la position.",
    geoDenied: "Accès à la position refusé. Autorisez la localisation puis réessayez, ou cliquez sur la carte.",
    geoUnsupported: "La géolocalisation n'est pas disponible sur cet appareil.",
    geoError: "Position introuvable. Réessayez ou cliquez sur la carte.",
    searchEmpty: "Aucun lieu trouvé.",
    searchError: "Recherche impossible pour le moment.",
    nearby: "Pharmacies proches",
    nearbyHint: "Pharmacies enregistrées autour de vous.",
    noPharmacies: "Aucune pharmacie avec position enregistrée.",
    noPositionForList: "Activez votre position pour voir les distances.",
    openMaps: "Ouvrir dans Google Maps",
    showOnMap: "Voir sur la carte",
    refresh: "Actualiser",
    km: "km",
  },
  ar: {
    kicker: "الموقع",
    title: "موقعي",
    desc: "فعّل موقعك باش تشوف الصيدليات القريبة. موقعك يتسجّل تلقائيًا على الخريطة.",
    useMyLocation: "استخدام موقعي",
    locating: "جاري تحديد الموقع...",
    myPosition: "موقعي",
    notSet: "ما فيهش موقع مسجّل. اضغط على الخريطة ولا استعمل موقعك.",
    coords: "الإحداثيات",
    address: "العنوان",
    addressLoading: "جاري البحث عن العنوان...",
    clickHint: "اضغط على الخريطة ولا حرّك العلامة باش تبدّل موقعك.",
    searchPh: "ابحث عن مدينة، شارع أو عنوان...",
    search: "بحث",
    searching: "...",
    saved: "تم تسجيل الموقع تلقائيًا.",
    autoSaved: "تم رصد موقعك وتسجيله تلقائيًا.",
    saving: "جاري التسجيل...",
    saveError: "تعذر تسجيل الموقع.",
    geoDenied: "تم رفض الوصول للموقع. افتح صلاحية الموقع وأعد المحاولة، ولا اضغط على الخريطة.",
    geoUnsupported: "تحديد الموقع غير متاح في هذا الجهاز.",
    geoError: "تعذر العثور على الموقع. أعد المحاولة ولا اضغط على الخريطة.",
    searchEmpty: "لم يتم العثور على مكان.",
    searchError: "البحث غير متاح حاليًا.",
    nearby: "الصيدليات القريبة",
    nearbyHint: "الصيدليات المسجّلة قريب منك.",
    noPharmacies: "ما فيهش صيدلية بموقع مسجّل.",
    noPositionForList: "فعّل موقعك باش تشوف المسافات.",
    openMaps: "فتح في خرائط Google",
    showOnMap: "عرض على الخريطة",
    refresh: "تحديث",
    km: "كم",
  },
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
function PatientLocationPage({ language = "fr", onSaved }) {
  const t = TXT[language === "ar" ? "ar" : "fr"];
  const isArabic = language === "ar";

  const [position, setPosition] = useState(null);
  const [focus, setFocus] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | locating | saving | saved | error
  const [error, setError] = useState("");
  const [address, setAddress] = useState("");
  const [addressLoading, setAddressLoading] = useState(false);

  const [pharmacies, setPharmacies] = useState([]);
  const [loadingPharmacies, setLoadingPharmacies] = useState(false);

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);

  const [tileIdx, setTileIdx] = useState(0);
  const tileErrors = useRef(0);
  const mapRef = useRef(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  /* ---------- reverse geocoding (OpenStreetMap Nominatim) ---------- */
  const reverseGeocode = useCallback(
    async (pos) => {
      if (!pos) return;
      setAddressLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${pos.lat}&lon=${pos.lng}&accept-language=${isArabic ? "ar" : "fr"}`,
          { headers: { Accept: "application/json" } }
        );
        const data = await res.json();
        if (aliveRef.current) setAddress(data?.display_name || "");
      } catch {
        if (aliveRef.current) setAddress("");
      } finally {
        if (aliveRef.current) setAddressLoading(false);
      }
    },
    [isArabic]
  );

  /* ---------- save position ---------- */
  const saveLocation = useCallback(
    async (pos, auto = false) => {
      if (!pos) return;
      setStatus("saving");
      setError("");
      try {
        await axios.put(
          `${API_URL}/patient/location`,
          { latitude: pos.lat, longitude: pos.lng },
          { withCredentials: true, headers: { Accept: "application/json" } }
        );
        if (!aliveRef.current) return;
        setStatus("saved");
        if (onSaved) onSaved(pos);
        setTimeout(() => {
          if (aliveRef.current) {
            setStatus((s) => (s === "saved" ? "idle" : s));
          }
        }, 4500);
      } catch (err) {
        if (!aliveRef.current) return;
        setStatus("error");
        setError(err.response?.data?.message || t.saveError);
      }
    },
    [onSaved, t.saveError]
  );

  /* ---------- set position from map / geolocation / search ---------- */
  const applyPosition = useCallback(
    (pos, { zoom = 16, save = true, fly = true, auto = false } = {}) => {
      setPosition(pos);
      if (fly) setFocus({ ...pos, zoom, key: Date.now() });
      reverseGeocode(pos);
      if (save) saveLocation(pos, auto);
    },
    [reverseGeocode, saveLocation]
  );

  /* ---------- geolocation ---------- */
  const locateMe = useCallback(
    (auto = false) => {
      setError("");
      if (!navigator.geolocation) {
        setStatus("error");
        setError(t.geoUnsupported);
        return;
      }
      setStatus("locating");
      navigator.geolocation.getCurrentPosition(
        (p) => {
          if (!aliveRef.current) return;
          applyPosition(
            {
              lat: Number(p.coords.latitude.toFixed(6)),
              lng: Number(p.coords.longitude.toFixed(6)),
            },
            { zoom: 16, save: true, fly: true, auto: true }
          );
        },
        (err) => {
          if (!aliveRef.current) return;
          setStatus("error");
          setError(err && err.code === 1 ? t.geoDenied : t.geoError);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
      );
    },
    [applyPosition, t.geoDenied, t.geoError, t.geoUnsupported]
  );

  /* ---------- load profile location + pharmacies, then auto locate ---------- */
  const loadPharmacies = useCallback(async () => {
    setLoadingPharmacies(true);
    try {
      const res = await axios.get(`${API_URL}/pharmacies`, {
        headers: { Accept: "application/json" },
      });
      const list = Array.isArray(res.data) ? res.data : res.data.pharmacies || [];
      const withCoords = list.filter(
        (p) => p && p.latitude != null && p.longitude != null
      );
      if (aliveRef.current) setPharmacies(withCoords);
    } catch {
      if (aliveRef.current) setPharmacies([]);
    } finally {
      if (aliveRef.current) setLoadingPharmacies(false);
    }
  }, []);

  useEffect(() => {
    let first = true;
    (async () => {
      try {
        const res = await axios.get(`${API_URL}/patient/profile`, {
          withCredentials: true,
          headers: { Accept: "application/json" },
        });
        const p = res.data?.patient;
        if (aliveRef.current && p && p.latitude != null && p.longitude != null) {
          const pos = { lat: Number(p.latitude), lng: Number(p.longitude) };
          setPosition(pos);
          setFocus({ ...pos, zoom: 15, key: Date.now() });
          reverseGeocode(pos);
        }
      } catch {
        /* pas de profil : on continue */
      }
      loadPharmacies();
      // Détection automatique de la position à l'ouverture (enregistrée ensuite sur la carte)
      if (first) {
        first = false;
        locateMe(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- search place ---------- */
  const searchPlace = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    setError("");
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}&accept-language=${isArabic ? "ar" : "fr"}`,
        { headers: { Accept: "application/json" } }
      );
      const data = await res.json();
      if (!data || data.length === 0) {
        setStatus("error");
        setError(t.searchEmpty);
        return;
      }
      const pos = {
        lat: Number(Number(data[0].lat).toFixed(6)),
        lng: Number(Number(data[0].lon).toFixed(6)),
      };
      setAddress(data[0].display_name || "");
      applyPosition(pos, { zoom: 15, save: true, fly: true });
    } catch {
      setStatus("error");
      setError(t.searchError);
    } finally {
      setSearching(false);
    }
  };

  /* ---------- tiles fallback ---------- */
  const handleTileError = () => {
    tileErrors.current += 1;
    if (tileErrors.current >= 3 && tileIdx < TILE_SOURCES.length - 1) {
      tileErrors.current = 0;
      setTileIdx((i) => Math.min(i + 1, TILE_SOURCES.length - 1));
    }
  };

  /* ---------- nearby pharmacies sorted by distance ---------- */
  const nearby = useMemo(() => {
    return pharmacies
      .map((p) => ({
        ...p,
        lat: Number(p.latitude),
        lng: Number(p.longitude),
        dist: position ? distanceKm(position, { lat: Number(p.latitude), lng: Number(p.longitude) }) : null,
      }))
      .sort((a, b) => (a.dist == null ? 1 : b.dist == null ? -1 : a.dist - b.dist));
  }, [pharmacies, position]);

  const center = position || DEFAULT_CENTER;
  const source = TILE_SOURCES[tileIdx];

  const statusClass =
    status === "saved" ? "is-ok" : status === "error" ? "is-err" : status === "idle" ? "" : "is-busy";

  const statusText =
    status === "locating"
      ? t.locating
      : status === "saving"
      ? t.saving
      : status === "saved"
      ? t.saved
      : t.myPosition;

  return (
    <div className="pl-page">
      {/* ============ HEAD ============ */}
      <div className="page-card pl-head">
        <div className="pl-head-text">
          <span className="pl-kicker">
            <Navigation size={14} />
            {t.kicker}
          </span>
          <h2>{t.title}</h2>
          <p>{t.desc}</p>
        </div>

        <button
          type="button"
          className="pl-locate-btn"
          onClick={() => locateMe(false)}
          disabled={status === "locating"}
        >
          <Navigation size={17} />
          {status === "locating" ? t.locating : t.useMyLocation}
        </button>
      </div>

      {/* ============ MAP + SIDE ============ */}
      <div className="pl-grid">
        <div className="page-card pl-map-card">
          <div className="pl-toolbar">
            <div className="pl-search">
              <Search size={17} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    searchPlace();
                  }
                }}
                placeholder={t.searchPh}
              />
              <button type="button" onClick={searchPlace} disabled={searching}>
                {searching ? t.searching : t.search}
              </button>
            </div>

            <button
              type="button"
              className="pl-icon-btn"
              onClick={loadPharmacies}
              disabled={loadingPharmacies}
              title={t.refresh}
            >
              <RefreshCw size={16} />
            </button>
          </div>

          <div className="pl-map">
            <MapContainer
              center={[center.lat, center.lng]}
              zoom={center.zoom || 13}
              scrollWheelZoom
              className="pl-leaflet"
              attributionControl
            >
              <TileLayer
                key={tileIdx}
                url={source.url}
                attribution={source.options.attribution}
                maxZoom={source.options.maxZoom}
                subdomains={source.options.subdomains || "abc"}
                eventHandlers={{ tileerror: handleTileError }}
              />
              <MapResize />
              <MapReady onReady={(m) => (mapRef.current = m)} />
              <MapClickHandler
                onPick={(pos) =>
                  applyPosition(
                    {
                      lat: Number(pos.lat.toFixed(6)),
                      lng: Number(pos.lng.toFixed(6)),
                    },
                    { zoom: 16, save: true, fly: false }
                  )
                }
              />
              <MapFocus target={focus} />

              {position && (
                <Marker
                  position={[position.lat, position.lng]}
                  icon={patientMarkerIcon}
                  draggable
                  eventHandlers={{
                    dragend: (e) => {
                      const ll = e.target.getLatLng();
                      applyPosition(
                        {
                          lat: Number(ll.lat.toFixed(6)),
                          lng: Number(ll.lng.toFixed(6)),
                        },
                        { zoom: 16, save: true, fly: false }
                      );
                    },
                  }}
                >
                  <Popup>
                    <strong>{t.myPosition}</strong>
                    <br />
                    {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
                  </Popup>
                </Marker>
              )}

              {nearby.map((ph) => (
                <Marker
                  key={ph.id}
                  position={[ph.lat, ph.lng]}
                  icon={pharmacyMarkerIcon}
                >
                  <Popup>
                    <strong>{ph.nom}</strong>
                    <br />
                    {ph.adresse || ""}
                    {ph.dist != null ? (
                      <>
                        <br />
                        {ph.dist.toFixed(1)} {t.km}
                      </>
                    ) : null}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            <div className="pl-map-hint">
              <MapPin size={14} />
              {t.clickHint}
            </div>
          </div>
        </div>

        <aside className="pl-side">
          {/* position card */}
          <div className="page-card pl-info-card">
            <h3>
              <MapPin size={17} />
              {t.myPosition}
            </h3>

            {position ? (
              <>
                <div className="pl-coords">
                  <div>
                    <span>Latitude</span>
                    <strong>{position.lat.toFixed(6)}</strong>
                  </div>
                  <div>
                    <span>Longitude</span>
                    <strong>{position.lng.toFixed(6)}</strong>
                  </div>
                </div>

                <div className="pl-address">
                  <span>{t.address}</span>
                  <strong>
                    {addressLoading ? t.addressLoading : address || "—"}
                  </strong>
                </div>

                <a
                  className="pl-link-btn"
                  href={`https://www.google.com/maps?q=${position.lat},${position.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Navigation size={15} />
                  {t.openMaps}
                </a>
              </>
            ) : (
              <p className="pl-muted">{t.notSet}</p>
            )}

            {status !== "idle" && (
              <div className={`pl-status ${statusClass}`}>
                {status === "error" ? (
                  <AlertCircle size={16} />
                ) : status === "saved" ? (
                  <Check size={16} />
                ) : (
                  <RefreshCw size={16} className="pl-spin" />
                )}
                <span>{status === "error" ? error : statusText}</span>
              </div>
            )}
            {status === "idle" && error && (
              <div className="pl-status is-err">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* nearby pharmacies */}
          <div className="page-card pl-info-card">
            <h3>
              <Store size={17} />
              {t.nearby}
            </h3>
            <p className="pl-muted">{t.nearbyHint}</p>

            {nearby.length === 0 ? (
              <p className="pl-muted">{t.noPharmacies}</p>
            ) : (
              <ul className="pl-pharm-list">
                {nearby.map((ph) => (
                  <li key={ph.id}>
                    <div className="pl-pharm-main">
                      <strong>{ph.nom}</strong>
                      <span>{ph.adresse || "—"}</span>
                      {ph.dist != null ? (
                        <em>
                          {ph.dist.toFixed(1)} {t.km}
                        </em>
                      ) : (
                        <em>{t.noPositionForList}</em>
                      )}
                    </div>
                    <div className="pl-pharm-actions">
                      <button
                        type="button"
                        title={t.showOnMap}
                        onClick={() => {
                          const target = { lat: ph.lat, lng: ph.lng };
                          if (position) {
                            setFocus({
                              lat: (position.lat + target.lat) / 2,
                              lng: (position.lng + target.lng) / 2,
                              zoom: 13,
                              key: Date.now(),
                            });
                          } else {
                            setFocus({ ...target, zoom: 15, key: Date.now() });
                          }
                          const el = document.querySelector(".pl-map");
                          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                        }}
                      >
                        <MapPin size={15} />
                      </button>
                      {ph.telephone && (
                        <a href={`tel:${ph.telephone}`} title={ph.telephone}>
                          <Phone size={15} />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default PatientLocationPage;
