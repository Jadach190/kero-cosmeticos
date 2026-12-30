(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;

/* ── dados da loja: edite aqui ─────────────────────────── */
const ABRE = 7.5, FECHA = 18, FUSO = 'America/Bahia';
const PRODUTOS = [
  { id: 'cachos', nome: 'Creme Cachos Luxuosos', texto: 'Da K‑Bell, 500 g. Creme para pentear com óleo de coco, colágeno vegetal e babosa.', img: 'cachos', cena: 'cabelo', opcao: 'cachos' },
  { id: 'esmalte', nome: 'Esmalte Me Encontra no Mar', texto: 'Turquesa cremoso da coleção Desfrute, da Impala, com fragrância tropical.', img: 'unha-pintada', foto: 1, cena: 'unhas' },
  { id: 'matizadora', nome: 'Máscara matizadora vermelha', texto: 'Da Salon Line, linha #todecacho, 300 g. Hidrata e dá efeito vermelho.', img: 'matizadora', cena: 'cabelo', opcao: 'vermelho' },
  { id: 'presilhas', nome: 'Presilhas de flor', texto: 'Transparentes, com miolo roxo, rosa ou amarelo.', img: 'presilhas', foto: 1, cena: 'presilhas' },
  { id: 'splash', nome: 'Body splash Xêrosa', texto: 'Da Salon Line, 175 ml. Paradoxo, Pérola Chic e Quartzo estão na foto.', img: 'splash', foto: 1, cena: 'perfume' },
  { id: 'cilios', nome: 'Cílios em tufinho', texto: 'Tamanhos de 9 a 14 mm, com cola própria para cílios.', img: 'cilios', foto: 1, cena: 'cilios' },
  { id: 'tutano', nome: 'Linha Tutano', texto: 'Da Bio Extratus, para cabelo ressecado e sem brilho.', img: 'tutano', foto: 1, cena: 'cabelo', opcao: 'seco' },
];
const CABELO = {
  cachos: { p: 'cachos', nome: 'Creme Cachos Luxuosos, da K‑Bell', texto: 'Creme para pentear com óleo de coco, colágeno vegetal e babosa. Não precisa enxaguar.',
    antes: { cacho: .32, volta: 5, frizz: 1, cor: [62, 36, 26], brilho: .06 }, depois: { cacho: 1, volta: 7.5, frizz: .06, cor: [48, 24, 16], brilho: .5 } },
  vermelho: { p: 'matizadora', nome: 'Máscara matizadora vermelha, da Salon Line', texto: 'Hidrata os fios e dá efeito vermelho. É a do vídeo “pode ou não pode?”.',
    antes: { cacho: .42, volta: 3, frizz: .35, cor: [158, 104, 88], brilho: .05 }, depois: { cacho: .5, volta: 3, frizz: .05, cor: [198, 10, 28], brilho: .55 } },
  seco: { p: 'tutano', nome: 'Linha Tutano, da Bio Extratus', texto: 'A dica da Kero para devolver vida, força e maciez aos fios.',
    antes: { cacho: .12, volta: 2, frizz: .85, cor: [122, 92, 70], brilho: 0 }, depois: { cacho: .1, volta: 1.2, frizz: 0, cor: [66, 34, 20], brilho: .85 } },
};
const prod = id => PRODUTOS.find(p => p.id === id);

/* ── ponteiro e visibilidade ───────────────────────────── */
const P = { x: -999, y: -999, vx: 0, vy: 0 };
addEventListener('pointermove', e => { P.vx = e.clientX - P.x; P.vy = e.clientY - P.y; P.x = e.clientX; P.y = e.clientY; }, { passive: true });
const visivel = new Map(), olho = new IntersectionObserver(es => es.forEach(e => visivel.set(e.target, e.isIntersecting)));
$$('main > section').forEach(s => olho.observe(s));
const passos = []; let ant = 0;
const roda = t => { const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; for (const f of passos) f(t / 1000, dt); P.vx *= .8; P.vy *= .8; requestAnimationFrame(roda); };
const ajusta = (c) => { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); c._novo = true; } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return [g, w, h]; };

const radio = (grupo, aoTrocar) => { const bs = $$('[role=radio]', grupo);
  const vai = (b, foco) => { bs.forEach(x => { const s = x === b; x.setAttribute('aria-checked', s); x.tabIndex = s ? 0 : -1; }); if (foco) b.focus(); aoTrocar(b); };
  bs.forEach((b, i) => { b.onclick = () => vai(b); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); vai(bs[(i + d + bs.length) % bs.length], true); } }; }); };

/* ── letreiro ──────────────────────────────────────────── */
const letr = $('#inicio'), placa = $('#placa'), corda = $('#corda');
const acende = on => { letr.classList.toggle('apagado', !on); corda.setAttribute('aria-pressed', on); $('#corda-nome').textContent = on ? 'Puxe para apagar' : 'Puxe para acender';
  letr.classList.remove('acendendo'); if (on) { void letr.offsetWidth; letr.classList.add('acendendo'); } };
const puxou = () => { acende(letr.classList.contains('apagado')); corda.classList.remove('balanca'); void corda.offsetWidth; corda.classList.add('balanca'); };
acende(true);
letr.addEventListener('pointermove', e => { const r = placa.getBoundingClientRect(); letr.style.setProperty('--px', e.clientX - r.left + 'px'); letr.style.setProperty('--py', e.clientY - r.top + 'px'); });
{ let y0 = null, d = 0, arr = false;
  corda.onpointerdown = e => { y0 = e.clientY; d = 0; arr = false; corda.setPointerCapture(e.pointerId); corda.classList.add('puxando'); };
  corda.onpointermove = e => { if (y0 === null) return; d = lim(e.clientY - y0, 0, 130); if (d > 6) arr = true; corda.style.setProperty('--puxa', d + 'px'); };
  corda.onpointerup = corda.onpointercancel = e => { if (y0 === null) return; y0 = null; corda.classList.remove('puxando'); corda.style.setProperty('--puxa', '0px'); if (arr && d > 34 && e.type === 'pointerup') puxou(); };
  corda.onclick = () => { if (arr) { arr = false; return; } corda.style.setProperty('--puxa', '46px'); setTimeout(() => corda.style.setProperty('--puxa', '0px'), 140); puxou(); }; }

