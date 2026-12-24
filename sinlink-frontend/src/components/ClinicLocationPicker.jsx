import { useCallback, useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Navigation, Search, MapPin, Check, AlertCircle, RefreshCw } from "lucide-react";
import "./ClinicLocationPicker.css";

/* Fonds de carte gratuits : bascule automatique si un serveur échoue */
const TILE_SOURCES = [
  {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    options: { maxZoom: 19, subdomains: "abc", attribution: "&copy; OpenStreetMap" },
  },
  {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    options: { maxZoom: 19, attribution: "&copy; Esri" },
  },
  {
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    options: { maxZoom: 19, subdomains: "abcd", attribution: "&copy; OpenStreetMap &copy; CARTO" },
  },
];

const DEFAULT_CENTER = { lat: 35.3711, lng: 1.317 };

const clinicIcon = L.divIcon({
  className: "clp-marker",
  html: `
    <span class="clp-marker-pulse"></span>
    <span class="clp-marker-pin">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
      </svg>
    </span>`,
  iconSize: [40, 46],
  iconAnchor: [20, 44],
});

function MapFocus({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyTo([target.lat, target.lng], target.zoom || 15, { duration: 0.8 });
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
    }, 300);
    const t2 = setTimeout(() => {
      try {
        map.invalidateSize();
      } catch {
        /* ignore */
      }
    }, 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [map]);
  return null;
}

const TXT = {
  fr: {
    hint: "Cliquez sur la carte ou déplacez le marqueur pour indiquer l'emplacement de votre clinique.",
    useMyLocation: "Utiliser ma position",
    locating: "Localisation...",
    searchPh: "Rechercher une ville, un quartier, une adresse...",
    search: "Rechercher",
    saved: "Position de la clinique enregistrée sur la carte.",
    chosen: "Position choisie sur la carte.",
    locatingMsg: "Détection de votre position en cours...",
    selected: "Emplacement de la clinique",
    selectedHint: "Ce point sera enregistré avec votre compte et affiché sur la carte.",
    geoDenied: "Accès à la position refusé. Cliquez sur la carte pour choisir l'emplacement.",
    geoError: "Position introuvable. Cliquez sur la carte pour choisir l'emplacement.",
    geoUnsupported: "Géolocalisation non disponible. Cliquez sur la carte.",
    searchEmpty: "Lieu introuvable. Essayez un autre nom.",
    searchError: "Recherche impossible pour le moment.",
  },
  ar: {
    hint: "اضغط على الخريطة ولا حرّك العلامة باش تحدّد مكان عيادتك.",
    useMyLocation: "استخدام موقعي",
    locating: "جاري التحديد...",
    searchPh: "ابحث عن مدينة، حي أو عنوان...",
    search: "بحث",
    saved: "تم تسجيل موقع العيادة على الخريطة.",
    chosen: "تم اختيار الموقع على الخريطة.",
    locatingMsg: "جاري رصد موقعك...",
    selected: "موقع العيادة",
    selectedHint: "هذه النقطة تتسجّل مع حسابك وتظهر على الخريطة.",
    geoDenied: "تم رفض الوصول للموقع. اضغط على الخريطة باش تختار المكان.",
    geoError: "تعذر العثور على موقعك. اضغط على الخريطة باش تختار المكان.",
    geoUnsupported: "تحديد الموقع غير متاح. اضغط على الخريطة.",
    searchEmpty: "لم يتم العثور على المكان. جرّب اسم آخر.",
    searchError: "البحث غير متاح حاليًا.",
  },
};

/**
 * Sélecteur de position sur carte (Leaflet / OpenStreetMap).
 * Props: language ("fr" | "ar"), value ({lat, lng} | null), onChange(pos)
 */
