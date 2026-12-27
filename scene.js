// 3D: раскрывающийся логотип на первом экране и пять сценок «пути товара». Рисует только то, что видно; без интернета или WebGL остаётся обычный логотип
(() => {
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, S = document.getElementById('stage'), cHero = document.getElementById('stack'), cWay = document.getElementById('walk');
const TXT = {
  ru: { t1: 'Порядок', t2: 'на кухне', pr: '1 599 грн', old: '2 100', btn: 'Заказать', msg: 'Новая заявка', who: 'Олена, Харків', what: 'Стеллаж складной', ok: 'Подтвердил', no: 'Недозвон', nx: 'Отказ', way: 'Накладная', cols: ['Новые', 'В работе', 'Выкуплены'] },
  uk: { t1: 'Порядок', t2: 'на кухні', pr: '1 599 грн', old: '2 100', btn: 'Замовити', msg: 'Нова заявка', who: 'Олена, Харків', what: 'Стелаж складаний', ok: 'Підтвердив', no: 'Недодзвін', nx: 'Відмова', way: 'Накладна', cols: ['Нові', 'У роботі', 'Викуплені'] },
  en: { t1: 'A tidy', t2: 'kitchen', pr: '1,599 UAH', old: '2,100', btn: 'Order', msg: 'New order', who: 'Olena, Kharkiv', what: 'Folding shelf', ok: 'Confirmed', no: 'No answer', nx: 'Declined', way: 'Waybill', cols: ['New', 'In progress', 'Picked up'] },
};
const C = { white: '#ffffff', yel: '#ffc34d', cor: '#ff6a55', green: '#12907a', deep: '#0a4d42', mint: '#a9e6d2', dark: '#1d2b28', box: '#d79a5b', tape: '#f0cf9d' };
const X = () => TXT[window.LOOK?.lang || 'ru'];

function start() {
  const T = THREE, lin = c => new T.Color(c).convertSRGBToLinear(), mats = {}, M = c => mats[c] ??= new T.MeshStandardMaterial({ color: lin(c), roughness: .62, metalness: 0 });
  const redraw = [];
  // холст с рисунком, который перерисовывается при смене языка
  function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const go = () => { const x = c.getContext('2d'); x.clearRect(0, 0, w, h); draw(x, w, h, X()); t.needsUpdate = true; }; go(); redraw.push(go); return t; }
  const rr = (x, a, b, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  const say = (x, s, a, b, size, f, w = 700, max) => { x.fillStyle = f; x.font = `${w} ${size}px Geologica,"Golos Text",Arial,sans-serif`; while (max && x.measureText(s).width > max && size > 10) x.font = `${w} ${--size}px Geologica,"Golos Text",Arial,sans-serif`; x.fillText(s, a, b); };
  const path = (w, d, r) => { const s = new T.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };
  // плита лежит на y = 0; face — рисунок сверху
  function slab(w, d, h, r, color, face) {
    const g = new T.Group(), e = Math.min(.05, h / 3), geo = new T.ExtrudeGeometry(path(w - 2 * e, d - 2 * e, Math.max(.01, r - e)), { depth: h - 2 * e, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 2, curveSegments: 8 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, e, 0); const m = new T.Mesh(geo, M(color)); m.castShadow = m.receiveShadow = true; g.add(m);
    if (face) { const q = new T.ShapeGeometry(path(w - .12, d - .12, r), 8), p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / d + .5); q.rotateX(-Math.PI / 2); const f = new T.Mesh(q, new T.MeshStandardMaterial({ map: face, roughness: .7, transparent: true })); f.position.y = h + .004; f.receiveShadow = true; g.add(f); }
    return g;
  }
  const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
  const box = (w, h, d, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), M(c)); m.castShadow = m.receiveShadow = true; return m; }, rod = (r, h, c, r2 = r, n = 22) => { const m = new T.Mesh(new T.CylinderGeometry(r2, r, h, n).translate(0, h / 2, 0), M(c)); m.castShadow = m.receiveShadow = true; return m; };
  const ball = (r, c) => { const m = new T.Mesh(new T.SphereGeometry(r, 18, 14), M(c)); m.castShadow = true; return m; };

  // ---------- предметы ----------
  function shelf() { // стеллаж 1.5 × .8 × 2.6
    const g = new T.Group(); for (const x of [-.72, .72]) for (const z of [-.36, .36]) { g.add(at(rod(.035, 2.5, C.dark), x, .1, z)); g.add(at(ball(.07, C.dark), x, .07, z)); }
    [.18, .92, 1.66, 2.4].forEach(y => g.add(at(box(1.5, .06, .78, C.dark), 0, y, 0)));
    g.add(at(box(.55, .4, .5, C.tape), -.36, .24, 0), at(box(.58, .46, .55, C.mint), .34, .24, 0), at(box(.68, .42, .5, C.white), .3, .98, 0), at(rod(.2, .3, C.cor), -.38, .98, 0), at(rod(.21, .04, C.cor), -.38, 1.29, 0), at(ball(.035, C.yel), -.38, 1.36, 0));
    [[-.5, C.green], [-.32, C.yel], [-.14, C.cor]].forEach(([x, c]) => g.add(at(rod(.07, .3, c), x, 1.72, 0), at(rod(.03, .14, c), x, 2.02, 0))); g.add(at(box(.5, .34, .45, C.yel), .4, 1.72, 0));
    g.add(at(rod(.13, .22, C.white, .17), .34, 2.46, 0)); for (let i = 0; i < 7; i++) { const l = new T.Mesh(new T.ConeGeometry(.07, .5, 6).translate(0, .25, 0), M('#1f9d62')); l.position.set(.34, 2.64, 0); l.rotation.set(0, i * .9, 0); l.rotateZ(i ? .75 : .1); l.castShadow = true; g.add(l); }
    return g;
  }
  function parcel(w, h, d, label) { const g = new T.Group(); g.add(box(w, h, d, C.box), at(box(w * .16, h + .012, d + .012, C.tape), 0, 0, 0));
    if (label) { const m = new T.Mesh(new T.PlaneGeometry(w * .34, w * .25), new T.MeshStandardMaterial({ map: tex(340, 250, (x, W, H, t) => { rr(x, 0, 0, W, H, 14, '#fff'); say(x, t.way, 24, 54, 34, '#0a4d42', 700, W - 48); say(x, '20 4500 0000 12', 24, 96, 27, '#1d2b28', 500); x.fillStyle = '#1d2b28'; for (let i = 0, a = 24; a < W - 34; i++) { const b = [4, 9, 5, 12, 6, 3][i * 7 % 6]; x.fillRect(a, 126, b, 92); a += b + [5, 8, 4, 10][i * 5 % 4]; } }), roughness: .7 })); m.position.set(w * .29, h * .55, d / 2 + .012); g.add(m); } return g; }
  const coins = (n, r = .24) => { const g = new T.Group(); for (let i = 0; i < n; i++) g.add(at(rod(r, .075, i % 2 ? '#ffb52e' : C.yel), Math.sin(i * 2.1) * .02, i * .082, Math.cos(i * 1.7) * .02)); return g; };
  const landing = (x, W, H, t) => { // экран телефона
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d9f5ea'); g.addColorStop(1, '#a9e6d2'); rr(x, 0, 0, W, H, 34, g); rr(x, 0, 0, W, 54, 0, C.cor); rr(x, W * .2, 22, W * .6, 10, 5, '#ffffffcc');
    say(x, t.t1, 36, 134, 60, '#10201c', 800, W - 72); say(x, t.t2, 36, 198, 60, '#10201c', 800, W - 72);
    x.strokeStyle = '#1d2b28'; x.lineWidth = 9; for (const a of [150, 360]) { x.beginPath(); x.moveTo(a, 250); x.lineTo(a, 590); x.stroke(); } for (const b of [262, 366, 470, 574]) { x.beginPath(); x.moveTo(146, b); x.lineTo(364, b); x.stroke(); }
    rr(x, 172, 306, 70, 54, 8, C.cor); rr(x, 256, 296, 88, 64, 8, '#fff'); rr(x, 172, 404, 96, 60, 8, C.yel); rr(x, 286, 414, 56, 50, 8, C.green); rr(x, 172, 512, 74, 56, 8, '#fff'); rr(x, 262, 506, 82, 62, 8, C.cor);
    say(x, t.old, 36, 672, 32, '#47605a', 500); x.fillStyle = '#47605a'; x.fillRect(32, 660, 86, 4); say(x, t.pr, 36, 744, 66, '#10201c', 800, W - 72); rr(x, 36, 786, W - 72, 100, 24, C.green); x.textAlign = 'center'; say(x, t.btn, W / 2, 850, 42, '#fff', 700); x.textAlign = 'left'; for (let i = 0; i < 3; i++) rr(x, 36, 920 + i * 28, (W - 72) * [1, .86, .6][i], 12, 6, '#0a4d4240'); };
  const chat = (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#12907a'); g.addColorStop(1, '#0a4d42'); rr(x, 0, 0, W, H, 34, g); rr(x, 0, 0, W, 96, 0, '#07382f'); x.fillStyle = C.yel; x.beginPath(); x.arc(64, 50, 26, 0, 7); x.fill(); rr(x, 108, 34, 200, 16, 8, '#ffffffcc'); rr(x, 108, 60, 120, 11, 5, '#ffffff66'); rr(x, 36, 150, 300, 120, 22, '#ffffff26'); rr(x, 176, 300, 300, 90, 22, '#a9e6d255'); rr(x, 36, 760, 340, 110, 22, '#ffffff26'); rr(x, 200, 900, 276, 74, 22, '#a9e6d255'); };
  const card = (x, W, H, t) => { rr(x, 0, 0, W, H, 40, '#fff'); rr(x, 30, 32, 14, 74, 7, C.cor); say(x, t.msg, 66, 72, 46, '#10201c', 800, W - 100); say(x, t.who, 66, 112, 30, '#47605a', 500, W - 100); say(x, t.what, 30, 176, 34, '#10201c', 500, W * .54); say(x, t.pr, W * .62, 176, 38, '#10201c', 800, W * .34); const b = (W - 60 - 32) / 3; [[t.ok, C.green, '#fff'], [t.no, C.yel, '#2a1e02'], [t.nx, '#ffd9d2', '#6d1d0f']].forEach(([s, c, f], i) => { rr(x, 30 + i * (b + 16), 216, b, 74, 20, c); x.textAlign = 'center'; say(x, s, 30 + i * (b + 16) + b / 2, 263, 29, f, 700, b - 18); x.textAlign = 'left'; }); };
  function phone(draw) { const g = new T.Group(), b = slab(1.62, 3.24, .2, .26, C.dark); g.add(b); const q = new T.ShapeGeometry(path(1.48, 3.1, .2), 8), p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 1.48 + .5, p.getY(i) / 3.1 + .5); q.rotateX(-Math.PI / 2); const f = new T.Mesh(q, new T.MeshBasicMaterial({ map: tex(512, 1072, draw), toneMapped: false })); f.position.y = .206; g.add(f); g.rotation.x = Math.PI / 2 - .16; const o = new T.Group(); o.add(g); return o; }

  // ---------- сцена ----------
  function stage(canvas, { fov = 22, size = 1024, span = 7 }) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const s = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, 1, 80); s.add(new T.HemisphereLight(0xffffff, 0x5fa090, .74));
    const sun = new T.DirectionalLight(0xfffaf0, .62); sun.position.set(-4, 11, 5); sun.castShadow = true; sun.shadow.mapSize.set(size, size); sun.shadow.radius = 5; sun.shadow.bias = -.0008; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 30 }); s.add(sun); const fill = new T.DirectionalLight(0xd8fff2, .16); fill.position.set(6, 3, 7); s.add(fill);
    let cap = 1.5; const st = { r, s, cam, on: false, w: 0, h: 0, fit() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; st.w = w; st.h = h; r.setPixelRatio(Math.min(devicePixelRatio || 1, cap)); r.setSize(w, h, false); cam.aspect = w / h; st.place?.(); cam.updateProjectionMatrix(); }, lighter() { if (cap <= .75) return false; cap = cap > 1 ? 1 : .75; st.fit(); return true; } };
    new ResizeObserver(() => { st.fit(); st.once = true; }).observe(canvas); new IntersectionObserver(e => { st.on = e.at(-1).isIntersecting; wake(); }).observe(canvas); return st;
  }
  const ease = t => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pull = (o, x, y, z) => o.position.set(x, y, z);

  // ---------- первый экран: логотип, который раскрывается ----------
  const H = stage(cHero, { span: 6 }), pile = new T.Group(); H.s.add(pile);
  const fPage = tex(768, 768, (x, W, Hh, t) => { rr(x, 0, 0, W, Hh, 60, '#fff'); rr(x, 44, 44, W - 88, 56, 18, '#dff5ec'); rr(x, 66, 62, 120, 20, 10, C.green); rr(x, W - 260, 62, 60, 20, 10, '#9fcfc0'); rr(x, W - 180, 62, 60, 20, 10, '#9fcfc0'); say(x, t.t1, 48, 208, 84, '#10201c', 800, 330); say(x, t.t2, 48, 296, 84, '#10201c', 800, 330); say(x, t.pr, 48, 392, 54, C.green, 800, 320); const g = x.createLinearGradient(410, 130, 724, 520); g.addColorStop(0, '#c9f1e3'); g.addColorStop(1, '#8fdcc2'); rr(x, 410, 130, 314, 400, 34, g); for (let i = 0; i < 3; i++) { rr(x, 48 + i * 230, 572, 212, 148, 26, ['#fff0cf', '#ffe1db', '#dff5ec'][i]); rr(x, 72 + i * 230, 604, 60, 22, 11, [C.yel, C.cor, C.green][i]); rr(x, 72 + i * 230, 646, 150, 14, 7, '#10201c40'); rr(x, 72 + i * 230, 674, 104, 14, 7, '#10201c40'); } });
  const fOrders = tex(768, 768, (x, W, Hh, t) => { rr(x, 0, 0, W, Hh, 60, C.yel); t.cols.forEach((n, i) => { rr(x, 40 + i * 234, 40, 220, W - 80, 30, '#fff1cf'); say(x, n, 62 + i * 234, 92, 34, '#5a3f05', 700, 178); }); });
  const fMoney = tex(768, 768, (x, W, Hh) => { rr(x, 0, 0, W, Hh, 60, C.cor); x.strokeStyle = '#ffffff59'; x.lineWidth = 4; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(50, i * 128); x.lineTo(W - 50, i * 128); x.stroke(); } });
  const L = [[C.white, fPage], [C.yel, fOrders], [C.cor, fMoney]].map(([c, f]) => { const g = new T.Group(); g.add(slab(4, 4, .42, .55, c, f)); const top = new T.Group(); top.position.y = .42; g.add(top); g.top = top; pile.add(g); return g; });
  { const [a, b, c] = L.map(l => l.top); const sh = shelf(); sh.scale.setScalar(.62); a.add(at(sh, .95, 0, -.25, -.12)); const bt = slab(1.5, .46, .16, .16, C.cor, tex(420, 128, (x, W, Hh, t) => { rr(x, 0, 0, W, Hh, 40, C.cor); x.textAlign = 'center'; say(x, t.btn, W / 2, 84, 56, '#fff', 700, W - 60); x.textAlign = 'left'; })); a.add(at(bt, -.98, 0, .55));
    [[-1.22, -.75, C.cor], [-1.22, .15, C.green], [-1.22, 1.05, C.green], [0, -.75, C.cor], [0, .15, C.yel], [0, 1.05, C.green]].forEach(([x, z, k]) => b.add(at(slab(.98, .66, .13, .12, C.white), x, 0, z), at(box(.4, .03, .1, k), x - .2, .13, z - .14), at(box(.7, .02, .06, '#cfdcd7'), x - .06, .13, z + .08)));
    b.add(at(parcel(.8, .56, .62), 1.24, 0, .1, .1), at(parcel(.56, .42, .5), 1.2, .56, .08, -.25), at(parcel(.72, .5, .6), 1.24, 0, 1.12, -.08), at(parcel(.62, .44, .52), 1.2, 0, -.9, .3));
    [[-1.42, .5, C.white], [-.8, .85, C.yel], [-.18, 1.2, C.mint], [.44, 1.6, C.green]].forEach(([z, h, k]) => c.add(at(box(.44, h, .44, k), -1.2, 0, z))); c.add(at(coins(10, .27), .12, 0, 1.28), at(coins(6, .27), .78, 0, 1.3), at(coins(3, .27), 1.4, 0, 1.2), at(coins(4, .27), .46, 0, .66)); }
  const floor = new T.Mesh(new T.PlaneGeometry(7.4, 7.4).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), g = x.createRadialGradient(256, 256, 60, 256, 256, 252); g.addColorStop(0, 'rgba(2,24,19,.5)'); g.addColorStop(1, 'rgba(2,24,19,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); return new T.CanvasTexture(c); })() })); pile.add(floor);
  let open = calm ? 1 : 0, born = 0, yaw = 0, vy = 0, hold = null; const base = Math.PI / 4;
  H.place = () => { const t = Math.tan(11 * Math.PI / 180), need = Math.max(4.75 / t, (H.w < 520 ? 4.1 : 3.75) / t / H.cam.aspect), el = .52; H.cam.position.set(0, Math.sin(el) * need, Math.cos(el) * need); H.cam.lookAt(0, 0, 0); H.cam.setViewOffset(H.w, H.h, H.w * (H.w < 520 ? .115 : .075), 0, H.w, H.h); };
  const tags = [...S.querySelectorAll('.tag')], v = new T.Vector3();
  function hero(now, dt) {
    born ||= now; const want = calm ? 1 : clamp((now - born - 500) / 1500) * clamp(1.3 - Math.max(0, 64 - S.getBoundingClientRect().top) / (H.h * .62)); open += (want - open) * Math.min(1, dt * 5); const k = ease(clamp(open)), gap = .58 + k * 1.74;
    if (!hold) { yaw += vy; vy *= .93; yaw += (Math.round(yaw / (Math.PI / 2)) * Math.PI / 2 * 0 - yaw) * Math.min(1, dt * .8) * (Math.abs(vy) < .002 ? 1 : 0); } pile.rotation.y = base + yaw + (calm ? 0 : Math.sin(now / 2600) * .07 * k);
    L.forEach((l, i) => { l.position.y = (1 - i) * gap - .42 + (calm ? 0 : Math.sin(now / 1100 + i * 1.3) * .045 * k); l.top.scale.setScalar(Math.max(.001, ease(clamp(k * 1.8 - .8)))); l.top.visible = k > .45; }); floor.position.y = -gap - .9;
    H.r.render(H.s, H.cam); S.classList.add('live');
    tags.forEach((e, i) => { let bx = -1e9, by = 0; for (const [a, b] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) { v.set(a * .93, .21, b * .93); L[i].localToWorld(v); v.project(H.cam); const x = (v.x + 1) / 2 * H.w; if (x > bx) { bx = x; by = (1 - v.y) / 2 * H.h; } } e.style.transform = `translate(${Math.min(bx + 24, H.w - e.offsetWidth - 4).toFixed(1)}px,${(by - e.offsetHeight / 2).toFixed(1)}px)`; e.style.opacity = k > .7 ? 1 : 0; e.style.pointerEvents = k > .7 ? '' : 'none'; });
    return !calm || Math.abs(vy) > .001 || hold;
  }
  S.addEventListener('pointerdown', e => { if (e.target.closest('.tag')) return; hold = { x: e.clientX, id: e.pointerId }; vy = 0; S.setPointerCapture(e.pointerId); wake(); });
  S.addEventListener('pointermove', e => { if (!hold) return; const d = (e.clientX - hold.x) * .008; hold.x = e.clientX; yaw += d; vy = d; wake(); }); for (const n of ['pointerup', 'pointercancel']) S.addEventListener(n, () => { hold = null; });

  // ---------- путь товара ----------
  const W = stage(cWay, { span: 4, fov: 24 }), steps = [...document.querySelectorAll('#way li')], act = [];
  { const stand = c => { const g = new T.Group(); g.add(at(slab(3.5, 3.5, .34, .5, c), 0, -.34, 0)); W.s.add(g); g.k = 0; act.push(g); return g; };
    stand(C.white).add(at(shelf(), 0, 0, 0));
    stand(C.yel).add(at(phone(landing), 0, 1.62, 0));
    const m = stand(C.yel); m.add(at(phone(chat), -.1, 1.62, -.3)); const n = slab(2.5, 1.15, .1, .16, C.white, tex(720, 331, (x, w, h, t) => { x.save(); x.scale(1, h / 320); card(x, w, 320, t); x.restore(); })); n.rotation.x = Math.PI / 2 - .16; const no = new T.Group(); no.add(n); m.add(at(no, .22, 1.95, .55)); m.pop = no;
    const p = stand(C.cor); p.add(at(parcel(2.1, 1.35, 1.5, true), -.15, 0, -.2, 0), at(parcel(1, .72, .85), -.45, 1.35, -.3, .35), at(parcel(.72, .5, .6), 1.15, 0, .95, -.3));
    const q = stand(C.white); [[-1.25, 2.6, C.green], [-.62, 1.45, C.cor], [.01, .9, C.yel], [.64, 1.1, C.mint]].forEach(([x, h, c]) => q.add(at(box(.46, h, .46, c), x, 0, -.55))); q.add(at(coins(14, .3), 1.28, 0, .1), at(coins(8, .3), .62, 0, .72), at(coins(4, .3), -.1, 0, .95), at(coins(2, .3), -.85, 0, .85)); }
  let cur = 0; W.place = () => { const t = Math.tan(12 * Math.PI / 180), d = Math.max(2.75 / t, 2.7 / t / W.cam.aspect), el = .36; W.cam.position.set(0, 1.25 + Math.sin(el) * d, Math.cos(el) * d); W.cam.lookAt(0, 1.2, 0); };
  function walk(now, dt) { const mid = innerHeight * (innerWidth <= 820 ? .72 : .5); let best = 1e9; steps.forEach((e, i) => { const b = e.getBoundingClientRect(), d = Math.abs((b.top + b.bottom) / 2 - mid); if (d < best) { best = d; cur = i; } });
    act.forEach((g, i) => { g.k += ((i === cur ? 1 : 0) - g.k) * (calm ? 1 : Math.min(1, dt * 7)); const k = clamp(g.k); g.visible = k > .02; g.scale.setScalar(Math.max(.001, k)); g.position.y = (1 - k) * (i < cur ? 2.2 : -1.4); g.rotation.y = -.42 + (calm ? 0 : Math.sin(now / 1900) * .22) + (1 - k) * 1.4; if (g.pop) g.pop.position.z = .55 + (calm ? 0 : Math.sin(now / 700) * .05); });
    W.r.render(W.s, W.cam); return !calm || act.some(g => g.k > .01 && g.k < .99); }

  // ---------- кадры ----------
  let raf = 0, was = 0, slow = 0, seen = 0; const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  function tick(now) { raf = 0; const gapMs = now - was, dt = Math.min(.05, gapMs / 1000); was = now; let more = false;
    for (const [st, f] of [[H, hero], [W, walk]]) if ((st.on || st.once) && st.w) { st.once = false; more = f(now, dt) || more; }
    if (gapMs < 400 && more) { seen++; slow += gapMs; if (seen === 45) { if (slow / seen > 34) for (const st of [H, W]) if (!st.lighter()) { st.r.shadowMap.autoUpdate = false; } seen = slow = 0; } }
    if (more) wake(); }
  addEventListener('scroll', wake, { passive: true }); document.addEventListener('look', () => { redraw.forEach(f => f()); H.once = W.once = true; wake(); });
  document.fonts?.ready.then(() => Promise.all(['800 40px Geologica', '700 40px Geologica', '500 40px Geologica'].map(f => document.fonts.load(f, 'Яяі')))).then(() => { redraw.forEach(f => f()); H.once = W.once = true; wake(); }).catch(() => {});
  H.fit(); W.fit(); H.once = W.once = true; wake();
}
const go = () => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js'; s.onload = () => { try { start(); } catch (e) { console.error(e); S.classList.remove('live'); } }; document.head.append(s); };
document.readyState === 'complete' ? go() : addEventListener('load', go);
})();
