// Ancient campaigns map.
// To add an event, add a record to data/events.json: id, title (t), Latin title (la), dates (d), blurb,
// names for the two sides (who, foe), opening view (c, z) and a list of steps.
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = () => innerWidth <= 760;
const OCHRE = '#ffc23d', SKY = '#8fdcf5', EXAG = 1.6;
let EV = [], ev = null, n = 0, map, playing = 0, routeRun = 0, dot, popup, have;

/* ---------- tiles: packed in sheets of 512 px squares; where no close-up exists, enlarge the parent tile ---------- */
const sheets = new Map(), OPT = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
function sheet(kind, no) {
  const k = `tiles/${kind}${String(no).padStart(2, '0')}.${kind === 'img' ? 'jpg' : 'webp'}`;
  let s = sheets.get(k); sheets.delete(k);
  if (!s) {
    s = fetch(k).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).then(b => createImageBitmap(b, OPT));
    s.catch(() => sheets.delete(k));
    if (sheets.size > 9) sheets.delete(sheets.keys().next().value);
  }
  sheets.set(k, s); return s;
}
async function tile(kind, z, x, y) {
  let d = 0, X = x, Y = y, at;
  while (!(at = have[kind][`${z - d}-${X}-${Y}`])) { d++; X >>= 1; Y >>= 1; if (d > z) throw Error('no tile'); }
  const b = await sheet(kind, at[0]), ox = at[1] * 512, oy = at[2] * 512;
  if (!d) return createImageBitmap(b, ox, oy, 512, 512, OPT);
  const f = 2 ** d, s = 512 / f, sx = (x - X * f) * s, sy = (y - Y * f) * s;
  if (kind === 'img') return createImageBitmap(b, ox + sx, oy + sy, s, s, { ...OPT, resizeWidth: 512, resizeHeight: 512, resizeQuality: 'high' });
  // heights must be decoded before they are interpolated
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, ox, oy, 512, 512, 0, 0, 512, 512);
  const a = g.getImageData(0, 0, 512, 512).data, o = g.createImageData(512, 512), q = o.data;
  const h = (i, j) => { const k = (Math.min(511, Math.max(0, j)) * 512 + Math.min(511, Math.max(0, i))) * 4; return a[k] * 256 + a[k + 1] + a[k + 2] / 256; };
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
    const u = sx + (i + .5) / f - .5, v = sy + (j + .5) / f - .5, i0 = Math.floor(u), j0 = Math.floor(v), p = u - i0, w = v - j0;
    const e = (h(i0, j0) * (1 - p) + h(i0 + 1, j0) * p) * (1 - w) + (h(i0, j0 + 1) * (1 - p) + h(i0 + 1, j0 + 1) * p) * w, k = (j * 512 + i) * 4;
    q[k] = e >> 8; q[k + 1] = e & 255; q[k + 2] = (e % 1) * 256; q[k + 3] = 255;
  }
  return createImageBitmap(o, OPT);
}