/* ── borboleta: sai do letreiro e pousa no que dá para mexer ─ */
{ const el = $('#borboleta'), B = { x: 0, y: 0, vx: 0, vy: 0, s: 1, susto: 0, sx: 0, sy: 0, fora: false };
  const pousos = [['cabelo', '#lavar', '#ec0379'], ['unhas', '#pintar', '#ec0379'], ['presilhas', '#soltar', '#000'], ['perfume', '#borrifar', '#c4005f'], ['cilios', '#piscar', '#ec0379'], ['vitrine', '#h-vitrine', '#ec0379'], ['loja', '#agora', '#12dbf1']];
  const alvo = () => { const c = innerHeight * .55; let a = null, m = 1e9; for (const [id, q, cor] of pousos) { const s = document.getElementById(id).getBoundingClientRect(); if (s.top < c && s.bottom > c * .4) { const e = $(q); if (e) { const r = e.getBoundingClientRect(), v = Math.abs(s.top + s.height / 2 - c); if (v < m) { m = v; a = r; if (id === 'vitrine') a = { right: r.left + r.width / 2 + Math.min(r.width / 2, 300), top: r.top + 20 }; el.style.color = cor; } } } } return a; };
  passos.push((t, dt) => {
    const r = placa.getBoundingClientRect(), esc = r.width / 795, casa = { x: r.left + 592 * esc, y: r.top + 8 * esc, s: 196 * esc / 70 };
    const longe = letr.getBoundingClientRect().bottom < innerHeight * .62, a = longe && alvo();
    if (!B.fora) { if (a) { B.fora = true; B.x = casa.x; B.y = lim(casa.y, -80, innerHeight); B.s = casa.s; letr.classList.add('voou'); el.style.opacity = 1; } else return; }
    if (!longe && !a && Math.hypot(B.x - casa.x, B.y - casa.y) < 14) { B.fora = false; letr.classList.remove('voou'); el.style.opacity = 0; el.style.color = ''; return; }
    let tx = casa.x, ty = casa.y, ts = casa.s;
    if (!longe) el.style.color = '#12dbf1'; if (longe) { ts = 1; if (a) { const cabe = a.right + 82 < innerWidth; tx = cabe ? a.right + 6 : a.right - 60; ty = a.top - (cabe ? 26 : 68); } else { tx = B.x; ty = B.y; } }
    if (longe && Math.hypot(P.x - B.x - 35, P.y - B.y - 35) < 60 && B.susto <= 0) { B.susto = 1.1; const g = Math.random() * 6.28; B.sx = Math.cos(g) * 130; B.sy = -90 - Math.random() * 90; }
    B.susto -= dt; if (B.susto > 0) { tx += B.sx; ty += B.sy; }
    tx = lim(tx, 4, innerWidth - 76); if (longe) ty = lim(ty, 0, innerHeight - 90);
    const dx = tx - B.x, dy = ty - B.y, dist = Math.hypot(dx, dy);
    if (calmo) { B.x = tx; B.y = ty; } else { const k = 26, f = 7; B.vx += (dx * k - B.vx * f) * dt; B.vy += (dy * k - B.vy * f) * dt; B.x += B.vx * dt; B.y += B.vy * dt; }
    B.s = mix(B.s, ts, 1 - Math.exp(-5 * dt));
    const voa = dist > 26, on = voa && !calmo ? Math.sin(t * 13) * Math.min(12, dist / 12) : 0; el.classList.toggle('voando', voa);
    el.style.transformOrigin = '0 0'; el.style.transform = `translate(${B.x}px,${B.y + on}px) scale(${B.s}) rotate(${voa ? lim(B.vx / 26, -28, 28) : 0}deg)`;
  }); }