function ClinicLocationPicker({ language = "fr", value = null, onChange }) {
  const t = TXT[language === "ar" ? "ar" : "fr"];
  const isArabic = language === "ar";

  const [position, setPosition] = useState(value);
  const [focus, setFocus] = useState(
    value ? { ...value, zoom: 15, key: Date.now() } : null
  );
  const [status, setStatus] = useState("idle"); // idle | locating | ok | error
  const [message, setMessage] = useState("");
  const [address, setAddress] = useState("");
  const [addressLoading, setAddressLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);

  const [tileIdx, setTileIdx] = useState(0);
  const tileErrors = useRef(0);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  /* keep in sync if parent resets the value */
  useEffect(() => {
    if (value === null) {
      setPosition(null);
      setMessage("");
      setStatus("idle");
      setAddress("");
    }
  }, [value]);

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

  const pick = useCallback(
    (pos, { fly = false, zoom = 16, msg = "" } = {}) => {
      const clean = {
        lat: Number(pos.lat.toFixed(6)),
        lng: Number(pos.lng.toFixed(6)),
      };
      setPosition(clean);
      if (fly) setFocus({ ...clean, zoom, key: Date.now() });
      setStatus("ok");
      setMessage(msg || t.chosen);
      reverseGeocode(clean);
      if (onChange) onChange(clean);
    },
    [onChange, reverseGeocode, t.chosen]
  );

  /* ---------- géolocalisation automatique à l'ouverture ---------- */
  const locateMe = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus("error");
      setMessage(t.geoUnsupported);
      return;
    }
    setStatus("locating");
    setMessage(t.locatingMsg);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        if (!aliveRef.current) return;
        pick(
          { lat: p.coords.latitude, lng: p.coords.longitude },
          { fly: true, zoom: 16, msg: t.saved }
        );
      },
      (err) => {
        if (!aliveRef.current) return;
        setStatus("error");
        setMessage(err && err.code === 1 ? t.geoDenied : t.geoError);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }, [pick, t.geoDenied, t.geoError, t.geoUnsupported, t.locatingMsg, t.saved]);

  useEffect(() => {
    if (value) {
      reverseGeocode(value);
      return;
    }
    locateMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- recherche de lieu ---------- */
  const searchPlace = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}&accept-language=${isArabic ? "ar" : "fr"}`,
        { headers: { Accept: "application/json" } }
      );
      const data = await res.json();
      if (!data || data.length === 0) {
        setStatus("error");
        setMessage(t.searchEmpty);
        return;
      }
      setAddress(data[0].display_name || "");
      pick(
        { lat: Number(data[0].lat), lng: Number(data[0].lon) },
        { fly: true, zoom: 15, msg: t.chosen }
      );
    } catch {
      setStatus("error");
      setMessage(t.searchError);
    } finally {
      setSearching(false);
    }
  };

  const handleTileError = () => {
    tileErrors.current += 1;
    if (tileErrors.current >= 3 && tileIdx < TILE_SOURCES.length - 1) {
      tileErrors.current = 0;
      setTileIdx((i) => Math.min(i + 1, TILE_SOURCES.length - 1));
    }
  };

  const center = position || DEFAULT_CENTER;
  const source = TILE_SOURCES[tileIdx];

  return (
    <div className="clp-wrap">
      <div className="clp-toolbar">
        <div className="clp-search">
          <Search size={16} />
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
            {searching ? "..." : t.search}
          </button>
        </div>
        <button
          type="button"
          className="clp-locate"
          onClick={locateMe}
          disabled={status === "locating"}
        >
          <Navigation size={15} />
          {status === "locating" ? t.locating : t.useMyLocation}
        </button>
      </div>

      <div className="clp-map">
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={position ? 15 : 12}
          scrollWheelZoom
          className="clp-leaflet"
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
          <MapClickHandler onPick={(pos) => pick(pos, { fly: false, msg: t.chosen })} />
          <MapFocus target={focus} />

          {position && (
            <Marker
              position={[position.lat, position.lng]}
              icon={clinicIcon}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const ll = e.target.getLatLng();
                  pick(ll, { fly: false, msg: t.chosen });
                },
              }}
            />
          )}
        </MapContainer>

        <div className="clp-map-hint">
          <MapPin size={14} />
          {t.hint}
        </div>
      </div>

      {position ? (
        <div className="clp-selected">
          <div className="clp-coords">
            <div>
              <span>Latitude</span>
              <strong>{position.lat.toFixed(6)}</strong>
            </div>
            <div>
              <span>Longitude</span>
              <strong>{position.lng.toFixed(6)}</strong>
            </div>
          </div>
          <div className="clp-address">
            <strong>{t.selected}</strong>
            <span>
              {addressLoading ? "..." : address || t.selectedHint}
            </span>
          </div>
        </div>
      ) : null}

      {message && (
        <div
          className={`clp-status ${
            status === "ok" ? "is-ok" : status === "error" ? "is-err" : ""
          }`}
        >
          {status === "ok" ? (
            <Check size={15} />
          ) : status === "error" ? (
            <AlertCircle size={15} />
          ) : (
            <RefreshCw size={15} className="clp-spin" />
          )}
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}

export default ClinicLocationPicker;
