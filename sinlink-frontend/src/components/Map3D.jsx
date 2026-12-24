import { useEffect, useRef, useState } from "react";

export default function Map3D({ center = [35.3713, 1.3217], zoom = 15, height = 360, onMapClick, marker, markerHtml, target }) {
  const idRef = useRef("map3d-" + Math.random().toString(36).slice(2, 10));
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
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

    if (marker) {
      const m = window.Ana3D.marker(marker, {
        icon: window.Ana3D.divIcon({
          html: markerHtml || "📍",
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        }),
      });
      m.addTo(map);
      markerRef.current = m;
    }

    // resize after layout
    setTimeout(() => { try { map.invalidateSize(); } catch (e) {} }, 300);

    return () => {
      try { if (markerRef.current) markerRef.current.remove(); } catch (e) {}
      try { map.gl.remove(); } catch (e) {}
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // fly to target
  useEffect(() => {
    if (!mapRef.current || !target) return;
    try {
      mapRef.current.flyTo(target, target[2] || zoom);
    } catch (e) {}
  }, [target]);

  // update marker position
  useEffect(() => {
    if (!mapRef.current) return;
    if (markerRef.current) {
      markerRef.current.setLatLng(marker);
    } else if (marker) {
      const m = window.Ana3D.marker(marker, {
        icon: window.Ana3D.divIcon({
          html: markerHtml || "📍",
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        }),
      });
      m.addTo(mapRef.current);
      markerRef.current = m;
    }
  }, [marker]);

  return (
    <div
      id={idRef.current}
      ref={containerRef}
      style={{ height, width: "100%", borderRadius: 12, overflow: "hidden" }}
    />
  );
}