/* ── motor de fios (cabelo e presilhas) ────────────────── */
const criaFios = (c, sec, M, F, larg, alt) => { const N = 96, o = { antes: null, depois: null, toque: null };
  const ms = o.mechas = Array.from({ length: M }, (_, i) => ({ t: 0, s: 0, v: 0, alvo: 0, fase: i * 1.9, giro: .84 + Math.random() * .32, l: 1 - Math.random() * (1 - alt) * .12, fios: Array.from({ length: F }, () => ({ dx: Math.random() - .5, a: .75 + Math.random() * .5, k: Math.random() * 9, l: .9 + Math.random() * .1, f: Math.random() * 40, c: Math.random() })) }));
  const est = m => { const q = m.t * m.t * (3 - 2 * m.t), A = o.antes, D = o.depois; return { cacho: mix(A.cacho, D.cacho, q), volta: mix(A.volta, D.volta, q), fr: mix(A.frizz, D.frizz, q), br: mix(A.brilho, D.brilho, q), cor: A.cor.map((v, j) => mix(v, D.cor[j], q)) }; };
  const ponto = (m, i, e, f, u, th0) => { const L = o.L, env = lim((u - .05) / .28, 0, 1), th = u * e.volta * m.giro * 6.283 + m.fase + th0, raio = L * .4 * e.cacho * env * f.a, vento = calmo ? 0 : Math.sin(o.t * .9 + u * 2.4 + i * .5) * 7 * u * u, ruido = e.fr * env * L * .17 * (Math.sin(u * 31 + f.f) + Math.sin(u * 53 + f.f * 2.3) * .6);
    return [(i + .35) * L + f.dx * L * mix(larg, .42, Math.min(1, e.cacho * env * 1.1)) + Math.sin(th) * raio + ruido + vento + m.s * u * u, -12 + u * o.h * alt * m.l * f.l + Math.cos(th) * raio * .26]; };
  const eixo = { dx: 0, a: 1, f: 0, l: 1 }; o.centro = (i, u) => ponto(ms[i], i, est(ms[i]), eixo, u, 0);
  o.desenha = (t, dt, puxa) => { const [g, w, h] = ajusta(c), r = c.getBoundingClientRect(); o.g = g; o.w = w; o.h = h; o.t = t; const L = o.L = w / (M - .3), dentro = P.x > r.left && P.x < r.right && P.y > r.top && P.y < r.bottom && Math.abs(P.vx) + Math.abs(P.vy) > .4;
    g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
    ms.forEach((m, i) => { if (dentro && Math.abs(P.x - r.left - (i + .35) * L) < L * .9) { if (o.toque) o.toque(m); m.v += lim(P.vx, -40, 40) * puxa; }
      if (m.alvo) m.t = Math.min(1, m.t + dt * (calmo ? 9 : 1.1)); m.v += (-m.s * 34 - m.v * 3.4) * dt; m.s += m.v * dt; const e = est(m);
      const risca = (f, th0, ate = 1) => { g.beginPath(); let a = ponto(m, i, e, f, 0, th0); g.moveTo(a[0], a[1]); for (let n = 1; n <= N * ate; n++) { const b = ponto(m, i, e, f, n / N, th0); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); a = b; } g.stroke(); };
      const rgb = (tom, k) => `rgb(${e.cor.map(v => Math.round(lim(v * tom + k, 0, 255))).join()})`, b = e.br * 120;
      g.strokeStyle = rgb(.62, 0); if (e.fr < .5) { const lw = L * mix(.5, .3, e.cacho); if (alt === 1) { g.lineWidth = lw; risca(eixo, 0); } else { g.lineCap = 'butt'; for (const [k, z] of [[1, .56], [.88, .63], [.76, .69], [.64, .75], [.52, .81], [.4, .86], [.28, .91], [.15, .96]]) { g.lineWidth = lw * k; risca(eixo, 0, z); } g.lineCap = 'round'; } }
      const tons = [.72, .92, 1.15].map(k => { const gr = g.createLinearGradient(0, 0, 0, h * alt); for (const [p, v] of [[0, 0], [.2, 0], [.3, b], [.4, 0], [.62, 0], [.7, b * .75], [.8, 0], [1, 0]]) gr.addColorStop(p, rgb(k, v)); return gr; });
      m.fios.forEach((f, n) => { g.strokeStyle = tons[n % 3]; g.lineWidth = 1.6 + f.c * 1.9; risca(f, f.k * (.045 + e.fr * .14)); }); }); };
  return o; };

/* ── cabelo ────────────────────────────────────────────── */
{ const c = $('#fios'), sec = $('#cabelo'), M = 10, fio = criaFios(c, sec, M, 15, 1.25, 1); let onda = -1; fio.toque = m => { m.alvo = 1; };
  const lava = () => { fio.mechas.forEach(m => { m.t = 0; m.alvo = 0; }); onda = -1; };
  const mostra = k => { const e = CABELO[k], p = prod(e.p); fio.antes = e.antes; fio.depois = e.depois; lava(); $('#ind-nome').textContent = e.nome; $('#ind-texto').textContent = e.texto; const i = $('#ind-foto'); i.src = `img/${p.img}.webp`; i.className = p.foto ? 'foto' : ''; i.removeAttribute('width'); i.removeAttribute('height'); const d = $('#indicado'); d.classList.remove('troca'); void d.offsetWidth; d.classList.add('troca'); };
  radio($('#escolhas'), b => mostra(b.dataset.cabelo)); mostra('cachos');
  $('#espalhar').onclick = () => { lava(); onda = 0; if (innerWidth <= 860) c.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); }; $('#lavar').onclick = lava;
  passos.push((t, dt) => { if (!visivel.get(sec)) return; if (onda >= 0) { onda += dt * 9; fio.mechas.forEach((m, i) => { if (i < onda) m.alvo = 1; }); if (onda > M) onda = -1; } fio.desenha(t, dt, 5); }); }