/* ---------- routes ---------- */
function smooth(p) { // gentle curve through the known places
  if (!p || p.length < 3) return p || [];
  const o = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    for (let k = 0; k < 10; k++) {
      const t = k / 10, T = t * t, U = T * t;
      o.push([0, 1].map(j => b[j] + .3 * (c[j] - a[j]) * (U - 2 * T + t) + .3 * (d[j] - b[j]) * (U - T) + (c[j] - b[j]) * (3 * T - 2 * U)));
    }
  }
  return o.push(p.at(-1)), o;
}
const line = c => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c.length > 1 ? c : [[0, 0], [0, 0]] } });
const none = { type: 'FeatureCollection', features: [] };
function drawRoutes(s, animate) {
  const run = ++routeRun, a = smooth(s.path), b = smooth(s.foe);
  map.getSource('past').setData({ type: 'FeatureCollection', features: ev.steps.slice(0, n).filter(x => x.path).map(x => line(smooth(x.path))) });
  const part = (c, u) => c.length ? line(c.slice(0, Math.max(2, Math.ceil(c.length * u)))) : none;
  const put = u => { map.getSource('now').setData(part(a, u)); map.getSource('foe').setData(part(b, u)); };
  if (!animate || calm) return put(1);
  put(0); const t0 = performance.now() + 900; let last = -1;
  const f = t => { if (run !== routeRun) return; const u = Math.min(1, Math.max(0, (t - t0) / 3200)); if (u - last > .02 || u === 1) { put(u); last = u; } if (u < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

/* ---------- map ---------- */
const ZONE = { Belgae: ['BELGAE', '#5ec8f0', 3.7, 50.25], Celtae: ['CELTAE = GALLI', '#ffc23d', 2.2, 46.7], Aquitani: ['AQUITANI', '#ff8fb8', -.1, 43.85], Provincia: ['', '#ff4a3a', 0, 0], Helvetii: ['HELVETII', '#ffffff', 7.75, 46.98] };
const box = {}; // where each river and region lies, for "find it on the map"
function grow(k, c) { const b = box[k] ||= [180, 90, -180, -90]; for (const [x, y] of c) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } }
function build(rivers, rome, places, areas) {
  rivers.forEach(r => r.n && grow('r:' + r.n, r.c)); areas.forEach(a => a.c.forEach(q => grow('a:' + a.n, q[0])));
  const fc = f => ({ type: 'FeatureCollection', features: f });
  const src = d => ({ type: 'geojson', data: d });
  const bold = ['"Source Sans 3"/*semibold*/']; // the comment tells MapLibre which weight to draw
  const halo = { 'text-color': '#fff', 'text-halo-color': '#1b0c08', 'text-halo-width': 1.6 };
  map = new maplibregl.Map({
    container: 'map', center: [18, 40], zoom: narrow() ? 1.4 : 2.6, maxZoom: 9.6, minZoom: 1, maxPitch: 70, attributionControl: false,
    style: {
      version: 8, projection: { type: 'globe' },
      sky: { 'sky-color': '#5e9ccc', 'horizon-color': '#dcebf2', 'fog-color': '#c8dbe4', 'fog-ground-blend': .7, 'horizon-fog-blend': .6, 'sky-horizon-blend': .8, 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, .4, 7, 0] },
      sources: {
        img: { type: 'raster', tiles: ['own://img/{z}/{x}/{y}'], tileSize: 512, maxzoom: 7 },
        dem: { type: 'raster-dem', tiles: ['own://dem/{z}/{x}/{y}'], tileSize: 512, maxzoom: 6, encoding: 'terrarium' },
        hill: { type: 'raster-dem', tiles: ['own://dem/{z}/{x}/{y}'], tileSize: 512, maxzoom: 6, encoding: 'terrarium' },
        rivers: src(fc(rivers.map(r => ({ type: 'Feature', properties: { n: r.n, z: r.z }, geometry: { type: 'LineString', coordinates: r.c } })))),
        rome: src(fc(rome.map(r => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: r.c } })))),
        places: src(fc(places.map(p => ({ type: 'Feature', properties: { n: p.n, m: p.m || '', r: p.r, both: p.m && p.m !== p.n ? `${p.n}\n(${p.m})` : p.n }, geometry: { type: 'Point', coordinates: [p.x, p.y] } })))),
        areas: src(fc(areas.map(a => ({ type: 'Feature', properties: { n: a.n, c: ZONE[a.n][1] }, geometry: { type: 'MultiPolygon', coordinates: a.c } })))),
        zones: src(fc(Object.entries(ZONE).filter(z => z[1][0]).map(([n, z]) => ({ type: 'Feature', properties: { n, t: z[0] }, geometry: { type: 'Point', coordinates: [z[2], z[3]] } })))),
        aim: src(none),
        past: src(none), now: src(none), foe: src(none)
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#0a2136' } },
        { id: 'img', type: 'raster', source: 'img', paint: { 'raster-fade-duration': 200 } },
        { id: 'hill', type: 'hillshade', source: 'hill', paint: { 'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 4, .14, 7, .32, 9, .42], 'hillshade-shadow-color': '#17120c', 'hillshade-highlight-color': '#fff6df', 'hillshade-accent-color': '#2a2115' } },
        { id: 'romeF', type: 'fill', source: 'rome', layout: { visibility: 'none' }, paint: { 'fill-color': '#d2362f', 'fill-opacity': .32 } },
        { id: 'romeL', type: 'line', source: 'rome', layout: { visibility: 'none' }, paint: { 'line-color': '#ff9d92', 'line-width': 1.5 } },
        { id: 'areaF', type: 'fill', source: 'areas', filter: ['in', ['get', 'n'], ['literal', []]], paint: { 'fill-color': ['get', 'c'], 'fill-opacity': ['match', ['get', 'n'], 'Helvetii', .3, .42] } },
        { id: 'areaL', type: 'line', source: 'areas', filter: ['in', ['get', 'n'], ['literal', []]], paint: { 'line-color': ['get', 'c'], 'line-width': 2 } },
        { id: 'riv', type: 'line', source: 'rivers', filter: ['<=', ['get', 'z'], ['+', ['zoom'], .6]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#7cc3e6', 'line-opacity': .9, 'line-width': ['interpolate', ['linear'], ['zoom'], 4, ['case', ['!=', ['get', 'n'], ''], 1, .4], 9, ['case', ['!=', ['get', 'n'], ''], 3.2, 1.1]] } },
        { id: 'rivC', type: 'line', source: 'rivers', filter: ['in', ['get', 'n'], ['literal', []]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#06283d', 'line-width': 9 } },
        { id: 'rivH', type: 'line', source: 'rivers', filter: ['in', ['get', 'n'], ['literal', []]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#7fe3ff', 'line-width': 5 } },
        { id: 'aim', type: 'fill', source: 'aim', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': '#fff', 'fill-outline-color': '#4d1110' } },
        { id: 'past', type: 'line', source: 'past', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': OCHRE, 'line-opacity': .5, 'line-width': 2 } },
        { id: 'foeC', type: 'line', source: 'foe', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0b2b3a', 'line-width': 8 } },
        { id: 'foe', type: 'line', source: 'foe', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': SKY, 'line-width': 4.5 } },
        { id: 'nowC', type: 'line', source: 'now', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#3a0d0c', 'line-width': 9 } },
        { id: 'now', type: 'line', source: 'now', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': OCHRE, 'line-width': 5 } },
        { id: 'rivT', type: 'symbol', source: 'rivers', minzoom: 5, filter: ['!=', ['get', 'n'], ''], layout: { 'symbol-placement': 'line', 'symbol-spacing': 380, 'text-field': ['get', 'n'], 'text-font': bold, 'text-size': 15, 'text-letter-spacing': .08, 'text-max-angle': 35 }, paint: { 'text-color': '#c4ecff', 'text-halo-color': '#0a2a3c', 'text-halo-width': 1.6 } },
        { id: 'aimT', type: 'symbol', source: 'aim', filter: ['==', ['geometry-type'], 'Point'], layout: { 'text-field': ['get', 't'], 'text-font': bold, 'text-size': 17, 'text-anchor': 'bottom', 'text-offset': [0, -.4], 'text-allow-overlap': true }, paint: halo },
        { id: 'geo', type: 'symbol', source: 'places', minzoom: 4.4, filter: ['==', ['get', 'r'], -1], layout: { 'text-field': ['get', 'n'], 'text-font': bold, 'text-size': 14, 'text-letter-spacing': .12, 'text-max-width': 8 }, paint: { ...halo, 'text-color': '#e9f7e4' } },
        { id: 'zoneT', type: 'symbol', source: 'zones', filter: ['in', ['get', 'n'], ['literal', []]], layout: { 'text-field': ['get', 't'], 'text-font': bold, 'text-size': 20, 'text-letter-spacing': .15, 'text-allow-overlap': true }, paint: halo },
        { id: 'dots', type: 'circle', source: 'places', filter: ['all', ['>', ['get', 'r'], 0], ['<=', ['get', 'r'], ['-', ['zoom'], 2.6]]], paint: { 'circle-radius': 4, 'circle-color': '#fff', 'circle-stroke-color': '#4d1110', 'circle-stroke-width': 2 } },
        { id: 'folk', type: 'symbol', source: 'places', minzoom: 5.2, filter: ['==', ['get', 'r'], 0], layout: { 'text-field': ['upcase', ['get', 'n']], 'text-font': bold, 'text-size': 13, 'text-letter-spacing': .18 }, paint: { 'text-color': '#ffe3b0', 'text-halo-color': '#1b0c08', 'text-halo-width': 1.6 } },
        { id: 'names', type: 'symbol', source: 'places', filter: ['all', ['>', ['get', 'r'], 0], ['<=', ['get', 'r'], ['-', ['zoom'], 2.6]]], layout: { 'text-field': ['get', 'n'], 'text-font': bold, 'text-size': 16, 'symbol-sort-key': ['get', 'r'], 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': .6, 'text-justify': 'auto' }, paint: halo }
      ]
    }
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');
  dot = new maplibregl.Marker({ element: Object.assign(document.createElement('div'), { className: 'pin' }) });
  map.on('click', e => {
    const f = map.queryRenderedFeatures([[e.point.x - 8, e.point.y - 8], [e.point.x + 8, e.point.y + 8]], { layers: ['dots', 'names'] })[0];
    const { lng, lat } = e.lngLat, h = map.queryTerrainElevation(e.lngLat);
    const ll = `${Math.abs(lat).toFixed(2)}° ${lat < 0 ? 'S' : 'N'}, ${Math.abs(lng).toFixed(2)}° ${lng < 0 ? 'W' : 'E'}`;
    const m = h == null ? null : Math.max(0, Math.round(h / EXAG / 10) * 10);
    popup?.remove();
    popup = new maplibregl.Popup({ closeButton: false }).setLngLat(e.lngLat).setHTML(
      (f ? `<b>${esc(f.properties.n)}</b>${f.properties.m ? 'Today: ' + esc(f.properties.m) + '<br>' : ''}` : '') + (m == null ? '' : m ? `Height: about ${m.toLocaleString()} m<br>` : 'Sea level or water<br>') + ll).addTo(map);
  });
  map.on('dragstart', stop);
}

/* ---------- highlights: regions, rivers and directions named in the Latin ---------- */
function mark(hi = {}) {
  const f = l => ['in', ['get', 'n'], ['literal', l || []]];
  for (const l of ['areaF', 'areaL', 'zoneT']) map.setFilter(l, f(hi.a));
  for (const l of ['rivC', 'rivH']) map.setFilter(l, f(hi.r));
}
function aim(a) {
  if (!a) return map.getSource('aim').setData(none);
  const k = Math.cos(a[0][1] * Math.PI / 180), x = (a[1][0] - a[0][0]) * k, y = a[1][1] - a[0][1], L = Math.hypot(x, y), u = x / L, v = y / L;
  const p = (d, w) => [a[0][0] + (u * d - v * w) / k, a[0][1] + v * d + u * w], h = L * .32, w = L * .07;
  map.getSource('aim').setData({ type: 'FeatureCollection', features: [
    { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[p(0, w), p(L - h, w), p(L - h, w * 2.6), p(L, 0), p(L - h, -w * 2.6), p(L - h, -w), p(0, -w), p(0, w)]] } },
    { type: 'Feature', properties: { t: a[2] }, geometry: { type: 'Point', coordinates: a[1] } }] });
}
// In a quotation, {Garumna|r:Garumna} is a river, {Belgae|a:Belgae} a region, {Iura|p:6.6,46.9,8} a point with a zoom level.
const plain = la => la.replace(/\{([^|]*)\|[^}]*\}/g, '$1');
const latin = la => esc(la).replace(/\{([^|]*)\|([^}]*)\}/g, (m, a, b) => `<button class="w" data-to="${b}">${a}</button>`);
function find(to, b) {
  stop(); const s = ev.steps[n], on = b.getAttribute('aria-pressed') === 'true';
  document.querySelectorAll('.w').forEach(x => x.setAttribute('aria-pressed', x === b && !on));
  if (on) { mark(s.hi); return view(s, true); }
  const [k, v] = [to[0], to.slice(2)], flat = { pitch: 0, bearing: 0, duration: calm ? 0 : 1800 };
  mark(k === 'r' ? { r: [v] } : k === 'a' ? { a: [v] } : s.hi);
  if (k === 'p') { const [x, y, z] = v.split(',').map(Number); dot.setLngLat([x, y]).addTo(map); map.flyTo({ center: [x, y], zoom: z - (narrow() ? .7 : 0), ...flat }); }
  else { const q = box[to]; s.mark ? dot.setLngLat(s.mark).addTo(map) : dot.remove(); map.fitBounds([[q[0], q[1]], [q[2], q[3]]], { padding: narrow() ? 30 : 80, maxZoom: 8, ...flat }); }
}
function view(s, fly) {
  const v = { center: s.at, zoom: s.z - (narrow() ? .9 : 0), pitch: $('tilt').getAttribute('aria-pressed') === 'true' ? s.p : 0, bearing: s.b };
  s.mark ? dot.setLngLat(s.mark).addTo(map) : dot.remove();
  fly && !calm ? map.flyTo({ ...v, duration: 4200, curve: 1.3, essential: true }) : map.jumpTo(v);
}
const photo = p => p ? `<figure class="photo"><img src="photos/${esc(p.f)}.jpg" width="${+p.w}" height="${+p.h}" alt="${esc(p.cap)}" loading="lazy"><figcaption>${esc(p.cap)}<small>Photo: <a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.by)}</a>, ${p.lu ? `<a href="${esc(p.lu)}" target="_blank" rel="noopener">${esc(p.lic)}</a>` : esc(p.lic)}, Wikimedia Commons</small></figcaption></figure>` : '';
const figure = f => f ? `<figure><h4>${esc(FIG[f].t)}</h4>${FIG[f].svg}<figcaption class="src">${esc(FIG[f].cap)}</figcaption></figure>` : '';
function whole(s) { // the full chapter, with this stop's sentence marked
  if (!s.full) return '';
  let t = esc(s.full.la);
  for (const p of plain(s.q.la).split('…')) { const q = esc(p.trim().replace(/[.,;:]$/, '')).slice(1); if (q.length > 12) t = t.replace(q, '<mark>$&</mark>'); }
  return `<details><summary>Read all of ${esc(s.full.ref)}</summary><p lang="la">${t}</p></details>`;
}

/* ---------- panel ---------- */
const fmt = v => v.toLocaleString('en-US');
function chart(c) {
  const mx = Math.max(...c.rows.map(r => r[1]));
  return `<h4>${esc(c.t)}</h4><div id="bars">` + c.rows.map((r, i) => `<button class="bar${r[2] ? ' x' : ''}" aria-pressed="false" data-i="${i}"><span>${esc(r[0])}</span><b>${fmt(r[1])}</b><span><s style="width:${r[1] / mx * 100}%"></s></span></button>`).join('') +
    `</div><p class="src" id="cmp">Tap a bar to compare the others with it.</p><p class="src">${esc(c.src)}</p>`;
}
function bindChart(c) {
  let sel = -1; const bars = [...$('bars').children];
  bars.forEach((b, i) => b.onclick = () => {
    sel = sel === i ? -1 : i;
    bars.forEach((x, j) => {
      const v = c.rows[j][1], k = sel < 0 ? 0 : v / c.rows[sel][1];
      x.setAttribute('aria-pressed', j === sel);
      x.querySelector('b').textContent = sel < 0 || j === sel ? fmt(v) : `${k >= 10 ? fmt(Math.round(k)) : k >= .095 ? k.toFixed(1) : k.toFixed(3)} ×`;
    });
    $('cmp').textContent = sel < 0 ? 'Tap a bar to compare the others with it.' : `Each number is now a multiple of ${c.rows[sel][0]} (${fmt(c.rows[sel][1])}). Tap again to clear.`;
  });
}
function profile(p) {
  const W = 362, H = 150, B = 24, pts = p.pts, D = pts.at(-1)[0], M = Math.max(...pts.map(q => q[1]));
  const step = [100, 200, 500, 1000, 2000].find(s => M / s <= 3.2), top = Math.max(M * 1.08, step), x = d => 40 + d / D * (W - 44), y = h => H - B - h / top * (H - B - 12);
  let g = ''; for (let h = 0; h <= top; h += step) g += `<line x1="40" x2="${W}" y1="${y(h)}" y2="${y(h)}" stroke="#a3524c"/><text x="34" y="${y(h) + 4}" text-anchor="end">${fmt(h)}</text>`;
  return `<h4>${esc(p.t)}</h4><svg id="prof" viewBox="0 0 ${W} ${H}" role="img" aria-label="Height in metres along the route">${g}
    <path d="M${x(0)} ${y(0)}${pts.map(q => `L${x(q[0]).toFixed(1)} ${y(q[1]).toFixed(1)}`).join('')}L${x(D)} ${y(0)}Z" fill="#f0b8a4"/>
    <text x="40" y="${H - 6}">0 km</text><text x="${W}" y="${H - 6}" text-anchor="end">${fmt(Math.round(D))} km</text>
    <line id="cur" y1="6" y2="${H - B}" stroke="${OCHRE}" stroke-width="3"/></svg>
    <input type="range" id="walk" min="0" max="${pts.length - 1}" value="0" aria-label="Walk along the route"><p id="read"></p><p class="src">Height in metres. Slide along the route to follow it on the map. The line runs straight between known points, so it can climb ridges that the army went round.</p>`;
}
function bindProfile(p) {
  const pts = p.pts, D = pts.at(-1)[0], w = $('walk'), s = $('prof');
  const set = (i, show) => {
    const q = pts[i], X = 40 + q[0] / D * 318; w.value = i;
    $('cur').setAttribute('x1', X); $('cur').setAttribute('x2', X);
    $('read').textContent = `${fmt(Math.round(q[0]))} km along: ${fmt(q[1])} m above the sea`;
    if (show) dot.setLngLat([q[2], q[3]]).addTo(map);
  };
  w.oninput = () => { stop(); set(+w.value, 1); };
  const at = e => { const b = s.getBoundingClientRect(); set(Math.max(0, Math.min(pts.length - 1, Math.round(((e.clientX - b.left) / b.width * 362 - 40) / 318 * (pts.length - 1)))), 1); };
  s.onpointermove = at; s.onpointerdown = at; set(0);
}
function show(i, fly = true) {
  n = i; const s = ev.steps[i], q = s.q;
  $('body').innerHTML = `<p class="date">${esc(s.d)}</p><h3>${esc(s.t)}</h3><p>${esc(s.text)}</p>` +
    photo(s.img) +
    (q ? `<blockquote><p lang="la">${latin(q.la)}</p><button id="tr" aria-expanded="false">Show translation</button><p class="en" id="en" hidden>${esc(q.en)}</p><cite>${esc(q.ref)}</cite>${whole(s)}</blockquote>` : '') +
    figure(s.plan) + figure(s.fig) +
    (s.chart ? chart(s.chart) : '') + (s.profile ? profile(s.profile) : '') +
    (s.ph ? `<h4>More photographs</h4><ul class="ph">${s.ph.map(x => `<li><a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ul><p class="src">Opens Wikimedia Commons, a free photo library.</p>` : '') +
    `<dl>${(s.km ? [['Route on this map', `About ${fmt(Math.round(s.km / 10) * 10)} km since the last stop`]] : []).concat(s.facts || []).map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>` +
    (s.note ? `<p class="src">${esc(s.note)}</p>` : '');
  $('body').scrollTop = 0;
  if (q) $('tr').onclick = e => { const o = $('en').hidden; $('en').hidden = !o; e.target.textContent = o ? 'Hide translation' : 'Show translation'; e.target.setAttribute('aria-expanded', o); };
  document.querySelectorAll('.w').forEach(b => { b.setAttribute('aria-pressed', false); b.onclick = () => find(b.dataset.to, b); });
  if (s.chart) bindChart(s.chart);
  if (s.profile) bindProfile(s.profile);
  [...$('dots').children].forEach((b, j) => { b.className = j < i ? 'done' : ''; j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  $('prev').disabled = !i; $('next').textContent = i === ev.steps.length - 1 ? 'Finish' : 'Next';
  popup?.remove(); mark(s.hi); aim(s.aim);
  map.setLayoutProperty('folk', 'visibility', ev.id === 'gallic' || ev.id === 'bg1' && i > 7 ? 'visible' : 'none');
  const c2 = s.key ? '#ff9ec4' : SKY; map.setPaintProperty('foe', 'line-color', c2); $('key').style.setProperty('--two', c2); // keep a second road apart from the blue rivers
  const names = s.key || [ev.who, ev.foe], legs = [s.path, s.foe];
  $('key').innerHTML = names.map((t, k) => legs[k] ? `<span class="k${k}">${esc(t)}</span>` : '').join(''); $('key').hidden = !legs.some(Boolean);
  drawRoutes(s, fly); view(s, fly);
  const h = `#${ev.id}-${i + 1}`; if (location.hash !== h) history.replaceState(null, '', h);
}
function open(id, i = 0) {
  stop(); ev = EV.find(e => e.id === id); $('pick').hidden = true; $('tour').hidden = false;
  $('ev').textContent = ev.t; map.setLayoutProperty('geo', 'visibility', /^(bg1|gallic|punic2)$/.test(id) ? 'visible' : 'none'); map.setFilter('geo', ['all', ['==', ['get', 'r'], -1], ['!=', ['get', 'n'], id === 'punic2' ? 'PROVINCIA' : '']]);
  $('dots').innerHTML = ev.steps.map((s, j) => `<button aria-label="${j + 1}. ${esc(s.t)}" title="${esc(s.t)}"></button>`).join('');
  [...$('dots').children].forEach((b, j) => b.onclick = () => { stop(); show(j); });
  show(Math.min(i, ev.steps.length - 1));
}
function home() {
  stop(); ev = null; routeRun++; $('pick').hidden = false; $('tour').hidden = true; $('key').hidden = true; dot.remove(); popup?.remove();
  for (const s of ['past', 'now', 'foe']) map.getSource(s).setData(none);
  mark(); aim(); for (const l of ['folk', 'geo']) map.setLayoutProperty(l, 'visibility', 'none');
  map.flyTo({ center: [18, 40], zoom: narrow() ? 1.4 : 2.6, pitch: 0, bearing: 0, duration: calm ? 0 : 2500 });
  history.replaceState(null, '', '#start');
}
function stop() { clearTimeout(playing); playing = 0; $('play').textContent = 'Play'; }
function go(d) { const i = n + d; if (i >= ev.steps.length) home(); else if (i >= 0) show(i); }
function play() {
  if (playing) return stop();
  $('play').textContent = 'Pause';
  const tick = () => { playing = setTimeout(() => { if (n + 1 >= ev.steps.length) return stop(); show(n + 1); tick(); }, 9000 + ev.steps[n].text.length * 45); };
  tick();
}
function route() { const m = location.hash.match(/^#([a-z0-9]+)-(\d+)$/); if (m && EV.some(e => e.id === m[1])) open(m[1], Math.max(0, m[2] - 1)); else if (ev) home(); }

/* ---------- start ---------- */
(async () => {
  try {
    const get = f => fetch(`data/${f}.json?v=photos-1`).then(r => { if (!r.ok) throw Error(f); return r.json(); });
    const [t, e, rivers, rome, places, areas] = await Promise.all(['tiles', 'events', 'rivers', 'rome60', 'places', 'areas'].map(get).concat(document.fonts.load('600 24px "Source Sans 3"').catch(() => 0)));
    have = t; EV = e;
    $('events').innerHTML = EV.map(v => `<button data-id="${esc(v.id)}"><b>${esc(v.t)}</b><i>${esc(v.d)}, ${v.steps.length} stops</i>${esc(v.blurb)}</button>`).join('');
    maplibregl.addProtocol('own', async q => { const [, k, z, x, y] = q.url.match(/own:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)/); return { data: await tile(k, +z, +x, +y) }; });
    build(rivers, rome, places, areas);
    window.app = { map }; // handy in the browser console
    await new Promise(ok => map.once('style.load', ok));
    map.setTerrain({ source: 'dem', exaggeration: EXAG });
    for (const l of ['folk', 'geo']) map.setLayoutProperty(l, 'visibility', 'none');
    $('load').remove();
    $('events').onclick = x => { const b = x.target.closest('button'); if (b) open(b.dataset.id); };
    $('back').onclick = home; $('prev').onclick = () => { stop(); go(-1); }; $('next').onclick = () => { stop(); go(1); }; $('play').onclick = play;
    const flip = (id, f) => $(id).onclick = () => { const on = $(id).getAttribute('aria-pressed') !== 'true'; $(id).setAttribute('aria-pressed', on); f(on); };
    flip('tilt', on => map.easeTo({ pitch: on ? 55 : 0, duration: 900 }));
    flip('modern', on => map.setLayoutProperty('names', 'text-field', ['get', on ? 'both' : 'n']));
    flip('rome', on => ['romeF', 'romeL'].forEach(l => map.setLayoutProperty(l, 'visibility', on ? 'visible' : 'none')));
    addEventListener('keydown', k => { if (!ev || k.target.matches('input,.maplibregl-canvas')) return; if (k.key === 'ArrowRight') { stop(); go(1); } if (k.key === 'ArrowLeft') { stop(); go(-1); } });
    addEventListener('hashchange', route); route();
  } catch (err) {
    console.error(err);
    const p = $('load') || $('map').appendChild(document.createElement('p')); p.id = 'load';
    p.textContent = 'The map could not start. Reload the page, or try a browser with WebGL turned on.';
  }
})();
}
