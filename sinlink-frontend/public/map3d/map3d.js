/* Anakati — 3D map (MapLibre GL, free, no API key).
   Google-Maps-like colours, extruded 3D buildings, day/night theme, Arabic labels.
   Vector tiles: OpenFreeMap (free, no key). Library bundled locally (maplibre-gl.js).
   Exposes a tiny Leaflet-style API so the existing page code stays almost unchanged:
     Ana3D.map(id, {center:[lat,lng], zoom, pitch, bearing})  -> setView / flyTo / invalidateSize / on('click') / removeLayer
     Ana3D.marker([lat,lng], {icon: Ana3D.divIcon({html,iconSize,iconAnchor,popupAnchor})}) -> addTo / setLatLng / on / remove / bindPopup / openPopup */
(function () {
  'use strict';
  var STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function isDark() { return document.documentElement.classList.contains('ana-dark'); }
  function glz(z) { return z + 0.7; }               // Leaflet zoom -> GL zoom (a bit closer so buildings show)

  /* ---------------- Google-Maps-like palettes ---------------- */
  var PAL = {
    light: {
      land: '#f2efe9', landAlt: '#ebe7df', water: '#a5d0f5', park: '#c8e6b9', wood: '#b6dca4',
      building: '#e4e0d7', buildingLine: '#d5d0c4', b3dLow: '#ece8df', b3dHigh: '#d6d1c6',
      road: '#ffffff', roadCasing: '#dad5ca', minorCasing: '#e4dfd5',
      primary: '#fff0b8', primaryCasing: '#e8c76b', motorway: '#fcc860', motorwayCasing: '#e1a43a',
      path: '#d8d2c6', rail: '#bdb8ae', boundary: '#b7a9c9',
      label: '#3c4043', halo: '#ffffff', waterLabel: '#4a7db8', parkLabel: '#2f6b3c',
      sky: '#bcd9f5', horizon: '#eef3f8', fog: '#f2efe9'
    },
    dark: {
      land: '#1c1317', landAlt: '#22181d', water: '#0d1b29', park: '#1b2a21', wood: '#17251d',
      building: '#2b2027', buildingLine: '#3a2d35', b3dLow: '#33262e', b3dHigh: '#4e3a45',
      road: '#3b2f37', roadCasing: '#181014', minorCasing: '#150e12',
      primary: '#5e4842', primaryCasing: '#271a1c', motorway: '#94725a', motorwayCasing: '#3a2a22',
      path: '#4b3e45', rail: '#4b3e45', boundary: '#6b5a79',
      label: '#dccfd2', halo: '#1c1317', waterLabel: '#6f9ac4', parkLabel: '#82b58d',
      sky: '#1a1030', horizon: '#3b2433', fog: '#1c1317'
    }
  };

  /* ---------------- RTL (Arabic) label shaping ---------------- */
  var rtlReady = new Promise(function (res) {
    try {
      var base = '';
      var sc = document.querySelector('script[src$="map3d.js"]');
      if (sc) base = sc.src.replace(/map3d\.js.*$/, '');
      var p = maplibregl.setRTLTextPlugin(base + 'mapbox-gl-rtl-text.js', false);
      if (p && p.then) p.then(function () { res(true); }, function () { res(false); }); else res(true);
    } catch (e) { res(false); }
  });

  /* ---------------- style builder: recolour liberty -> Google look ---------------- */
  var baseStylePromise = null;
  function loadBase() {
    if (!baseStylePromise) {
      baseStylePromise = fetch(STYLE_URL).then(function (r) {
        if (!r.ok) throw new Error('style ' + r.status);
        return r.json();
      });
      baseStylePromise.catch(function () { baseStylePromise = null; });
    }
    return baseStylePromise;
  }

  function buildStyle(base, dark, arabic) {
    var P = dark ? PAL.dark : PAL.light;
    var st = JSON.parse(JSON.stringify(base));
    var hasExtrusion = false, firstSymbol = null, vecSource = null;
    Object.keys(st.sources || {}).forEach(function (k) { if (!vecSource && st.sources[k].type === 'vector') vecSource = k; });

    st.layers.forEach(function (l) {
      var id = (l.id || '').toLowerCase(), sl = l['source-layer'] || '', t = l.type;
      l.paint = l.paint || {};
      if (t === 'symbol' && !firstSymbol) firstSymbol = l.id;

      if (t === 'background') {
        l.paint['background-color'] = P.land;
      } else if (t === 'fill-extrusion') {
        hasExtrusion = true;
        l.paint['fill-extrusion-color'] = ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 0], 0, P.b3dLow, 120, P.b3dHigh];
        l.paint['fill-extrusion-opacity'] = 0.96;
        l.paint['fill-extrusion-vertical-gradient'] = true;
      } else if (t === 'fill') {
        if (sl === 'water' || /^water/.test(id)) l.paint['fill-color'] = P.water;
        else if (sl === 'building' || /building/.test(id)) { l.paint['fill-color'] = P.building; l.paint['fill-outline-color'] = P.buildingLine; }
        else if (sl === 'landcover') l.paint['fill-color'] = /wood|forest/.test(id) ? P.wood : (/ice|sand|rock/.test(id) ? P.landAlt : P.park);
        else if (sl === 'park' || /park|cemetery|garden|golf|pitch|grass|forest|wood|nature|meadow|playground|recreation|zoo|stadium/.test(id)) l.paint['fill-color'] = P.park;
        else if (sl === 'landuse' || sl === 'aeroway') l.paint['fill-color'] = P.landAlt;
      } else if (t === 'line') {
        if (sl === 'waterway' || /waterway/.test(id)) l.paint['line-color'] = P.water;
        else if (sl === 'transportation' || /road|bridge|tunnel|rail|path|motorway|street|ferry/.test(id)) {
          var casing = /casing|outline/.test(id);
          var c;
          if (/rail|transit/.test(id)) c = P.rail;
          else if (/path|pedestrian|footway|cycleway|steps/.test(id)) c = P.path;
          else if (/motorway/.test(id)) c = casing ? P.motorwayCasing : P.motorway;
          else if (/trunk|primary/.test(id)) c = casing ? P.primaryCasing : P.primary;
          else if (/minor|service|track|street|residential/.test(id)) c = casing ? P.minorCasing : P.road;
          else c = casing ? P.roadCasing : P.road;
          if (!/ferry/.test(id)) l.paint['line-color'] = c;
        } else if (sl === 'boundary' || /boundary/.test(id)) l.paint['line-color'] = P.boundary;
      } else if (t === 'symbol') {
        var wl = sl === 'water_name' || /water/.test(id);
        var pk = sl === 'park' || /park/.test(id);
        l.paint['text-color'] = wl ? P.waterLabel : (pk ? P.parkLabel : P.label);
        l.paint['text-halo-color'] = P.halo;
        l.paint['text-halo-width'] = 1.6;
        if (arabic && l.layout && l.layout['text-field'] && sl !== 'housenumber' && !/shield|ref|number|route/.test(id)) {
          l.layout['text-field'] = ['coalesce', ['get', 'name:ar'], ['get', 'name']];
        }
      }
    });

    if (!hasExtrusion && vecSource) {
      var ext = {
        id: 'ana-3d-buildings', type: 'fill-extrusion', source: vecSource, 'source-layer': 'building', minzoom: 14,
        filter: ['!=', ['get', 'hide_3d'], true],
        paint: {
          'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 0], 0, P.b3dLow, 120, P.b3dHigh],
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.96
        }
      };
      var idx = firstSymbol ? st.layers.findIndex(function (x) { return x.id === firstSymbol; }) : -1;
      if (idx < 0) st.layers.push(ext); else st.layers.splice(idx, 0, ext);
    }

    st.sky = {
      'sky-color': P.sky, 'horizon-color': P.horizon, 'fog-color': P.fog,
      'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.7, 'fog-ground-blend': 0.55
    };
    return st;
  }

  /* ---------------- 2D / 3D toggle control ---------------- */
  function PitchToggle(owner) { this.o = owner; }
  PitchToggle.prototype.onAdd = function (gl) {
    var self = this;
    this.gl = gl;
    var c = document.createElement('div');
    c.className = 'maplibregl-ctrl maplibregl-ctrl-group ana3d-toggle';
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', 'تبديل العرض ثنائي / ثلاثي الأبعاد');
    this.btn = b;
    function sync() { var on = gl.getPitch() > 5; b.textContent = on ? '2D' : '3D'; b.classList.toggle('on', on); }
    b.addEventListener('click', function () {
      var on = gl.getPitch() > 5;
      gl.easeTo({ pitch: on ? 0 : 58, bearing: on ? 0 : -17, duration: reduce ? 0 : 900 });
    });
    gl.on('pitchend', sync); gl.on('load', sync); sync();
    c.appendChild(b); this.el = c; return c;
  };
  PitchToggle.prototype.onRemove = function () { this.el.remove(); };

  /* ---------------- Map wrapper (Leaflet-like surface) ---------------- */
  var ALL = [];
  function GLMap(id, opts) {
    opts = opts || {};
    var self = this, c = opts.center || [35.3713, 1.3217];
    this.id = id;
    var pitch = opts.pitch == null ? 58 : opts.pitch, bearing = opts.bearing == null ? -17 : opts.bearing;
    this.gl = new maplibregl.Map({
      container: id,
      style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': isDark() ? PAL.dark.land : PAL.light.land } }] },
      center: [c[1], c[0]], zoom: glz(opts.zoom || 15),
      pitch: reduce ? pitch : Math.min(pitch, 20), bearing: reduce ? bearing : 0,
      maxPitch: 75, minZoom: 3, maxZoom: 20,
      attributionControl: false, cooperativeGestures: true, dragRotate: true, pitchWithRotate: true,
      locale: {
        'CooperativeGesturesHandler.WindowsHelpText': 'استخدمي Ctrl + التمرير لتكبير الخريطة',
        'CooperativeGesturesHandler.MacHelpText': 'استخدمي ⌘ + التمرير لتكبير الخريطة',
        'CooperativeGesturesHandler.MobileHelpText': 'استخدمي إصبعين لتحريك الخريطة',
        'NavigationControl.ZoomIn': 'تكبير', 'NavigationControl.ZoomOut': 'تصغير', 'NavigationControl.ResetBearing': 'توجيه الشمال'
      }
    });
    var gl = this.gl;
    gl.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-left');
    gl.addControl(new PitchToggle(this), 'top-left');
    gl.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

    this._dark = isDark();
    this._arabic = false;
    Promise.all([loadBase(), rtlReady]).then(function (r) {
      self._base = r[0]; self._arabic = r[1];
      gl.setStyle(buildStyle(self._base, self._dark, self._arabic), { diff: false });
      gl.once('idle', function () {
        if (!reduce && Math.abs(gl.getPitch() - pitch) > 1) gl.easeTo({ pitch: pitch, bearing: bearing, duration: 2200, easing: function (t) { return 1 - Math.pow(1 - t, 3); } });
      });
    }).catch(function () { if (window.AnakaMap) AnakaMap.showError(id); });

    gl.on('error', function (e) {
      if (e && e.error && /Failed to fetch|NetworkError|AJAX/i.test(String(e.error.message || e.error)) && !self._base && window.AnakaMap) AnakaMap.showError(id);
    });
    ALL.push(this);
  }
  GLMap.prototype.setView = function (ll, z) { this.gl.jumpTo({ center: [ll[1], ll[0]], zoom: glz(z) }); return this; };
  GLMap.prototype.flyTo = function (ll, z, o) {
    var d = ((o && o.duration) || 1.2) * 1000;
    this.gl.flyTo({ center: [ll[1], ll[0]], zoom: glz(z), duration: reduce ? 0 : d, pitch: Math.max(this.gl.getPitch(), 45), essential: true });
    return this;
  };
  GLMap.prototype.invalidateSize = function () { try { this.gl.resize(); } catch (e) {} return this; };
  GLMap.prototype.on = function (ev, fn) {
    if (ev === 'click') this.gl.on('click', function (e) { fn({ latlng: { lat: e.lngLat.lat, lng: e.lngLat.lng }, originalEvent: e.originalEvent }); });
    else this.gl.on(ev, fn);
    return this;
  };
  GLMap.prototype.removeLayer = function (m) { if (m && m.remove) m.remove(); return this; };
  GLMap.prototype.getContainer = function () { return this.gl.getContainer(); };

  /* live day / night switch */
  new MutationObserver(function () {
    var d = isDark();
    ALL.forEach(function (m) {
      if (m._dark === d || !m._base) { m._dark = d; return; }
      m._dark = d;
      m.gl.setStyle(buildStyle(m._base, d, m._arabic));
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  /* ---------------- Markers ---------------- */
  function divIcon(o) { return o || {}; }
  function GLMarker(ll, opts) {
    var ic = (opts && opts.icon) || {};
    var size = ic.iconSize || [30, 30], anc = ic.iconAnchor || [size[0] / 2, size[1] / 2];
    this.ll = ll; this.ic = ic;
    var el = document.createElement('div');
    el.className = 'ana3d-marker';
    el.style.width = size[0] + 'px'; el.style.height = size[1] + 'px';
    el.innerHTML = ic.html || '';
    this.el = el;
    this.m = new maplibregl.Marker({ element: el, anchor: 'center', offset: [size[0] / 2 - anc[0], size[1] / 2 - anc[1]] }).setLngLat([ll[1], ll[0]]);
  }
  GLMarker.prototype.addTo = function (map) { this.map = map; this.m.addTo(map.gl); return this; };
  GLMarker.prototype.setLatLng = function (ll) { this.ll = ll; this.m.setLngLat([ll[1], ll[0]]); if (this.popup) this.popup.setLngLat([ll[1], ll[0]]); return this; };
  GLMarker.prototype.on = function (ev, fn) {
    if (ev === 'click') this.el.addEventListener('click', function (e) { e.stopPropagation(); fn(e); });
    return this;
  };
  GLMarker.prototype.remove = function () { if (this.popup) this.popup.remove(); this.m.remove(); return this; };
  GLMarker.prototype.bindPopup = function (html, o) {
    var self = this, pa = (this.ic.popupAnchor || [0, -20]);
    this.popup = new maplibregl.Popup({ offset: [0, pa[1] - 4], maxWidth: ((o && o.maxWidth) || 260) + 'px', closeButton: true, className: 'ana3d-popup' })
      .setLngLat([this.ll[1], this.ll[0]]).setHTML(html);
    this.el.addEventListener('click', function (e) { e.stopPropagation(); if (self.popup.isOpen()) self.popup.remove(); else self.popup.addTo(self.map.gl); });
    return this;
  };
  GLMarker.prototype.openPopup = function () { if (this.popup && this.map && !this.popup.isOpen()) this.popup.addTo(this.map.gl); return this; };

  window.Ana3D = {
    map: function (id, o) { return new GLMap(id, o); },
    marker: function (ll, o) { return new GLMarker(ll, o); },
    divIcon: divIcon,
    _build: buildStyle
  };
})();