/* ── presilhas ─────────────────────────────────────────── */
{ const c = $('#tranca'), sec = $('#presilhas'), M = 13, fio = criaFios(c, sec, M, 24, .98, .95), e = { cacho: .26, volta: 2.2, frizz: .03, cor: [84, 42, 24], brilho: .5 }; fio.antes = fio.depois = e;
  const COR = { roxa: [126, 48, 205], rosa: [238, 62, 108], amarela: [240, 200, 10] }; let cor = 'roxa', flores = [], pega = null, mudou = 0;
  const pinta = Object.fromEntries(Object.entries(COR).map(([k, v]) => { const o = document.createElement('canvas'); o.width = o.height = 320; const g = o.getContext('2d'), s = v.join(); g.translate(160, 160);
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 6.283 / 5 - 1.2); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-64, -38, -58, -132, -6, -150); g.bezierCurveTo(54, -140, 62, -46, 0, 0); const gr = g.createRadialGradient(0, 0, 6, 0, 0, 152); gr.addColorStop(0, `rgba(${s},1)`); gr.addColorStop(.36, `rgba(${s},.82)`); gr.addColorStop(.66, `rgba(${s},.26)`); gr.addColorStop(1, 'rgba(255,255,255,.3)'); g.fillStyle = 'rgba(255,255,255,.34)'; g.fill(); g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke();
      g.beginPath(); g.moveTo(-3, -34); g.quadraticCurveTo(-16, -84, -4, -134); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.62)'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.95)'; for (let n = 0; n < 9; n++) { g.beginPath(); g.arc((Math.random() - .5) * 54, -52 - Math.random() * 76, 1.4 + Math.random() * 2.2, 0, 7); g.fill(); } g.restore(); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, d = 20 + (i % 3) * 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = `rgba(${v.map(x => Math.round(x * .66)).join()},.9)`; g.stroke(); } return [k, o]; }));
  const T = () => lim(fio.w * .1, 78, 124), conta = () => { const n = flores.length; $('#pres-conta').textContent = n ? `${n} ${n === 1 ? 'presilha presa' : 'presilhas presas'}. Toque na flor para tirar${matchMedia('(hover:hover)').matches ? ' ou arraste para mudar de lugar' : ''}.` : 'Toque no cabelo para prender uma presilha. Toque na flor para tirar.'; };
  const lugar = (x, y) => { const u = lim(y / (fio.h * .93), .06, .92); let i = 0, m = 1e9; for (let k = 0; k < M; k++) { const d = Math.abs(fio.centro(k, u)[0] - x); if (d < m) { m = d; i = k; } } return { i, u, dx: lim(x - fio.centro(i, u)[0], -40, 40) }; };
  const onde = f => { const p = fio.centro(f.i, f.u); return [p[0] + f.dx, p[1]]; };
  const prende = (x, y) => { flores.push({ ...lugar(x, y), cor, s: calmo ? 1 : 0, v: 0, g: Math.random() * 6 }); if (flores.length > 24) flores.shift(); fio.mechas[flores.at(-1).i].v += (Math.random() - .5) * 260; conta(); };
  const loc = ev => { const r = c.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }, acha = (x, y) => [...flores].reverse().find(f => { const p = onde(f); return Math.hypot(p[0] - x, p[1] - y) < T() * .42; });
  c.addEventListener('pointerdown', ev => { if (ev.button) return; const [x, y] = loc(ev); pega = { f: acha(x, y), x, y, andou: false, id: ev.pointerId }; if (ev.pointerType !== 'touch') c.setPointerCapture(ev.pointerId); });
  c.addEventListener('pointermove', ev => { if (!pega) return; const [x, y] = loc(ev); if (Math.hypot(x - pega.x, y - pega.y) > 8) pega.andou = true; if (pega.andou && pega.f && ev.pointerType !== 'touch') Object.assign(pega.f, lugar(x, y)); });
  c.addEventListener('pointerup', ev => { if (!pega) return; const [x, y] = loc(ev); if (!pega.andou) { if (pega.f) { flores = flores.filter(f => f !== pega.f); conta(); } else prende(x, y); } pega = null; }); c.addEventListener('pointercancel', () => pega = null);
  let sobre = false; c.addEventListener('pointerenter', ev => sobre = ev.pointerType !== 'touch'); c.addEventListener('pointerleave', () => sobre = false);
  radio($('#cores'), b => { cor = b.dataset.cor; }); $('#prender').onclick = () => { if (fio.w) prende(fio.w * (.08 + Math.random() * .84), fio.h * (.14 + Math.random() * .6)); }; $('#soltar').onclick = () => { flores = []; conta(); };
  passos.push((t, dt) => { if (!visivel.get(sec)) return; fio.desenha(t, dt, 3); const g = fio.g, k = T(); const poe = (im, x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.drawImage(im, -k / 2, -k / 2, k, k); g.restore(); };
    if (!mudou && fio.w) { mudou = 1; [['roxa', .62, .3], ['rosa', .74, .52], ['amarela', .86, .24]].forEach(([q, x, y]) => { cor = q; prende(fio.w * x, fio.h * y); }); cor = 'roxa'; conta(); }
    flores.forEach(f => { f.v += ((1 - f.s) * 260 - f.v * 13) * dt; f.s += f.v * dt; const [x, y] = onde(f); poe(pinta[f.cor], x, y, Math.max(0, f.s), f.g + fio.mechas[f.i].s * .012); });
    const r = c.getBoundingClientRect(), x = P.x - r.left, y = P.y - r.top; if (sobre) { const s = acha(x, y); c.style.cursor = s ? 'grab' : 'none'; if (!s) { g.globalAlpha = .8; poe(pinta[cor], x, y, .9, t * .4); g.globalAlpha = 1; } } }); }

