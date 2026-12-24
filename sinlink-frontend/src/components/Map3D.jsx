import { useEffect, useRef } from "react";

function normalizeMarkers(marker, markerHtml, markers) {
  const list = [];
  if (marker) list.push({ lat: marker[0], lng: marker[1], html: markerHtml || "📍", popup: null });
  if (Array.isArray(markers)) {
    markers.forEach((m) => {
      if (m && m.lat != null && m.lng != null) {
        list.push({ lat: m.lat, lng: m.lng, html: m.html || "📍", popup: m.popup || null });
      }
    });
  }
  return list;
}

export default function Map3D({ center = [35.3713, 1.3217], zoom = 15, height = 360, onMapClick, marker, markerHtml, markers, target }) {
  const idRef = useRef("map3d-" + Math.random().toString(36).slice(2, 10));
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const clickRef = useRef(onMapClick);
  clickRef.current = onMapClick;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !window.Ana3D) return;
    const map = window.Ana3D.map(idRef.current, { center, zoom });
    mapRef.current = map;
    map.on("click", (e) => {
      if (clickRef.current) clickRef.current([e.latlng.lat, e.latlng.lng]);
    });

    const list = normalizeMarkers(marker, markerHtml, markers);
    list.forEach((m) => {
      const mk = window.Ana3D.marker([m.lat, m.lng], {
        icon: window.Ana3D.divIcon({
          html: m.html,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        }),
      });
      if (m.popup) mk.bindPopup(m.popup);
      mk.addTo(map);
      markersRef.current.push(mk);
    });

    setTimeout(() => { try { map.invalidateSize(); } catch (e) {} }, 300);

    return () => {
      markersRef.current.forEach((mk) => { try { mk.remove(); } catch (e) {} });
      markersRef.current = [];
      try { map.gl.remove(); } catch (e) {}
      mapRef.current = null;
    };
  }, []);

  // fly to target
  useEffect(() => {
    if (!mapRef.current || !target) return;
    try {
      mapRef.current.flyTo([target.lat || target[0], target.lng || target[1]], target.zoom || target[2] || zoom);
    } catch (e) {}
  }, [target]);

  // update markers
  useEffect(() => {
    if (!mapRef.current) return;
    markersRef.current.forEach((mk) => { try { mk.remove(); } catch (e) {} });
    markersRef.current = [];
    const list = normalizeMarkers(marker, markerHtml, markers);
    list.forEach((m) => {
      const mk = window.Ana3D.marker([m.lat, m.lng], {
        icon: window.Ana3D.divIcon({
          html: m.html,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        }),
      });
      if (m.popup) mk.bindPopup(m.popup);
      mk.addTo(mapRef.current);
      markersRef.current.push(mk);
    });
  }, [marker, markers]);

  return (
    <div
      id={idRef.current}
      ref={containerRef}
      style={{ height, width: "100%", borderRadius: 12, overflow: "hidden" }}
    />
  );
}