/* ── unhas ─────────────────────────────────────────────── */
{ const mao = $('#mao'), c = $('#tinta'), g = c.getContext('2d'), pin = $('#pincel'), W = 760, H = 736, E = 1.6;
  const unhas = [[100, 148, 181, 291], [262, 362, 349, 487], [346, 390, 436, 517], [430, 402, 497, 519], [524, 370, 565, 467]].map(b => ({ b, pts: Array.from({ length: 35 }, (_, i) => [mix(b[0] + 14, b[2] - 14, (i % 5) / 4), mix(b[1] + 12, b[3] - 12, Math.floor(i / 5) / 6), 0]), ok: false }));
  c.width = W * E; c.height = H * E; const mk = document.createElement('canvas'); mk.width = W * E; mk.height = H * E; const mg = mk.getContext('2d'); const cor = new Image(); cor.src = 'img/unha-pintada.webp';
  const desenha = () => { if (!cor.complete || !cor.naturalWidth) return; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.drawImage(mk, 0, 0); g.globalCompositeOperation = 'source-in'; g.drawImage(cor, 0, 0, c.width, c.height); };
  cor.onload = desenha;
  const conta = () => { const n = unhas.filter(u => u.ok).length; $('#unhas-conta').textContent = n === 0 ? 'Pinte as 5 unhas da foto.' : n < 5 ? `${n} de 5 unhas pintadas.` : 'Pronto, só esperar secar.'; $('#pintar').textContent = n === 5 ? 'Tirar o esmalte' : 'Pintar todas'; };
  const passa = (x0, y0, x1, y1, raio = 17) => { mg.lineCap = 'round'; mg.lineWidth = raio * 2 * E; mg.strokeStyle = '#000'; mg.beginPath(); mg.moveTo(x0 * E, y0 * E); mg.lineTo(x1 * E + .01, y1 * E); mg.stroke();
    const l2 = (x1 - x0) ** 2 + (y1 - y0) ** 2 || 1; unhas.forEach(u => { u.pts.forEach(p => { const k = lim(((p[0] - x0) * (x1 - x0) + (p[1] - y0) * (y1 - y0)) / l2, 0, 1); if (Math.hypot(p[0] - x0 - k * (x1 - x0), p[1] - y0 - k * (y1 - y0)) < raio) p[2] = 1; }); if (!u.ok && u.pts.filter(p => p[2]).length > 27) { u.ok = true; cheia(u); conta(); } }); desenha(); };
  const cheia = u => { mg.fillStyle = '#000'; mg.fillRect((u.b[0] - 6) * E, (u.b[1] - 6) * E, (u.b[2] - u.b[0] + 12) * E, (u.b[3] - u.b[1] + 12) * E); };
  const local = e => { const r = mao.getBoundingClientRect(), k = Math.max(r.width / W, r.height / H); return [(e.clientX - r.left - (r.width - W * k) * .42) / k, (e.clientY - r.top - (r.height - H * k) * .4) / k]; };
  const auto = u => new Promise(fim => { if (u.ok) return fim(); if (calmo) { u.ok = true; cheia(u); desenha(); conta(); return fim(); } const [x0, y0, x1, y1] = u.b, t0 = performance.now(); let ax = null, ay; const f = n => { const k = Math.min(1, (n - t0) / 420), col = Math.min(2, Math.floor(k * 3)), sub = k * 3 - col, x = mix(x0 + 14, x1 - 14, col / 2), y = mix(y0, y1, k === 1 ? 1 : sub); if (ax === null || col !== ax[1]) { ax = [x, col]; ay = y0; } passa(x, ay, x, y, 18); ay = y; if (k < 1) requestAnimationFrame(f); else { u.ok = true; cheia(u); desenha(); conta(); fim(); } }; requestAnimationFrame(f); });
  let ult = null; const toque = e => e.pointerType === 'touch';
  mao.addEventListener('pointermove', e => { const [x, y] = local(e), r = mao.getBoundingClientRect(); if (toque(e)) { if (ult) { passa(...ult, x, y, 22); ult = [x, y]; } return; } mao.classList.add('com-mouse'); pin.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px) rotate(${28 + lim(P.vx, -20, 20)}deg)`; if (ult) passa(...ult, x, y); ult = [x, y]; });
  mao.addEventListener('pointerdown', e => { const [x, y] = local(e); ult = [x, y]; const u = unhas.find(u => x > u.b[0] - 16 && x < u.b[2] + 16 && y > u.b[1] - 16 && y < u.b[3] + 16); if (u) auto(u); });
  mao.addEventListener('pointerleave', () => { ult = null; mao.classList.remove('com-mouse'); }); addEventListener('pointerup', e => { if (toque(e)) ult = null; }); addEventListener('pointercancel', () => ult = null);
  $('#pintar').onclick = async () => { if (unhas.every(u => u.ok)) { mg.clearRect(0, 0, mk.width, mk.height); unhas.forEach(u => { u.ok = false; u.pts.forEach(p => p[2] = 0); }); desenha(); conta(); return; } for (const u of unhas) await auto(u); }; }

/* ── perfume ───────────────────────────────────────────── */
{ const c = $('#nevoa'), sec = $('#perfume'), ar = $('#ar'), fr = $('#frasco'), bt = $('#borrifar'); let nome = 'Paradoxo', pts = [], gotas = [], prox = 0, on = false, parado = 9, chave = '';
  const COR = { 'Paradoxo': '#c4005f', 'Pérola Chic': '#8a5a00', 'Quartzo': '#8e2f66' };
  const forma = (w, h) => { const s = sec.getBoundingClientRect(), a = ar.getBoundingClientRect(), k = nome + w + '|' + Math.round(a.width) + '|' + Math.round(a.top - s.top); if (k === chave) return; chave = k; const o = document.createElement('canvas'); o.width = Math.max(1, a.width); o.height = Math.max(1, a.height); const x = o.getContext('2d', { willReadFrequently: true }); let f = Math.min(230, a.height * .95); x.font = `800 ${f}px Gabarito`; f *= Math.min(1, a.width * .98 / x.measureText(nome).width); x.font = `800 ${f}px Gabarito`; x.textBaseline = 'middle'; x.fillText(nome, 0, a.height / 2);
    const d = x.getImageData(0, 0, o.width, o.height).data, p = Math.max(3, Math.round(f / 34)); pts = []; for (let j = 0; j < o.height; j += p) for (let i = 0; i < o.width; i += p) if (d[(j * o.width + i) * 4 + 3] > 120) pts.push([a.left - s.left + i, a.top - s.top + j]); for (let i = pts.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; } pts.r = p * .5; };
  document.fonts && document.fonts.load('800 100px Gabarito').then(() => chave = '');
  radio($('#aromas'), b => { nome = b.dataset.aroma; chave = ''; gotas.forEach(q => { q.fim = 1; }); prox = 0; });
  const solta = q => { const s = sec.getBoundingClientRect(), f = fr.getBoundingClientRect(), a = 3.14 + (Math.random() - .5) * .9 + .12, v = 380 + Math.random() * 620; Object.assign(q, { x: f.left - s.left + f.width * .1, y: f.top - s.top + f.height * .2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0 }); return q; };
  const liga = () => { on = true; sec.classList.add('borrifando'); parado = 0; if (prox >= pts.length) { gotas.forEach(q => q.fim = 1); prox = 0; } bt.textContent = 'Borrifando'; }, desliga = () => { if (!on) return; on = false; sec.classList.remove('borrifando'); bt.textContent = 'Segure para borrifar'; };
  bt.onpointerdown = e => { bt.setPointerCapture(e.pointerId); liga(); }; bt.onpointerup = bt.onpointercancel = desliga; bt.oncontextmenu = e => e.preventDefault(); bt.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) liga(); } }; bt.onkeyup = desliga; bt.onblur = desliga;
  bt.onclick = e => { if (e.detail === 0 && !on) { liga(); setTimeout(desliga, 1500); } };
  passos.push((t, dt) => { if (!visivel.get(sec)) return; const [g, w, h] = ajusta(c); forma(w, h); g.clearRect(0, 0, w, h);
    if (on) { const n = calmo ? pts.length : Math.ceil(pts.length * dt / 1.5); for (let i = 0; i < n && prox < pts.length; i++) { const q = solta({ a: pts[prox++], r: pts.r * (.8 + Math.random() * .6), cor: COR[nome], fase: Math.random() * 6 }); if (calmo) { q.x = q.a[0]; q.y = q.a[1]; q.vx = q.vy = 0; } gotas.push(q); } for (let i = 0; i < 8 && !calmo; i++) gotas.push(solta({ solto: 1, r: 1 + Math.random() * 7, cor: '#ffffff', fase: Math.random() * 6 })); }
    else parado += dt; if (parado > 6) { gotas.forEach(q => { if (!q.fim && Math.random() < dt * 1.2) q.fim = 1; }); if (parado > 10) prox = 0; }
    gotas = gotas.filter(q => { q.t += dt; let al = q.solto ? .5 : .92; if (q.fim) { q.fim += dt; al *= Math.max(0, 1 - (q.fim - 1) / 1.4); q.vy -= 40 * dt; q.vx += Math.sin(t * 2 + q.fase) * 60 * dt; } else if (q.solto) { q.vx *= Math.exp(-2.6 * dt); q.vy = q.vy * Math.exp(-2.6 * dt) - 5 * dt; al *= Math.max(0, 1 - q.t / 1.7); } else { const k = lim(q.t * 1.5, 0, 1) * 30; q.vx += ((q.a[0] - q.x) * k - q.vx * 7) * dt; q.vy += ((q.a[1] - q.y) * k - q.vy * 7) * dt; const dx = q.x - (P.x - sR.left), dy = q.y - (P.y - sR.top), m = dx * dx + dy * dy; if (m < 5000 && q.t > 1) { const z = (1 - m / 5000) * 1500 * dt / Math.sqrt(m + 1); q.vx += dx * z; q.vy += dy * z; } }
      q.x += q.vx * dt; q.y += q.vy * dt; if (al <= 0) return false; g.globalAlpha = al; g.fillStyle = q.cor; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.283); g.fill(); return true; }); g.globalAlpha = 1; });
  let sR = { left: 0, top: 0 }; passos.unshift(() => { if (visivel.get(sec)) sR = sec.getBoundingClientRect(); }); }

/* ── cílios ────────────────────────────────────────────── */
{ const s = $('#olho'), area = $('#olho-area'), sec = $('#cilios'), NT = 11; let abre = 1, alvoAbre = 1, mm = 12, mira = [0, 0], fim = false, prox = 3;
  const bez = (p, t) => { const k = 1 - t; return [0, 1].map(i => k * k * k * p[0][i] + 3 * k * k * t * p[1][i] + 3 * k * t * t * p[2][i] + t * t * t * p[3][i]); }, d = p => `M${p[0]}C${p[1]} ${p[2]} ${p[3]}`;
  const CIMA = [[150, 400], [300, 165], [640, 130], [870, 350]], BAIXO = [[150, 400], [320, 500], [680, 520], [870, 350]], FECHA_ = [[150, 400], [330, 470], [670, 480], [870, 350]];
  const tufos = Array.from({ length: NT }, (_, i) => ({ t: .09 + i / (NT - 1) * .84, on: 0, s: 0, v: 0, f: Array.from({ length: 7 }, () => Math.random()) }));
  s.innerHTML = `<defs><clipPath id="recorte"><path id="o-clip"/></clipPath></defs><path d="M170 150C330 62 640 34 880 176C650 96 350 122 176 186Z" fill="#000"/><path id="o-dobra" fill="none" stroke="#000" stroke-width="7" stroke-linecap="round"/><path id="o-branco" fill="#fff"/><g clip-path="url(#recorte)"><g id="o-iris"><circle r="118" fill="#5b2a12"/><circle r="118" fill="none" stroke="#2a1006" stroke-width="16"/><g stroke="#a0592c" stroke-width="6" stroke-linecap="round">${Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.283; return `<path d="M${Math.cos(a) * 62} ${Math.sin(a) * 62}L${Math.cos(a) * 96} ${Math.sin(a) * 96}"/>`; }).join('')}</g><circle id="o-pupila" r="52" fill="#000"/><circle cx="-36" cy="-42" r="24" fill="#fff"/><circle cx="38" cy="34" r="10" fill="#fff"/></g></g><path id="o-baixo" fill="none" stroke="#000" stroke-width="6" stroke-linecap="round"/><path id="o-linha" fill="none" stroke="#000" stroke-width="16" stroke-linecap="round"/><path id="o-ralos" stroke="#000" stroke-width="4" stroke-linecap="round" fill="none"/><g id="o-pontos" fill="#ec0379"></g><path id="o-tufos" fill="#000"/>`;
  $('#o-pontos').innerHTML = tufos.map(() => '<circle r="13"/>').join(''); const pts = $$('#o-pontos circle');
  const linha = () => CIMA.map((p, i) => p.map((v, k) => mix(FECHA_[i][k], v, abre)));
  const fio = (x, y, a, c, l, q) => { const ex = x + Math.cos(a) * c, ey = y + Math.sin(a) * c, b = a + q, mx = x + Math.cos(b) * c * .55, my = y + Math.sin(b) * c * .55, nx = -Math.sin(a) * l, ny = Math.cos(a) * l; return `M${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)}Q${(mx - nx * .7).toFixed(1)} ${(my - ny * .7).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${(mx + nx * .7).toFixed(1)} ${(my + ny * .7).toFixed(1)} ${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}Z`; };
  const ang = t => { const a = mix(-2.35, -.55, t), b = mix(2.2, .75, t); return mix(b, a, lim(abre * 1.15, 0, 1)); };
  const conta = () => { const n = tufos.filter(x => x.on).length; $('#cil-conta').textContent = n === 0 ? 'Passe pela linha dos cílios para colar.' : n < NT ? `${n} de ${NT} tufinhos colados.` : 'Olho pronto. Agora pisque.'; $('#colar').textContent = n === NT ? 'Tirar os cílios' : 'Colar todos'; if (n === NT && !fim) { fim = true; setTimeout(pisca, 450); setTimeout(pisca, 900); } if (n < NT) fim = false; };
  const pisca = () => { alvoAbre = 0; setTimeout(() => alvoAbre = 1, 170); };
  const passa = (ev, r) => { const b = s.getBoundingClientRect(), k = 1000 / b.width, x = (ev.clientX - b.left) * k, y = (ev.clientY - b.top) * k, l = linha(); let m = 0; tufos.forEach(q => { const p = bez(l, q.t); if (!q.on && Math.hypot(p[0] - x, p[1] - y) < r) { q.on = 1; m = 1; } }); if (m) conta(); return Math.hypot(x - 510, y - 350) < 190; };
  area.addEventListener('pointermove', ev => passa(ev, ev.pointerType === 'touch' ? 62 : 44)); area.addEventListener('pointerdown', ev => { if (passa(ev, 74)) pisca(); });
  $('#piscar').onclick = pisca; $('#tamanho').oninput = e => { mm = +e.target.value; $('#tam-txt').textContent = mm + ' mm'; };
  $('#colar').onclick = () => { if (tufos.every(q => q.on)) { tufos.forEach(q => { q.on = 0; }); conta(); } else tufos.filter(q => !q.on).forEach((q, i) => setTimeout(() => { q.on = 1; conta(); }, calmo ? 0 : i * 75)); };
  let tam = 12; passos.push((t, dt) => { if (!visivel.get(sec)) return; prox -= dt; if (prox < 0 && !calmo) { pisca(); prox = 4 + Math.random() * 4; } abre = mix(abre, alvoAbre, 1 - Math.exp(-(calmo ? 60 : 24) * dt)); tam = mix(tam, mm, 1 - Math.exp(-9 * dt));
    const b = s.getBoundingClientRect(), k = 1000 / b.width, dx = P.x < 0 ? 0 : (P.x - b.left) * k - 510, dy = P.x < 0 ? 0 : (P.y - b.top) * k - 340, di = Math.hypot(dx, dy) || 1, al = Math.min(74, di * .2); mira[0] = mix(mira[0], dx / di * al, 1 - Math.exp(-9 * dt)); mira[1] = mix(mira[1], dy / di * al * .42, 1 - Math.exp(-9 * dt));
    const l = linha(), f = `${d(l)}C${BAIXO[2]} ${BAIXO[1]} ${BAIXO[0]}Z`; $('#o-branco').setAttribute('d', f); $('#o-clip').setAttribute('d', f); $('#o-linha').setAttribute('d', d(l)); $('#o-baixo').setAttribute('d', d(BAIXO)); $('#o-dobra').setAttribute('d', d(CIMA.map((p, i) => [p[0] + (i === 0 ? 18 : i === 3 ? -14 : 0), p[1] - mix(8, i === 0 || i === 3 ? 40 : 58, abre)]))); $('#o-iris').setAttribute('transform', `translate(${510 + mira[0]} ${330 + mira[1]})`); $('#o-pupila').setAttribute('r', 46 + Math.min(16, 2600 / (di + 60)));
    let ralos = '', cheio = ''; for (let i = 0; i < 26; i++) { const u = .05 + i / 25 * .9, p = bez(l, u), a = ang(u), c = 20 + 8 * Math.sin(i * 2.1); ralos += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}l${(Math.cos(a) * c).toFixed(1)} ${(Math.sin(a) * c).toFixed(1)}`; }
    tufos.forEach((q, i) => { q.v += ((q.on - q.s) * 240 - q.v * 14) * dt; q.s += q.v * dt; const p = bez(l, q.t); pts[i].setAttribute('cx', p[0]); pts[i].setAttribute('cy', p[1]); pts[i].setAttribute('r', q.on ? 0 : 11 + Math.sin(t * 4 + i * .6) * 3); if (q.s > .02) q.f.forEach((r, n) => { const a = ang(q.t) + (n - 3) * .13, c = tam * mix(6.6, 11.4, q.t ** .7) * (.82 + r * .26 - Math.abs(n - 3) * .05) * q.s; cheio += fio(p[0] + (n - 3) * 4, p[1], a, c, 3.7, (q.t < .3 ? -.34 : .34) * (abre > .5 ? 1 : -.6)); }); });
    $('#o-ralos').setAttribute('d', ralos); $('#o-tufos').setAttribute('d', cheio); }); }

/* ── vitrine giratória ─────────────────────────────────── */
{ const r = $('#roda'), sec = $('#vitrine'), n = PRODUTOS.length, passo = 6.283185 / n; let giro = 0, alvo = 0, v = 0, arr = null, sel = -1, tx = 0, ty = 0;
  r.innerHTML = PRODUTOS.map(p => `<button type="button" tabindex="-1" aria-hidden="true"><img class="${p.foto ? 'foto' : ''}" src="img/${p.img}.webp" alt="" draggable="false"></button>`).join(''); const its = $$('button', r);
  const frente = () => ((Math.round(-alvo / passo) % n) + n) % n, vai = i => { let k = Math.round(-alvo / passo), d = ((i - k) % n + n) % n; if (d > n / 2) d -= n; alvo = -(k + d) * passo; };
  const abre = () => { const p = PRODUTOS[frente()]; if (p.opcao) { const b = $(`[data-cabelo=${p.opcao}]`); b.click(); } $('#' + p.cena).scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); };
  $('#ant').onclick = () => vai(frente() - 1); $('#prox').onclick = () => vai(frente() + 1); $('#vit-ir').onclick = e => { e.preventDefault(); abre(); };
  r.addEventListener('pointerdown', e => { arr = { x: e.clientX, g: alvo, u: e.clientX, tt: performance.now(), v: 0, andou: false, i: its.indexOf(e.target.closest('button')) }; });
  addEventListener('pointermove', e => { if (!arr) return; const n_ = performance.now(); arr.v = (e.clientX - arr.u) / Math.max(1, n_ - arr.tt); arr.u = e.clientX; arr.tt = n_; if (Math.abs(e.clientX - arr.x) > 6) arr.andou = true; if (arr.andou) alvo = arr.g + (e.clientX - arr.x) / Math.max(260, r.clientWidth * .3); });
  const solta = e => { if (!arr) return; const a = arr; arr = null; if (a.andou) alvo = Math.round((alvo + lim(a.v, -1.6, 1.6) * .5) / passo) * passo; else if (e.type === 'pointerup' && a.i >= 0) a.i === frente() ? abre() : vai(a.i); }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  passos.push((t, dt) => { if (!visivel.get(sec)) return; if (calmo) giro = alvo; else { v += ((alvo - giro) * 70 - v * 13) * dt; giro += v * dt; } const b = r.getBoundingClientRect(), R = Math.min(b.width * .4, 560), px = P.x > b.left && P.x < b.right && P.y > b.top && P.y < b.bottom; tx = mix(tx, px ? (P.x - b.left - b.width / 2) / b.width : 0, .1); ty = mix(ty, px ? (P.y - b.top - b.height / 2) / b.height : 0, .1);
    its.forEach((el, i) => { const a = i * passo + giro, x = Math.sin(a) * R, z = Math.cos(a), k = (z + 1) / 2, f = z > .93; el.style.zIndex = Math.round(k * 100); el.style.filter = k > .9 ? '' : `brightness(${(.55 + k * .45).toFixed(2)})`; el.style.transform = `translate(${x.toFixed(1)}px,${(-(1 - k) * 54 + (f && !calmo ? Math.sin(t * 1.8) * 6 : 0)).toFixed(1)}px) scale(${mix(.36, 1, k * k).toFixed(3)}) perspective(900px) rotateY(${(-Math.sin(a) * 34 + (f ? tx * 46 : 0)).toFixed(1)}deg) rotateX(${(f ? -ty * 30 : 0).toFixed(1)}deg)`; });
    const s = frente(); if (s !== sel) { sel = s; $('#vit-nome').textContent = PRODUTOS[s].nome; $('#vit-texto').textContent = PRODUTOS[s].texto; $('#vit-ir').href = '#' + PRODUTOS[s].cena; } }); }

/* ── horário ───────────────────────────────────────────── */
{ const D = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], C = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], sem = $('#semana'), hr = $('#hora'), tit = $('#h-loja'); let dia = 1, livre = false;
  const agora = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: FUSO, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])); return [['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), +p.hour + p.minute / 60]; }, aberta = (d, h) => d > 0 && h >= ABRE && h < FECHA, txt = h => { const m = Math.round((h % 1) * 60); return `${Math.floor(h)}h${m ? String(m).padStart(2, '0') : ''}`; };
  sem.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<button type="button" role="radio" aria-checked="false" aria-label="${D[i]}" data-dia="${i}">${C[i]}</button>`).join('');
  const marca = () => $$('button', sem).forEach(b => { const s = +b.dataset.dia === dia; b.setAttribute('aria-checked', s); b.tabIndex = s ? 0 : -1; });
  const proxima = (d, h) => d > 0 && h < ABRE ? 'hoje' : d === 6 ? 'na segunda' : 'amanhã';
  const ver = () => { const h = +hr.value, prep = dia === 0 || dia === 6 ? 'no' : 'na'; tit.textContent = `${aberta(dia, h) ? 'Aberta' : 'Fechada'} ${prep} ${D[dia]} às ${txt(h)}`; hr.setAttribute('aria-valuetext', txt(h)); };
  const ja = () => { const [d, h] = agora(), a = aberta(d, h); $('[data-aberta]').textContent = a ? 'Loja aberta agora, até as 18h.' : `Loja fechada agora. Abre ${proxima(d, h)} às 7h30.`; if (!livre) { dia = d; marca(); hr.value = lim(h, 6, 20); tit.textContent = a ? 'Aberta agora' : 'Fechada agora'; } };
  radio(sem, b => { livre = true; dia = +b.dataset.dia; ver(); }); hr.oninput = () => { livre = true; ver(); }; $('#agora').onclick = () => { livre = false; ja(); }; ja(); setInterval(ja, 30000); }
requestAnimationFrame(roda);
})();
