// NVIDIA InfiniBand AI & HPC Networking — Interactive Learning Portal & Exam Simulator
(function(){
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const m = Math.floor(s / 60); return String(m).padStart(2,'0') + ':' + String(s % 60).padStart(2,'0'); };
const norm = s => String(s || '').trim().replace(/\s+/g, ' ').replace(/["']/g, '');

const DOMAINS = window.DOMAINS;
const MODS = window.MODULES;
const Q = window.QBANK;
const SAMPLE = window.SAMPLE;
const LABS = window.LABS;
const HO = window.HANDSON;
const CHEAT = window.CHEAT;
const SRC = window.SRC;
const DOCS = window.DOCS;
const CARDS = window.FLASHCARDS;

const DCOL = { 1:'d1', 2:'d2', 3:'d3', 4:'d4' };
const LEVELS = ['IB Trainee', 'Fabric Operator', 'RDMA Engineer', 'Subnet Admin', 'QoS Architect', 'AI Fabric Lead', 'InfiniBand Master'];

// ---------------------------------------------------------------- icons
const IC = {
  home:'<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>',
  book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M8 7h8M8 11h6"/>',
  viz:'<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 6h9M7.5 18h9M5 8.5v7M19 8.5v7M7 8l10 8M17 8L7 16"/>',
  cards:'<rect x="3" y="5" width="16" height="12" rx="2"/><path d="M7 19h12a2 2 0 0 0 2-2V9"/>',
  list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/>',
  term:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.8-5.5"/>',
  timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  play:'<polygon points="7 5 19 12 7 19 7 5"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  spark:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  layers:'<polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 13 12 18 21 13"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flag:'<path d="M5 3v18M5 4h11l-2 4 2 4H5"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 15.5A8 8 0 1 1 8.5 4a6.5 6.5 0 0 0 11.5 11.5z"/>',
  sidebar:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  expand:'<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  shrink:'<path d="M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7"/>',
  server:'<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01"/>'
};
const ic = k => `<svg class="i" viewBox="0 0 24 24">${IC[k] || IC.info}</svg>`;

// ---------------------------------------------------------------- persistence
const KEY = 'nv_ib_sim_v1_';
function load(k, d){ try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
function save(k, v){ try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch(e){} }
const P = {
  theme: load('theme', 'dark'),
  nomenu: load('nomenu', false),
  xp: load('xp', 0),
  days: load('days', []),
  mod: load('mod', {}),
  ho: load('ho', {}),
  ord: load('ord', {}),
  ot: load('ot', {}),
  dt: load('dt', {}),
  labs: load('labs', {}),
  qs: load('qs', {}),
  pts: load('pts', {}),
  exams: load('exams', []),
  fc: load('fc', {})
};
function persist(){ Object.keys(P).forEach(k => save(k, P[k])); sideProgress(); }

function toast(msg, icon){
  const t = $('#toast');
  t.innerHTML = (icon ? ic(icon) : '') + esc(msg);
  t.classList.add('on');
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.remove('on'), 2400);
}
function copy(txt){
  try { navigator.clipboard.writeText(txt); toast('Copied to clipboard', 'copy'); }
  catch(e){ toast('Copy unavailable in this browser'); }
}
function recordQ(id, right){
  const s = P.qs[id] || { t:0, r:0, last:false };
  s.t++; if (right) s.r++; s.last = right; P.qs[id] = s;
}
function accFor(pred){
  const list = Q.filter(pred).filter(q => P.qs[q.id]);
  if (!list.length) return null;
  const r = list.reduce((a, q) => a + P.qs[q.id].r, 0);
  const t = list.reduce((a, q) => a + P.qs[q.id].t, 0);
  return t ? Math.round(100 * r / t) : null;
}
const modById = id => MODS.find(m => m.id === id);

// ---------------------------------------------------------------- progress & gamification
function lvl(xp){
  const l = Math.floor(Math.sqrt((xp || 0) / 120));
  return { n: l + 1, name: LEVELS[Math.min(l, LEVELS.length - 1)], from: 120 * l * l, to: 120 * (l + 1) * (l + 1) };
}
function hoSteps(id){ const H = HO[id]; return H && H.steps ? H.steps.length : 0; }
function hoDone(id){ return (P.ho[id] || []).length; }
function hoFrac(id){
  const H = HO[id] || {};
  const n = hoSteps(id) + (H.order ? 1 : 0);
  if (!n) return 1;
  return Math.min(1, (hoDone(id) + (H.order && P.ord[id] ? 1 : 0)) / n);
}
function objPct(id){ return Math.round(100 * ((P.mod[id] ? 1 : 0) + hoFrac(id) + ((P.ot[id] || {}).passed ? 1 : 0)) / 3); }
function objDone(id){ return objPct(id) === 100; }
function coursePct(){ return Math.round(MODS.reduce((s, m) => s + objPct(m.id), 0) / MODS.length); }
function domPct(d){ const ms = MODS.filter(m => m.d === d); return Math.round(ms.reduce((s, m) => s + objPct(m.id), 0) / ms.length); }
function touchDay(){ const d = new Date().toISOString().slice(0, 10); if (!P.days.includes(d)){ P.days.push(d); P.days = P.days.slice(-60); } }
function streak(){
  let s = 0; const set = new Set(P.days); const d = new Date();
  for (;;){ const k = d.toISOString().slice(0, 10); if (set.has(k)){ s++; d.setDate(d.getDate() - 1); } else break; }
  return s;
}
function award(n, why, el){
  const before = lvl(P.xp).n;
  P.xp = (P.xp || 0) + n; touchDay(); persist();
  const f = document.createElement('div');
  f.className = 'xpfly';
  f.textContent = '+' + n + ' XP' + (why ? ' · ' + why : '');
  const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2 - 50, top: innerHeight / 2, width: 100 };
  f.style.left = Math.max(80, Math.min(innerWidth - 80, r.left + (r.width || 0) / 2)) + 'px';
  f.style.top = Math.max(60, r.top) + 'px';
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 1450);
  const L = lvl(P.xp);
  if (L.n > before) setTimeout(() => levelUp(L), 450);
}
function levelUp(L){
  const m = document.createElement('div'); m.className = 'lvlup';
  m.innerHTML = `<div class="lvbox"><div class="lvnum">${L.n}</div><div class="eyebrow">Level Up!</div><h2>${esc(L.name)}</h2><p class="muted">Keep mastering InfiniBand architecture, RDMA, QoS &amp; UFM.</p><button class="btn pri">Continue</button></div>`;
  document.body.appendChild(m); confetti();
  const close = () => { m.classList.remove('on'); setTimeout(() => m.remove(), 250); };
  m.onclick = close; setTimeout(() => m.classList.add('on'), 20); setTimeout(close, 3600);
}
function confetti(){
  const cv = $('#fx'); if (!cv) return;
  const ctx = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#76b900', '#2dd4bf', '#38bdf8', '#a78bfa', '#fbbf24'];
  const ps = Array.from({length:75}, () => ({ x: Math.random()*cv.width, y: -20 - Math.random()*120, vx:(Math.random()-.5)*5, vy: 3 + Math.random()*4, s: 5 + Math.random()*5, c: cols[Math.floor(Math.random()*cols.length)], r: Math.random()*6 }));
  let t = 0;
  (function step(){
    ctx.clearRect(0, 0, cv.width, cv.height);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .08; p.r += .12; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s/2, -p.s/2, p.s, p.s*.6); ctx.restore(); });
    if (++t < 85) requestAnimationFrame(step); else ctx.clearRect(0, 0, cv.width, cv.height);
  })();
}

// ---------------------------------------------------------------- SVG ring & motion helpers
function ringSvg(pct, size, sw, grad, label){
  const r = (size - sw) / 2, circ = 2 * Math.PI * r;
  return `<svg class="ring" style="width:${size}px;height:${size}px;flex:0 0 ${size}px" viewBox="0 0 ${size} ${size}"><circle class="bgc" cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${sw}"/><circle class="fg" cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${sw}" stroke="url(#${grad||'rg'})" stroke-dasharray="${circ}" stroke-dashoffset="${circ}" data-circ="${circ}" data-pct="${pct}"/><text x="50%" y="54%" text-anchor="middle" style="font-size:${Math.round(size*0.24)}px">${esc(label)}</text></svg>`;
}
function rings(root){
  $$('circle.fg[data-pct]', root || document).forEach(c => {
    const circ = +c.dataset.circ, pct = +c.dataset.pct;
    requestAnimationFrame(() => { c.style.strokeDashoffset = circ * (1 - pct / 100); });
  });
}
function bars(root){
  $$('.bar>i[data-w]', root || document).forEach(b => requestAnimationFrame(() => { b.style.width = b.dataset.w + '%'; }));
}
function countUp(root){
  $$('[data-count]', root || document).forEach(el => {
    const to = +el.dataset.count, suf = el.dataset.suf || '';
    const t0 = performance.now();
    (function frame(now){
      const k = Math.min(1, (now - t0) / 550);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf;
      if (k < 1) requestAnimationFrame(frame);
    })(t0);
  });
}
function stagger(root){ $$('.stagger', root || document).forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--i', i))); }
function enhance(root){ stagger(root); bars(root); countUp(root); rings(root); }

// ---------------------------------------------------------------- theme & nav
function applyTheme(){
  document.documentElement.setAttribute('data-theme', P.theme);
  $('#themebtn').innerHTML = ic(P.theme === 'dark' ? 'sun' : 'moon') + (P.theme === 'dark' ? 'Light' : 'Dark');
}
function menuState(){
  $('.app').classList.toggle('nomenu', !!P.nomenu);
  $('#menubtn').innerHTML = ic('sidebar') + 'Hide';
}
$('#themebtn').onclick = () => { P.theme = P.theme === 'dark' ? 'light' : 'dark'; applyTheme(); persist(); };
$('#menubtn').onclick = () => { P.nomenu = !P.nomenu; menuState(); persist(); };
$('#menushow').onclick = () => { P.nomenu = false; menuState(); persist(); };

const VIEWS = [
  ['lbl', 'Study'],
  ['home', 'home', 'Dashboard'],
  ['learn', 'book', 'Course (16 Obj)'],
  ['viz', 'viz', 'Visual Lab'],
  ['cards', 'cards', 'Flashcards'],
  ['cheat', 'list', 'Cheat Sheet'],
  ['lbl', 'Hands-On & Practice'],
  ['labs', 'flask', 'Interactive Labs'],
  ['sandbox', 'term', 'Fabric Sandbox'],
  ['quiz', 'check', 'Practice Quiz'],
  ['exam', 'timer', 'Practice Tests & Exam'],
  ['lbl', 'Reference'],
  ['ref', 'info', 'Guides & Matrix']
];
let cur = 'home', keyHandler = null;

function renderNav(){
  const fcDone = Object.values(P.fc).filter(Boolean).length;
  const badge = {
    learn: coursePct() + '%',
    viz: '4 LIVE',
    cards: fcDone + '/' + CARDS.length,
    labs: LABS.filter(l => (P.labs[l.id] || {}).passed).length + '/' + LABS.length
  };
  $('#nav').innerHTML = VIEWS.map(v => v[0] === 'lbl'
    ? `<div class="lbl">${v[1]}</div>`
    : `<button data-v="${v[0]}" class="${cur === v[0] ? 'on' : ''}">${ic(v[1])}${v[2]}${badge[v[0]] ? `<span class="badge ${v[0]==='viz'?'new':''}">${badge[v[0]]}</span>` : ''}</button>`
  ).join('');
  $$('#nav button').forEach(b => b.onclick = () => go(b.dataset.v));
}

function sideProgress(){
  const pct = coursePct(); const L = lvl(P.xp);
  $('#sideprog').innerHTML = `
    <div class="ringwrap">${ringSvg(pct, 50, 5.5, 'rg', pct + '%')}<div><b style="font-size:13.8px">Course mastery</b><div class="small muted">${MODS.filter(m => objDone(m.id)).length} of ${MODS.length} objectives</div></div></div>
    <div class="sidexp"><span class="lvbadge sm">${L.n}</span><div style="flex:1;min-width:0"><div class="row small" style="justify-content:space-between"><b>${esc(L.name)}</b><span class="muted">${P.xp||0} XP</span></div><div class="bar xpbar thin" style="margin-top:3px"><i style="width:${Math.round(100*((P.xp||0)-L.from)/Math.max(1,L.to-L.from))}%"></i></div></div><span class="streak" title="Study streak">${streak()}d</span></div>`;
  rings($('#sideprog'));
  if ($('#nav').children.length) renderNav();
}

function go(v, arg){
  if (ex && !ex.done && v !== 'exam' && !confirm('An exam is in progress. Leave the exam page? The timer continues running.')) return;
  cur = v; renderNav();
  const m = $('#main'); m.scrollTop = 0; keyHandler = null;
  if (v !== 'learn' && ho && ho.T) ho = null;
  const map = { home:viewHome, learn:viewLearn, viz:viewViz, cards:viewCards, cheat:viewCheat, labs:viewLabs, sandbox:viewSandbox, quiz:viewQuiz, exam:viewExam, ref:viewRef };
  (map[v] || viewHome)(arg);
  enhance(m);
}

// ---------------------------------------------------------------- Terminal & vi Editor Modal
function newShell(setup){
  const c = window.SIMCORE.newFabric();
  if (setup) setup(c);
  const sh = new window.SIMSHELL.Shell(c);
  return { c, sh };
}

function makeTerm(host, shell, opts){
  opts = opts || {};
  host.innerHTML = `<div class="term"><div class="termbar"><span class="dots"><i></i><i></i><i></i></span><span>${esc(opts.title || 'root@ubuntu1 — simulated InfiniBand fabric')}</span><span class="spacer"></span><span class="live">live</span><button class="btn ghost sm" data-a="clear">Clear</button><button class="btn ghost sm" data-a="max" title="Maximize terminal (Esc to restore)">${ic('expand')}</button></div><div class="tscroll"><div class="tout"></div><div class="tin"><span class="pr"></span><input autocomplete="off" spellcheck="false" aria-label="Terminal command" placeholder="type a command (try: help, ibstat, sminfo, ibroute 4)"></div></div></div>`;
  const out = $('.tout', host), inp = $('input', host), pr = $('.tin .pr', host), sc = $('.tscroll', host), tin = $('.tin', host);
  const down = () => { sc.scrollTop = sc.scrollHeight; };
  const T = { shell, out, inp, hist:[], hi:0, busy:false, onCmd:opts.onCmd };
  const setPr = () => { pr.textContent = shell.prompt(); };
  T.write = (text, cls) => {
    const d = document.createElement('div');
    cls = (cls || '') + (/\S {2,}\S/.test(text) || /^[-+|#]/m.test(text) ? '' : ' wrap');
    d.className = cls.trim(); d.textContent = text; out.appendChild(d); down();
  };
  T.html = h => { out.insertAdjacentHTML('beforeend', h); down(); };
  T.down = down; T.focus = () => inp.focus(); T.set = v => { inp.value = v; inp.focus(); };
  T.run = line => {
    const p = shell.prompt();
    T.html(`<div class="wrap"><span class="pr">${esc(p)}</span><span class="cmd">${esc(line)}</span></div>`);
    let r; try { r = shell.run(line); } catch(e){ r = { out:'simulator error: ' + e.message }; }
    if (r.clear){ out.innerHTML = ''; setPr(); down(); return; }
    if (r.edit){
      openEditor(r.edit, shell.c, () => {
        T.write('[saved ' + r.edit + ']', 'okl');
        T.focus();
        if (T.onCmd) T.onCmd(line, '[saved]');
      });
      setPr(); return;
    }
    const text = r.out || '';
    const cls = /error|not found|failed|violation|invalid|unrecognized|-E-/i.test(text) ? 'err' : /PASSED|finished!|Reloaded|Started|Restarted/i.test(text) ? 'okl' : '';
    if (r.anim && text.split('\n').length > 3){
      T.busy = true; inp.disabled = true; tin.classList.add('busy');
      const lines = text.split('\n'); let i = 0;
      const tick = () => {
        if (i >= lines.length){
          T.busy = false; inp.disabled = false; tin.classList.remove('busy'); setPr(); down(); inp.focus();
          if (T.onCmd) T.onCmd(line, text);
          return;
        }
        const l = lines[i++];
        T.write(l, /-E-|ERROR|FAILED/i.test(l) ? 'err' : /PASSED|finished!/i.test(l) ? 'okl' : /^-+/.test(l) ? 'sys' : '');
        setTimeout(tick, 45);
      };
      tick(); return;
    }
    if (text) T.write(text, cls);
    setPr(); down();
    if (T.onCmd) T.onCmd(line, text);
  };
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter'){ if (T.busy) return; const v = inp.value; inp.value = ''; inp.placeholder = ''; if (v.trim()){ T.hist.push(v); T.hi = T.hist.length; } T.run(v); }
    else if (e.key === 'ArrowUp'){ if (T.hi > 0){ T.hi--; inp.value = T.hist[T.hi]; e.preventDefault(); } }
    else if (e.key === 'ArrowDown'){ if (T.hi < T.hist.length - 1){ T.hi++; inp.value = T.hist[T.hi]; } else { T.hi = T.hist.length; inp.value = ''; } e.preventDefault(); }
    else if (e.key === 'l' && e.ctrlKey){ out.innerHTML = ''; e.preventDefault(); }
    else if (e.key === 'Escape' && host.classList.contains('tmax')){ $('[data-a=max]', host).click(); }
  });
  $('[data-a=clear]', host).onclick = () => { out.innerHTML = ''; inp.focus(); };
  $('[data-a=max]', host).onclick = e => {
    const on = !host.classList.contains('tmax');
    host.classList.toggle('tmax', on);
    e.currentTarget.innerHTML = ic(on ? 'shrink' : 'expand');
    inp.focus();
  };
  host.addEventListener('click', e => { if (!window.getSelection().toString() && e.target.tagName !== 'BUTTON') inp.focus(); });
  if (opts.banner) T.write(opts.banner, 'sys');
  setPr();
  return T;
}

function openEditor(path, c, done){
  const m = $('#editor'); $('#edname').textContent = path; const ta = $('#edtext');
  ta.value = c.files[path] || ''; m.classList.add('on'); setTimeout(() => ta.focus(), 50);
  const close = () => { m.classList.remove('on'); document.removeEventListener('keydown', onKey); };
  const saveIt = () => { c.files[path] = ta.value; close(); done && done(); };
  const onKey = e => { if (e.key === 's' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); saveIt(); } if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  ta.onkeydown = e => { if (e.key === 'Tab'){ e.preventDefault(); const s = ta.selectionStart; ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s + 2; } };
  $('#edsave').onclick = saveIt;
  $('#edcancel').onclick = close;
  $('#edtpl_pkey').onclick = () => {
    ta.value = `# /etc/opensm/partitions.conf\nDefault=0x7fff, ipoib : ALL=limited;\n\n# Partition 1: Storage (Full) + Compute ubuntu1/ubuntu2 (Limited)\nAI_Partition=0x8001, ipoib, indx0 :\n  0x0002c90300f97661=full,\n  0x0002c90300f97611=limited,\n  0x0002c90300409251=limited;\n\n# Partition 2: Storage + GPU Nodes (Full)\nGPU_Partition=0x8002 :\n  0x0002c90300f97661=full,\n  0xb8599f0300e95860=full,\n  0xb8599f0300e95870=full;\n`;
    toast('Loaded Multi-Tenant PKey template', 'check'); ta.focus();
  };
  $('#edtpl_qos').onclick = () => {
    ta.value = ta.value
      .replace(/^qos\s+.*/m, 'qos TRUE')
      .replace(/^qos_max_vls\s+.*/m, 'qos_max_vls 4')
      .replace(/^qos_sl2vl\s+.*/m, 'qos_sl2vl 0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,15')
      .replace(/^qos_vlarb_high\s+.*/m, 'qos_vlarb_high 0:100,1:50,2:20,3:10');
    toast('Loaded 4-VL QoS SL2VL + VLArb weights', 'check'); ta.focus();
  };
  $('#edtpl_ar').onclick = () => {
    ta.value = ta.value
      .replace(/^routing_engine\s+.*/m, 'routing_engine ftree')
      .replace(/^lmc\s+.*/m, 'lmc 1')
      .replace(/^ar_mode\s+.*/m, 'ar_mode 1')
      .replace(/^enable_ar_by_device_cap\s+.*/m, 'enable_ar_by_device_cap TRUE');
    toast('Loaded Fat-Tree + LMC=1 + Adaptive Routing config', 'check'); ta.focus();
  };
}

function typeInto(T, text){
  if (T.typing) clearInterval(T.typing);
  T.inp.value = ''; T.inp.focus(); let i = 0;
  T.typing = setInterval(() => {
    i += Math.max(1, Math.ceil(text.length / 36));
    T.inp.value = text.slice(0, i);
    if (i >= text.length){ clearInterval(T.typing); T.typing = null; }
  }, 16);
}
function scrollInBox(el, box){
  if (!el || !box) return;
  const e = el.getBoundingClientRect(), b = box.getBoundingClientRect();
  if (e.top < b.top + 8) box.scrollTop += e.top - b.top - 8;
  else if (e.bottom > b.bottom - 8) box.scrollTop += Math.min(e.bottom - b.bottom + 8, e.top - b.top - 8);
}

// ---------------------------------------------------------------- DASHBOARD
function viewHome(){
  const cp = coursePct(), L = lvl(P.xp);
  const labsPassed = LABS.filter(l => (P.labs[l.id] || {}).passed).length;
  const best = P.exams.length ? Math.max(...P.exams.map(e => e.total)) : null;
  const next = MODS.find(m => !objDone(m.id));
  const stepsAll = Object.values(HO).reduce((s, h) => s + (h.steps ? h.steps.length : 0), 0);
  const stepsDone = Object.values(P.ho).reduce((s, a) => s + a.length, 0);
  const stat = (tone, icon, label, val, suf, sub) => `<div class="card hov stat tone-${tone}"><div class="ic">${ic(icon)}</div><div class="l">${label}</div><div class="v">${val == null ? '–' : `<span data-count="${val}" data-suf="${suf||''}">0</span>`}</div><div class="small dim">${sub}</div></div>`;
  const pt = k => P.pts[k] != null ? P.pts[k] + '%' : 'not taken';

  $('#main').innerHTML = `<div class="view">
    <div class="hero"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
      <span class="pill p">${ic('spark')}NVIDIA InfiniBand AI &amp; HPC Networking · Interactive Study &amp; Exam Simulator</span>
      <h1>InfiniBand Mastery &amp; Exam Simulator</h1>
      <p>Built from the complete <b>InfiniBand Fundamentals</b> &amp; <b>InfiniBand Deep Dive for AI Data Centers</b> curricula (216 slides). Master all 16 objectives with interactive visual simulators, active-recall flashcards, a stateful Linux + MLNX-OS fabric terminal, 8 hands-on labs, and ${Q.length} exam-grade questions.</p>
      <div class="row" style="margin-top:18px">
        <button class="btn pri big" id="hcont">${ic('play')}${next ? (cp ? 'Continue: ' : 'Start: ') + esc(next.id + ' ' + next.title) : 'Review Course Map'}</button>
        <button class="btn" id="hviz">${ic('viz')}Open Visual Lab</button>
        <button class="btn" id="hpt">${ic('timer')}Practice Tests &amp; Exam</button>
        <button class="btn ghost" id="hlab">${ic('flask')}Exam Lab 1</button>
      </div>
      <div class="facts">
        <span class="fact"><b>16</b> objectives</span>
        <span class="fact"><b>4</b> live visualizers</span>
        <span class="fact"><b>${CARDS.length}</b> flashcards</span>
        <span class="fact"><b>${stepsAll}</b> guided CLI steps</span>
        <span class="fact"><b>${LABS.length}</b> hands-on labs</span>
        <span class="fact"><b>${Q.length}</b> questions + Full Exam</span>
      </div>
    </div>
    <div class="grid g4 stagger" style="margin-top:20px">
      ${stat('pri','book','Course mastery', cp, '%', MODS.filter(m => objDone(m.id)).length + ' of ' + MODS.length + ' objectives complete')}
      ${stat('info','term','Hands-on CLI steps', stepsDone, '', 'of ' + stepsAll + ' commands practiced')}
      ${stat('ok','flask','Labs passed', labsPassed, '', 'of ' + LABS.length + ' labs (3 exam-style)')}
      ${stat('warn','trophy','Best full exam', best, '%', P.exams.length + ' attempt' + (P.exams.length === 1 ? '' : 's'))}
    </div>
    <div class="grid g2 stagger" style="margin-top:18px">
      <div class="card"><h3>${ic('layers')}Progress by Domain</h3>
        ${[1,2,3,4].map(d => { const p = domPct(d), a = accFor(q => q.d === d); return `<div class="domainrow ${DCOL[d]}"><div><div class="row" style="justify-content:space-between"><span><span class="ddot"></span><b>${d}. ${esc(DOMAINS[d].name)}</b></span><span class="small muted">${a == null ? '' : 'quiz ' + a + '%'}</span></div><div class="bar dbar" style="margin-top:6px"><i data-w="${p}"></i></div></div><div class="small" style="text-align:right;font-weight:800">${p}%</div></div>`; }).join('')}
        <div class="row" style="margin-top:12px"><button class="btn sm" id="hmap">${ic('book')}Course Map</button><button class="btn sm" id="hcards">${ic('cards')}Study Flashcards</button></div>
      </div>
      <div class="card"><h3>${ic('trophy')}Your Rank &amp; Practice Tests</h3>
        <div class="row"><span class="lvbadge">${L.n}</span><div><b style="font-size:18px">${esc(L.name)}</b><div class="small muted">${P.xp||0} XP · ${streak()} day streak</div></div></div>
        <div class="bar xpbar" style="margin:12px 0 4px"><i data-w="${Math.round(100*((P.xp||0)-L.from)/Math.max(1,L.to-L.from))}"></i></div>
        <div class="small dim">${Math.max(0, L.to - (P.xp || 0))} XP to level ${L.n + 1} · Earn XP from notes (+20), CLI steps (+10), flashcards (+5), objective tests (+50), and labs (+80).</div>
        <table style="margin-top:14px">
          <tr><td>Practice Test 1 (30 Scenario Qs)</td><td><b>${pt('P1')}</b></td></tr>
          <tr><td>Practice Test 2 (30 Deep-Dive Qs)</td><td><b>${pt('P2')}</b></td></tr>
          <tr><td>Comprehensive Mastery Test (50 Qs)</td><td><b>${pt('P3')}</b></td></tr>
        </table>
      </div>
    </div>
  </div>`;
  $('#hcont').onclick = () => go('learn', next ? { mod:next.id, tab: !P.mod[next.id] ? 'overview' : hoFrac(next.id) < 1 ? 'hands' : 'test' } : undefined);
  $('#hviz').onclick = () => go('viz');
  $('#hpt').onclick = () => go('exam');
  $('#hmap').onclick = () => go('learn');
  $('#hcards').onclick = () => go('cards');
  $('#hlab').onclick = () => go('labs', { open:'L1', mode:'guided' });
}

// ---------------------------------------------------------------- COURSE & OBJECTIVES
function segs(id){
  const t = P.ot[id] || {};
  return `<div class="segs"><span class="${P.mod[id]?'on':''}">${ic('book')}Read</span><span class="${hoFrac(id)===1?'on':hoFrac(id)>0?'half':''}">${ic('term')}${hoDone(id)}/${hoSteps(id)}</span><span class="${t.passed?'on':t.best!=null?'half':''}">${ic('check')}${t.best!=null?t.best+'%':'Test'}</span></div>`;
}
let lq = null, ho = null;

function viewLearn(arg){
  arg = arg || {};
  if (arg.mod) return viewModule(arg.mod, arg.tab || 'overview');
  if (arg.domain) return startTest({ kind:'domain', d:arg.domain });
  const cp = coursePct(), L = lvl(P.xp), next = MODS.find(m => !objDone(m.id));
  $('#main').innerHTML = `<div class="view">
    <div class="coursehero"><div class="blob b1"></div><div class="blob b2"></div>
      <div class="row" style="gap:24px;align-items:center;flex-wrap:wrap">
        ${ringSvg(cp, 126, 11, 'rg', cp + '%')}
        <div style="flex:1;min-width:260px"><div class="eyebrow">Structured Learning Path</div><h1 style="margin:4px 0 6px">NVIDIA InfiniBand Curriculum</h1>
          <p class="muted" style="margin:0">16 objectives across 4 domains. Each objective combines concise <b>study notes &amp; tables</b>, a <b>live hands-on terminal</b> with guided commands + ordering drills, and an <b>objective test</b> (80% pass mark).</p>
          <div class="row" style="margin-top:14px">${next ? `<button class="btn pri" id="ccont">${ic('play')}${cp?'Continue':'Start'}: ${esc(next.id + ' ' + next.title)}</button>` : `<span class="pill g">${ic('trophy')}All 16 Objectives Mastered!</span>`}<button class="btn" id="cpt">${ic('timer')}Practice Tests</button></div>
        </div>
        <div class="lvcard"><div class="row"><span class="lvbadge">${L.n}</span><div><b>${esc(L.name)}</b><div class="small muted"><span data-count="${P.xp||0}">0</span> XP</div></div></div>
          <div class="bar xpbar" style="margin-top:10px"><i data-w="${Math.round(100*((P.xp||0)-L.from)/Math.max(1,L.to-L.from))}"></i></div>
          <div class="small dim" style="margin-top:6px">${Math.max(0, L.to - (P.xp||0))} XP to Level ${L.n+1} · ${streak()}d streak</div>
        </div>
      </div>
    </div>
    ${[1,2,3,4].map(d => {
      const ms = MODS.filter(m => m.d === d), dp = domPct(d), dt = P.dt[d] || {};
      return `<section class="domain ${DCOL[d]}">
        <div class="dhead"><div class="dnum">${d}</div><div style="flex:1"><div class="eyebrow">Domain ${d} · ${DOMAINS[d].w}% weight</div><h2>${esc(DOMAINS[d].name)}</h2><div class="bar dbar"><i data-w="${dp}"></i></div></div>
          <div class="dside">${ringSvg(dp, 56, 5.5, 'rg', dp + '%')}<button class="btn sm ${dt.passed?'':'pri'}" data-dt="${d}">${dt.passed ? '✓ Domain Test ' + dt.best + '%' : ic('target') + 'Domain Test'}</button></div></div>
        <div class="objgrid stagger">${ms.map(m => { const p = objPct(m.id); return `<button class="objcard ${p===100?'done':''}" data-m="${m.id}"><div class="row"><span class="oid">${m.id}</span><span class="spacer"></span>${ringSvg(p, 40, 5, p===100?'rgok':'rg', p===100?'✓':p+'%')}</div><div class="otitle">${esc(m.title)}</div>${segs(m.id)}</button>`; }).join('')}</div>
      </section>`;
    }).join('')}
  </div>`;
  $$('[data-m]').forEach(b => b.onclick = () => go('learn', { mod:b.dataset.m }));
  $$('[data-dt]').forEach(b => b.onclick = () => go('learn', { domain:+b.dataset.dt }));
  if ($('#ccont')) $('#ccont').onclick = () => go('learn', { mod:next.id, tab: !P.mod[next.id] ? 'overview' : hoFrac(next.id) < 1 ? 'hands' : 'test' });
  $('#cpt').onclick = () => go('exam');
}

function cmdTable(id){
  const H = HO[id]; if (!H || !H.steps) return '';
  return `<h2 class="sech">${ic('term')}Commands You Will Practice</h2><div class="cmdtable">${H.steps.map(s => `<div class="cmdrow"><div class="cc"><code>${esc(s.c)}</code><span class="acts"><button data-cp="${esc(s.c)}" title="Copy">${ic('copy')}</button></span></div><div class="cd">${esc(s.d)}</div></div>`).join('')}</div>`;
}

function enhanceCode(root){
  $$('pre', root).forEach(pre => {
    const wrap = document.createElement('div'); wrap.className = 'codebox'; pre.parentNode.insertBefore(wrap, pre); wrap.appendChild(pre);
    const acts = document.createElement('div'); acts.className = 'acts';
    acts.innerHTML = '<button data-a="cp">Copy</button><button data-a="sb">Try in Sandbox</button>';
    wrap.appendChild(acts);
    const txt = pre.innerText;
    $('[data-a=cp]', acts).onclick = () => copy(txt);
    $('[data-a=sb]', acts).onclick = () => {
      const first = txt.split('\n').map(l => l.replace(/\s+#.*$/, '').trim()).find(l => l && !l.startsWith('#') && !/^\d\./.test(l));
      go('sandbox', { prefill: first || '' });
    };
  });
}

function viewModule(id, tab){
  const mi = MODS.findIndex(m => m.id === id), m = MODS[mi], d = m.d, H = HO[id] || {};
  const tabs = [['overview','book','Overview', P.mod[id]], ['hands','term','Hands-On', hoFrac(id) === 1], ['test','check','Objective Test', (P.ot[id] || {}).passed]];
  const prevM = MODS[mi - 1], nextM = MODS[mi + 1];
  const labsHere = LABS.filter(l => l.d === id);
  $('#main').innerHTML = `<div class="view ${tab === 'hands' ? 'wide' : ''}">
    <div class="modhead ${DCOL[d]}"><div class="row small"><a href="#" id="mback">${ic('back')}Course Map</a><span class="dim">/</span><span>Domain ${d} · ${esc(DOMAINS[d].name)}</span><span class="spacer"></span>${prevM ? `<button class="btn ghost sm" id="mprev">${ic('back')}${prevM.id}</button>` : ''}${nextM ? `<button class="btn ghost sm" id="mnext">${nextM.id} ${ic('arrow')}</button>` : ''}</div>
      <div class="row" style="margin-top:8px;align-items:center;gap:14px"><span class="bigid">${id}</span><h1 style="margin:0;flex:1">${esc(m.title)}</h1>${ringSvg(objPct(id), 56, 6, objPct(id) === 100 ? 'rgok' : 'rg', objPct(id) + '%')}</div>
      <div class="mtabs">${tabs.map(([k, icn, lbl, done]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${ic(icn)}${lbl}${done ? '<span class="tick">✓</span>' : ''}</button>`).join('')}</div>
    </div><div id="mbody"></div></div>`;
  $('#mback').onclick = e => { e.preventDefault(); go('learn'); };
  if ($('#mprev')) $('#mprev').onclick = () => go('learn', { mod:prevM.id });
  if ($('#mnext')) $('#mnext').onclick = () => go('learn', { mod:nextM.id });
  $$('[data-tab]').forEach(b => b.onclick = () => go('learn', { mod:id, tab:b.dataset.tab }));
  const body = $('#mbody');
  if (tab === 'overview'){
    body.innerHTML = `<div class="ovgrid">
      <div class="card lesson">${m.sections.map(s => `<h2 class="sech">${ic('spark')}${esc(s.h)}</h2>${s.html}`).join('')}${cmdTable(id)}</div>
      <aside class="ovside">
        <div class="card"><h3>${ic('target')}In This Objective</h3>
          <ol class="small muted" style="padding-left:18px;margin:0"><li>Study the notes &amp; tables</li><li>Complete ${hoSteps(id)} hands-on commands${H.order ? ' + ordering drill' : ''}</li><li>Pass the objective test (80%)</li></ol>
          <button class="btn pri" style="width:100%;margin-top:14px" id="mread">${P.mod[id] ? 'Go to Hands-On' : 'Mark as Read · +20 XP'} ${ic('arrow')}</button>
        </div>
        <div class="card"><h3>${ic('viz')}Interactive Visual Lab</h3><p class="small muted" style="margin:0 0 10px">Reinforce this topic with live interactive SVG diagrams &amp; calculators.</p><button class="btn sm" style="width:100%" id="moviz">Launch Visual Lab</button></div>
        ${labsHere.length ? `<div class="card"><h3>${ic('flask')}Related Labs</h3>${labsHere.map(l => `<a href="#" class="lablink" data-lab="${l.id}">${l.exam ? '<span class="pill g">Exam</span> ' : ''}${esc(l.title)}</a>`).join('')}</div>` : ''}
      </aside></div>`;
    enhanceCode(body);
    $$('[data-cp]', body).forEach(b => b.onclick = () => copy(b.dataset.cp));
    $$('[data-lab]', body).forEach(a => a.onclick = e => { e.preventDefault(); go('labs', { open:a.dataset.lab, mode:'guided' }); });
    $('#moviz').onclick = () => go('viz');
    $('#mread').onclick = e => { if (!P.mod[id]){ P.mod[id] = true; award(20, 'overview read', e.currentTarget); } go('learn', { mod:id, tab:'hands' }); };
  } else if (tab === 'hands') drawHands(id, body);
  else startTest({ kind:'obj', id }, body);
}

function drawHands(id, body){
  const H = HO[id] || {}, steps = H.steps || [];
  if (!ho || ho.id !== id){ const s = newShell(); ho = { id, c:s.c, sh:s.sh, ord:null }; }
  const doneSet = () => new Set(P.ho[id] || []);
  const orderHtml = H.order ? `<div class="card" style="margin:12px 0"><h3>${ic('layers')}${esc(H.order.title)}</h3><p class="small muted" style="margin-top:0">Click items in the exact correct sequence.</p><div id="ordlist"></div></div>` : '';
  body.innerHTML = `<div class="hogrid"><div class="hopanel"><div class="hotop"><p class="small" style="margin:0 0 10px">${esc(H.intro || '')}</p><div class="row small"><b id="hocount"></b><span class="spacer"></span><button class="btn ghost sm" id="horeset">Reset terminal</button></div><div class="bar" style="margin-top:8px"><i id="hobar" style="width:0"></i></div></div><div class="hoscroll"><div id="hosteps"></div>${orderHtml}</div></div><div id="hoterm" style="min-height:0"></div></div>`;
  const T = makeTerm($('#hoterm'), ho.sh, {
    title: 'hands-on · objective ' + id,
    banner: 'Simulated InfiniBand fabric ready for Objective ' + id + '. Click "Type it" or type commands directly.\nEach step auto-validates when executed.',
    onCmd: (line, out) => check(line, out)
  });
  ho.T = T;
  function check(line, out){
    const ds = doneSet(); let changed = -1;
    const bad = /command not found|usage:|No such file/i.test(String(out || '').split('\n')[0]);
    const nextIdx = steps.findIndex((_, i) => !ds.has(i));
    if (nextIdx >= 0 && line != null && !bad){
      const s = steps[nextIdx];
      const nLine = norm(line).replace(/^sudo\s+/, ''), nCmd = norm(s.c).replace(/^sudo\s+/, '');
      if (nLine === nCmd || nLine.startsWith(nCmd.split(' ').slice(0, 2).join(' '))) changed = nextIdx;
    }
    if (changed >= 0){
      ds.add(changed); P.ho[id] = [...ds]; persist();
      draw(changed);
      award(10, 'step ' + (changed + 1), $(`[data-st="${changed}"]`));
      if (ds.size === steps.length){
        setTimeout(() => { confetti(); toast('Hands-on steps complete!', 'trophy'); award(30, 'hands-on complete', $('#hocount')); }, 450);
      }
    }
  }
  function draw(just){
    const ds = doneSet(), firstOpen = steps.findIndex((_, i) => !ds.has(i));
    $('#hocount').textContent = ds.size + ' of ' + steps.length + ' steps done';
    $('#hobar').style.width = (steps.length ? Math.round(100 * ds.size / steps.length) : 100) + '%';
    $('#hosteps').innerHTML = steps.map((s, i) => {
      const dn = ds.has(i), curSt = i === firstOpen;
      return `<div class="hostep ${dn?'done':''} ${curSt?'cur':''} ${just===i?'justdone':''}" data-st="${i}"><div class="hn">${dn ? '✓' : i + 1}</div><div class="hb"><div class="hc"><code>${esc(s.c)}</code></div><div class="hd">${esc(s.d)}</div>${curSt || !dn ? `<div class="ha"><button class="btn sm ${curSt?'pri':''}" data-type="${i}">${ic('play')}Type it</button><button class="btn ghost sm" data-cpy="${i}">${ic('copy')}Copy</button></div>` : ''}</div></div>`;
    }).join('') + (ds.size === steps.length ? `<div class="note ok" style="margin:10px 0">All commands done! <a href="#" id="gotest">Take the Objective Test →</a></div>` : '');
    $$('[data-type]').forEach(b => b.onclick = () => typeInto(T, steps[+b.dataset.type].c));
    $$('[data-cpy]').forEach(b => b.onclick = () => copy(steps[+b.dataset.cpy].c));
    if ($('#gotest')) $('#gotest').onclick = e => { e.preventDefault(); go('learn', { mod:id, tab:'test' }); };
    const el = $('.hostep.cur'); if (el && just != null) scrollInBox(el, $('.hoscroll'));
  }
  function drawOrder(){
    if (!H.order) return;
    const box = $('#ordlist'), items = H.order.items;
    if (P.ord[id]){ box.innerHTML = items.map((t, i) => `<div class="orditem ok"><span class="on">${i + 1}</span>${esc(t)}</div>`).join('') + '<div class="note ok" style="margin-top:8px">Correct order mastered! ✓</div>'; return; }
    if (!ho.ord) ho.ord = { list: shuffle(items.map((_, i) => i)), got: 0 };
    box.innerHTML = ho.ord.list.map(k => `<button class="orditem ${k < ho.ord.got ? 'ok' : ''}" data-k="${k}" ${k < ho.ord.got ? 'disabled' : ''}><span class="on">${k < ho.ord.got ? k + 1 : '?'}</span>${esc(items[k])}</button>`).join('');
    $$('[data-k]', box).forEach(b => b.onclick = () => {
      const k = +b.dataset.k;
      if (k === ho.ord.got){
        ho.ord.got++;
        if (ho.ord.got === items.length){ P.ord[id] = true; persist(); award(30, 'ordering activity', b); confetti(); }
        drawOrder();
      } else { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); }
    });
  }
  $('#horeset').onclick = () => { ho = null; go('learn', { mod:id, tab:'hands' }); };
  draw(); drawOrder(); T.focus();
}

// ---------------------------------------------------------------- VISUAL LAB
function viewViz(){
  window.VIZLAB.render($('#main'), esc, ic);
}

// ---------------------------------------------------------------- FLASHCARDS
let fcState = { dom:0, list:CARDS.slice(), i:0, flipped:false };
function viewCards(){
  const mastered = Object.values(P.fc).filter(Boolean).length;
  const list = fcState.list;
  const card = list[fcState.i] || list[0];
  const cardIdx = CARDS.indexOf(card);
  $('#main').innerHTML = `<div class="view">
    <div class="hdr"><div><div class="eyebrow">Active Recall</div><h1>InfiniBand Flashcards</h1><p>${CARDS.length} high-yield study cards covering speeds, layers, RDMA verbs, PKeys, routing, QoS math, UFM, MLNX-OS, and BER thresholds. Click the card or press <span class="kbd">Space</span> to flip.</p></div>
      <span class="pill g">${mastered} / ${CARDS.length} mastered</span></div>
    <div class="row" style="margin-bottom:18px">
      <div class="chips" id="fcfilt">
        <button data-d="0" class="${fcState.dom===0?'on':''}">All (${CARDS.length})</button>
        ${[1,2,3,4].map(d => `<button data-d="${d}" class="${fcState.dom===d?'on':''}">Domain ${d}</button>`).join('')}
        <button data-d="-1" class="${fcState.dom===-1?'on':''}">Need Review</button>
      </div>
      <span class="spacer"></span>
      <button class="btn sm" id="fcshuf">Shuffle Deck</button>
    </div>
    ${!list.length ? `<div class="card" style="text-align:center;padding:34px"><h2>All cards mastered!</h2><button class="btn pri" id="fcall">Show All Cards</button></div>` : `
    <div class="fcwrap">
      <div class="row small muted" style="margin-bottom:10px;justify-content:space-between">
        <span>Card <b>${fcState.i + 1}</b> of ${list.length} · Domain ${card.d}</span>
        <span>${P.fc[cardIdx] ? '<span class="pill g">✓ Mastered</span>' : '<span class="pill">Studying</span>'}</span>
      </div>
      <div class="fccard ${fcState.flipped?'flip':''}" id="fccard">
        <div class="fcface"><span class="pill p">Question · Domain ${card.d}</span><div class="fcq">${esc(card.q)}</div><div class="small dim">Click or press Space to reveal answer</div></div>
        <div class="fcface back"><span class="pill g">Answer</span><div class="fca">${esc(card.a)}</div><div class="small dim" style="margin-top:16px">Click to flip back</div></div>
      </div>
      <div class="row" style="justify-content:center;margin-top:18px;gap:12px">
        <button class="btn" id="fcprev">${ic('back')}Prev</button>
        <button class="btn" id="fcagain">Review Again</button>
        <button class="btn pri" id="fcgot">${ic('check')}Got It! (+5 XP)</button>
        <button class="btn" id="fcnext">Next ${ic('arrow')}</button>
      </div>
    </div>`}
  </div>`;

  $$('#fcfilt button').forEach(b => b.onclick = () => {
    fcState.dom = +b.dataset.d; fcState.i = 0; fcState.flipped = false;
    fcState.list = fcState.dom === 0 ? CARDS.slice() : fcState.dom === -1 ? CARDS.filter((_, idx) => !P.fc[idx]) : CARDS.filter(c => c.d === fcState.dom);
    viewCards();
  });
  $('#fcshuf').onclick = () => { fcState.list = shuffle(fcState.list); fcState.i = 0; fcState.flipped = false; viewCards(); };
  if ($('#fcall')) $('#fcall').onclick = () => { fcState.dom = 0; fcState.list = CARDS.slice(); fcState.i = 0; viewCards(); };
  if ($('#fccard')){
    $('#fccard').onclick = () => { fcState.flipped = !fcState.flipped; $('#fccard').classList.toggle('flip', fcState.flipped); };
    $('#fcprev').onclick = () => { fcState.i = (fcState.i - 1 + list.length) % list.length; fcState.flipped = false; viewCards(); };
    $('#fcnext').onclick = () => { fcState.i = (fcState.i + 1) % list.length; fcState.flipped = false; viewCards(); };
    $('#fcagain').onclick = () => { P.fc[cardIdx] = false; persist(); fcState.i = (fcState.i + 1) % list.length; fcState.flipped = false; viewCards(); };
    $('#fcgot').onclick = e => {
      const first = !P.fc[cardIdx]; P.fc[cardIdx] = true; persist();
      if (first) award(5, 'flashcard', e.currentTarget);
      fcState.i = (fcState.i + 1) % list.length; fcState.flipped = false; viewCards();
    };
    keyHandler = e => {
      if (e.code === 'Space'){ e.preventDefault(); $('#fccard').click(); }
      else if (e.key === 'ArrowRight') $('#fcnext').click();
      else if (e.key === 'ArrowLeft') $('#fcprev').click();
    };
  }
}

// ---------------------------------------------------------------- SHARED QUESTION HELPERS
function shortX(x){
  const s = String(x || '').match(/[^]+?(?:[.!?](?=\s|$)|$)/g) || [];
  let out = ''; for (const p of s){ if (out && (out + p).length > 210) break; out += p; }
  return out.trim();
}
function whyPick(q, pick){
  const w = q.why && q.why.find(x => x[0] === pick);
  return w ? `<div class="whypick"><b>Why "${esc(w[0])}" is wrong:</b> ${esc(w[1])}</div>` : '';
}
function reviewHtml(items, title){
  const wrong = items.filter(x => !x.ok).length;
  return `<div class="revhead"><h3 style="margin:0">${esc(title || 'Answers & Explanations')}</h3><span class="spacer"></span><div class="chips revf"><button data-rf="all" class="on">All (${items.length})</button><button data-rf="wrong">Wrong (${wrong})</button><button data-rf="right">Correct (${items.length - wrong})</button></div></div>
  <div class="revlist stagger">${items.map((x, k) => {
    const m = modById(x.q.o);
    return `<div class="card revcard ${x.ok?'ok':'no'}" data-ok="${x.ok?1:0}"><div class="row small"><span class="revn ${x.ok?'y':'n'}">${x.ok?'✓':'✕'}</span><b>Question ${k + 1}</b><span class="pill b">${x.q.o}${m ? ' · ' + esc(m.title) : ''}</span></div>
      <div class="revq">${esc(x.q.q)}</div>
      ${x.ok ? `<div class="revline ok"><span>Your answer</span><b>${esc(x.yours)}</b></div>` : `<div class="revline no"><span>Your answer</span><b>${x.yours == null ? '(not answered)' : esc(x.yours)}</b></div><div class="revline ok"><span>Correct</span><b>${esc(x.q.ans)}</b></div>`}
      <div class="revx"><b>Explanation:</b> ${esc(x.q.x || '')}</div>
      ${x.q.why ? `<div class="revwhy"><b>Why the other options are wrong</b><ul>${x.q.why.map(([w, r]) => `<li${x.yours === w ? ' class="mine"' : ''}><span>${esc(w)}</span>${esc(r)}</li>`).join('')}</ul></div>` : ''}
    </div>`;
  }).join('')}</div>`;
}
function reviewWire(root){
  $$('.revf button', root).forEach(b => b.onclick = () => {
    $$('.revf button', root).forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.rf;
    $$('.revcard', root).forEach(c => { c.style.display = f === 'all' || (f === 'wrong' && c.dataset.ok === '0') || (f === 'right' && c.dataset.ok === '1') ? '' : 'none'; });
  });
}

// ---------------------------------------------------------------- OBJECTIVE & DOMAIN TESTS
function startTest(o, body){
  let pool, title;
  if (o.kind === 'obj'){ pool = shuffle(Q.filter(q => q.o === o.id)).slice(0, 8); title = 'Objective ' + o.id + ' Test'; }
  else { pool = shuffle(Q.filter(q => q.d === o.d)).slice(0, 15); title = 'Domain ' + o.d + ' Test · ' + DOMAINS[o.d].name; }
  if (!body){
    $('#main').innerHTML = `<div class="view" style="max-width:900px"><div class="modhead ${DCOL[o.d]}"><div class="row small"><a href="#" id="mback">${ic('back')}Course Map</a></div><h1 style="margin:10px 0 4px">${esc(title)}</h1><p class="muted" style="margin:0">${pool.length} questions from Domain ${o.d}. Pass mark: 80%.</p></div><div id="mbody"></div></div>`;
    $('#mback').onclick = e => { e.preventDefault(); go('learn'); };
    body = $('#mbody');
  }
  lq = { o, list:pool, i:0, right:0, answered:false, order:null, title, res:[], picks:[] };
  drawTQ(body);
}
function drawTQ(body){
  if (lq.i >= lq.list.length) return testEnd(body);
  const q = lq.list[lq.i];
  if (!lq.order) lq.order = shuffle([q.ans].concat(q.wrong));
  body.innerHTML = `<div class="card" style="max-width:900px"><div class="row"><span class="pill p">${esc(lq.title)}</span><span class="spacer"></span><span class="small muted">Question <b>${lq.i + 1}</b> of ${lq.list.length}</span></div>
    <div class="qdots">${lq.list.map((_, k) => `<i class="${k < lq.i ? (lq.res[k] ? 'y' : 'n') : k === lq.i ? 'c' : ''}"></i>`).join('')}</div>
    <div class="q">${esc(q.q)}</div>
    <div class="opts">${lq.order.map((t, i) => `<button class="opt" data-i="${i}"><span class="k">${'ABCD'[i]}</span><span>${esc(t)}</span></button>`).join('')}</div>
    <div id="texp"></div>
    <div class="lfoot"><span class="small dim">Keys <span class="kbd">1</span>–<span class="kbd">4</span> · <span class="kbd">Enter</span> next</span><button class="btn pri" id="tnext" disabled>${lq.i === lq.list.length - 1 ? 'Finish' : 'Next'} ${ic('arrow')}</button></div></div>`;
  const pick = i => {
    if (lq.answered) return;
    lq.answered = true;
    const ok = lq.order[i] === q.ans;
    if (ok) lq.right++;
    lq.res[lq.i] = ok; lq.picks[lq.i] = lq.order[i];
    recordQ(q.id, ok); persist();
    $$('.opt', body).forEach((b, k) => { b.disabled = true; if (lq.order[k] === q.ans) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); });
    $('#texp').innerHTML = `<div class="explain"><b class="${ok?'ok':'no'}">${ok?'Correct!':'Not quite.'}</b> ${esc(q.x || '')}${ok ? '' : whyPick(q, lq.order[i])}</div>`;
    if (ok){ P.xp = (P.xp || 0) + 5; persist(); }
    $('#tnext').disabled = false; $('#tnext').focus();
  };
  $$('.opt', body).forEach(b => b.onclick = () => pick(+b.dataset.i));
  $('#tnext').onclick = () => { lq.i++; lq.answered = false; lq.order = null; drawTQ(body); };
  keyHandler = e => { if (/^[1-4]$/.test(e.key)) pick(+e.key - 1); if (e.key === 'Enter' && lq.answered){ e.preventDefault(); $('#tnext').click(); } };
}
function testEnd(body){
  const n = lq.list.length, pct = n ? Math.round(100 * lq.right / n) : 0, pass = pct >= 80, o = lq.o;
  let first = false;
  if (o.kind === 'obj'){ const t = P.ot[o.id] || {}; first = pass && !t.passed; t.best = Math.max(t.best || 0, pct); if (pass) t.passed = true; P.ot[o.id] = t; }
  else { const t = P.dt[o.d] || {}; first = pass && !t.passed; t.best = Math.max(t.best || 0, pct); if (pass) t.passed = true; P.dt[o.d] = t; }
  persist();
  const mi = o.kind === 'obj' ? MODS.findIndex(m => m.id === o.id) : -1, nextM = mi >= 0 ? MODS[mi + 1] : null;
  const domEnd = o.kind === 'obj' && (!nextM || nextM.d !== modById(o.id).d);
  body.innerHTML = `<div class="card resultcard ${pass?'pass':'fail'}"><div class="medal">${pass ? ic('trophy') : ic('target')}</div><h2>${pass ? 'Passed!' : 'Below 80% — Review and Retry'}</h2>
    <div style="display:flex;justify-content:center;margin:10px 0">${ringSvg(pct, 124, 11, pass ? 'rgok' : 'rg', pct + '%')}</div><p class="muted">${lq.right} of ${n} correct · pass mark 80%</p>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="tretry">Retry</button>${o.kind === 'obj' ? '<button class="btn" id="tov">Review Overview</button>' : ''}${domEnd ? `<button class="btn pri" id="tdom">${ic('target')}Domain ${modById(o.id).d} Test</button>` : ''}${nextM ? `<button class="btn pri" id="tnextm">Next: ${esc(nextM.id)} ${ic('arrow')}</button>` : '<button class="btn pri" id="tcourse">Course Map</button>'}</div></div>
    <div style="margin-top:20px">${reviewHtml(lq.list.map((q, k) => ({ q, ok: !!lq.res[k], yours: lq.picks[k] })))}</div>`;
  reviewWire(body); enhance(body);
  if (pass){ confetti(); if (first) award(o.kind === 'obj' ? 50 : 120, o.kind === 'obj' ? 'objective passed' : 'domain passed', $('.medal', body)); }
  $('#tretry').onclick = () => { if (o.kind === 'obj') go('learn', { mod:o.id, tab:'test' }); else go('learn', { domain:o.d }); };
  if ($('#tov')) $('#tov').onclick = () => go('learn', { mod:o.id, tab:'overview' });
  if ($('#tdom')) $('#tdom').onclick = () => go('learn', { domain:modById(o.id).d });
  if ($('#tnextm')) $('#tnextm').onclick = () => go('learn', { mod:nextM.id });
  if ($('#tcourse')) $('#tcourse').onclick = () => go('learn');
  keyHandler = null;
}

// ---------------------------------------------------------------- LABS (GUIDED & CHALLENGE)
let lab = null;
function chalState(L, c){
  const C = window.CHALQ && window.CHALQ[L.id]; if (!C) return null;
  const ck = L.checks.map(([, f]) => { try { return !!f(c); } catch(e){ return false; } });
  return { C, done: C.q.map(([, idx]) => idx.every(i => ck[i])) };
}
function chalSteps(L, i){
  const A = window.CHALANS && window.CHALANS[L.id], s = A && A[i]; if (!s) return '';
  return `<ol class="chsteps">${s.map(x => `<li><code>${esc(x)}</code></li>`).join('')}</ol>`;
}
function chalHtml(L, c, prev, showAns){
  const s = chalState(L, c);
  if (!s) return `<p class="small">${esc(L.brief)}</p>`;
  const n = s.done.filter(Boolean).length;
  return `<p class="small" style="margin-top:0">${esc(s.C.ctx)}</p><div class="chalsum"><b>${n} of ${s.done.length} done</b><span class="small dim">Auto-checked after every command</span></div>` +
    s.C.q.map(([t], i) => `<div class="chalq ${s.done[i]?'ok':''}"><div class="chn">Challenge Task ${i + 1}</div><div class="cht">${esc(t)}</div><div class="chs">${s.done[i] ? '✓ Done' : 'Pending'}</div>${showAns ? `<details class="chans"><summary>Show answer</summary>${chalSteps(L, i)}</details>` : ''}</div>`).join('') +
    (n === s.done.length ? '<div class="note ok" style="margin-top:10px"><b>All challenge tasks complete!</b></div>' : '');
}

function viewLabs(arg){
  if (arg && arg.open) return startLab(arg.open, arg.mode || 'guided');
  const card = l => {
    const st = P.labs[l.id] || {};
    return `<div class="card hov labcard ${l.exam?'exam':''}"><div class="row">${l.exam ? `<span class="pill g">${ic('target')}${esc(l.tag)}</span>` : '<span class="pill">Practice Lab</span>'}<span class="spacer"></span>${st.passed ? '<span class="pill g">✓ Passed</span>' : st.best != null ? `<span class="pill a">Best ${st.best}%</span>` : ''}</div>
      <h3>${esc(l.title)}</h3>
      <div class="meta"><span>${ic('clock')}${l.time} min</span><span>${ic('layers')}Obj ${l.d}</span><span>${ic('check')}${l.checks.length} checks</span></div>
      <p class="muted small" style="margin:0;flex:1">${esc(l.brief)}</p>
      <div class="row" style="margin-top:8px"><button class="btn pri sm" data-g="${l.id}">${ic('play')}Guided</button><button class="btn sm" data-c="${l.id}">${ic('timer')}Challenge</button></div></div>`;
  };
  $('#main').innerHTML = `<div class="view"><div class="hdr"><div><div class="eyebrow">Hands-On Simulation</div><h1>Interactive InfiniBand Labs</h1>
    <p>Each lab boots a live simulated 2-Spine / 2-Leaf InfiniBand fabric (<code>ubuntu1</code>–<code>ubuntu3</code>, <code>gpu01</code>–<code>gpu02</code>, <code>storage01</code> + <code>LEAF01-IS5022</code>, <code>LEAF02-IS5030</code>, <code>SPINE01-SX6036</code>, <code>SPINE02-SX6790</code>) with OpenSM, PKeys, LFTs, QoS, mlxlink BER, and MLNX-OS CLI.</p></div></div>
    <div class="note"><b>Guided Mode</b> walks you step-by-step with clickable command hints. <b>Challenge Mode</b> starts a countdown timer with no hints and grades the live end-state like a real certification lab.</div>
    <h2 style="font-size:19px;margin:22px 0 12px">Exam-Style Lab Challenges</h2><div class="grid g3 stagger">${LABS.filter(l => l.exam).map(card).join('')}</div>
    <h2 style="font-size:19px;margin:26px 0 12px">Additional Deep-Dive Practice Labs</h2><div class="grid g3 stagger">${LABS.filter(l => !l.exam).map(card).join('')}</div></div>`;
  $$('[data-g]').forEach(b => b.onclick = () => startLab(b.dataset.g, 'guided'));
  $$('[data-c]').forEach(b => b.onclick = () => startLab(b.dataset.c, 'challenge'));
}

function startLab(id, mode){
  const L = LABS.find(l => l.id === id);
  const { c, sh } = newShell(L.setup);
  if (lab && lab.timer) clearInterval(lab.timer);
  lab = { L, c, sh, mode, ti:0, shown:{}, end: Date.now() + L.time * 60000, tab:'tasks', celebrated:false };
  $('#main').innerHTML = `<div class="view wide"><div class="labview">
    <div class="labpanel"><div class="top"><div class="row"><button class="btn ghost sm" id="lback">${ic('back')}Labs</button><span class="spacer"></span>${mode === 'challenge' ? `<span class="timer" id="ltimer">${ic('timer')}<span>--:--</span></span>` : '<span class="pill p">Guided Mode</span>'}</div>
      <h3 style="margin:10px 0 4px;font-size:17.5px">${esc(L.title)}</h3><div class="small muted">${L.exam ? esc(L.tag) + ' · ' : ''}Objective ${L.d} · ${L.time} min</div>
      <div class="tabs" style="margin-top:10px"><button data-t="tasks" class="on">${mode==='guided'?'Tasks':'Scenario'}</button><button data-t="checks">Check</button>${L.exam ? '<button data-t="walk">Walkthrough</button>' : ''}</div>
      ${mode === 'guided' ? '<div class="bar" style="margin-top:10px"><i id="lprog" style="width:0"></i></div>' : ''}</div>
      <div class="body" id="lpbody"></div>
      <div class="bot"><button class="btn pri sm" id="lcheck">${ic('check')}Check My Work</button><button class="btn sm" id="lreset">Reset Lab</button>${mode === 'challenge' ? '<button class="btn ghost sm" id="lguided">Switch to Guided</button>' : ''}</div></div>
    <div id="lterm" style="min-height:0"></div></div></div>`;

  const T = makeTerm($('#lterm'), sh, {
    title: 'root@ubuntu1 — ' + L.title,
    banner: 'InfiniBand lab fabric booted. ' + (mode === 'guided' ? 'Follow the tasks on the left; click "Show hint" to fill commands.' : 'Solve the scenario, then click "Check My Work".') + '\nType "help" for all simulated commands. Use "vi <file>" to edit OpenSM configs.',
    onCmd: () => advance()
  });

  const draw = justDone => {
    const b = $('#lpbody');
    $$('.tabs button').forEach(x => x.classList.toggle('on', x.dataset.t === lab.tab));
    const pg = $('#lprog'); if (pg) pg.style.width = Math.round(100 * lab.ti / L.tasks.length) + '%';
    if (lab.tab === 'walk'){ b.innerHTML = `<div class="prose small">${DOCS.labwalk[L.exam - 1].html}</div>`; enhanceCode(b); return; }
    if (lab.tab === 'checks'){
      const res = L.checks.map(([t, f]) => { let ok = false; try { ok = !!f(c); } catch(e){} return [t, ok]; });
      const n = res.filter(r => r[1]).length, pct = Math.round(100 * n / res.length);
      b.innerHTML = `<div class="row" style="gap:16px">${ringSvg(pct, 112, 10, n === res.length ? 'rgok' : 'rg', pct + '%')}<div><b style="font-size:16px">${n} of ${res.length} checks pass</b><div class="small muted">Graded directly against the live simulated fabric state.</div></div></div>
        <div style="margin-top:12px">${res.map(([t, ok]) => `<div class="check"><span class="s ${ok?'y':'n'}">${ok?'✓':'✕'}</span><span>${esc(t)}</span></div>`).join('')}</div>` +
        (n === res.length ? `<div class="note ok" style="margin-top:14px"><b>Lab Passed! Key Takeaways:</b><ul>${L.learn.map(x => '<li>' + esc(x) + '</li>').join('')}</ul></div>` : '');
      rings(b);
      const st = P.labs[L.id] || {}; st.best = Math.max(st.best || 0, pct);
      if (pct === 100){
        const first = !st.passed; st.passed = true;
        if (!lab.celebrated){ lab.celebrated = true; confetti(); if (first) setTimeout(() => award(80, 'lab passed', b), 250); }
      }
      P.labs[L.id] = st; persist();
      return;
    }
    if (mode === 'challenge'){
      b.innerHTML = chalHtml(L, c, lab.cprev, true);
      const st = chalState(L, c);
      if (st){
        if (st.done.every(Boolean) && !(lab.cprev || []).every(Boolean)){
          const ps = P.labs[L.id] || {}, first = !ps.passed; ps.passed = true; ps.best = 100; P.labs[L.id] = ps; persist(); confetti();
          if (first) award(80, 'lab challenge passed', b);
        }
        lab.cprev = st.done;
      }
      return;
    }
    b.innerHTML = `<p class="small" style="margin-top:0">${esc(L.brief)}</p>` +
      L.tasks.map((t, i) => `<div class="task ${i===lab.ti?'cur':i<lab.ti?'done':''} ${justDone===i?'justdone':''}"><div class="tt"><span class="num">${i<lab.ti?'✓':i+1}</span><span>${esc(t.t)}</span></div>${i===lab.ti ? (lab.shown[i] ? `<div class="hints">${t.h.map(h => `<button data-h="${esc(h)}">${esc(h)}</button>`).join('')}</div>` : `<div style="margin-top:8px"><button class="btn ghost sm" data-show="${i}">${ic('spark')}Show hint</button></div>`) : ''}</div>`).join('') +
      (lab.ti >= L.tasks.length ? '<div class="note ok">All guided tasks complete! Click <b>Check My Work</b> to record your pass.</div>' : '');
    $$('[data-show]', b).forEach(x => x.onclick = () => { lab.shown[+x.dataset.show] = true; draw(); });
    $$('[data-h]', b).forEach(x => x.onclick = () => { const v = x.dataset.h; if (!v.startsWith('(')) T.set(v); });
    const curT = $('.task.cur', b); if (curT && justDone != null) scrollInBox(curT, b);
  };

  const advance = () => {
    let moved = -1;
    while (lab.ti < L.tasks.length){
      let ok = false; try { ok = !!L.tasks[lab.ti].ok(c); } catch(e){}
      if (ok){ moved = lab.ti; lab.ti++; } else break;
    }
    if (moved >= 0 || lab.tab === 'checks' || mode === 'challenge') draw(moved);
    if (moved >= 0 && lab.ti >= L.tasks.length && mode === 'guided') toast('All tasks complete! Click Check My Work', 'check');
  };

  draw();
  $$('.tabs button').forEach(x => x.onclick = () => { lab.tab = x.dataset.t; draw(); });
  $('#lcheck').onclick = () => { lab.tab = 'checks'; draw(); };
  $('#lreset').onclick = () => { if (confirm('Reset lab to starting state?')) startLab(id, mode); };
  $('#lback').onclick = () => { clearInterval(lab.timer); lab = null; go('labs'); };
  if ($('#lguided')) $('#lguided').onclick = () => startLab(id, 'guided');
  if (mode === 'challenge'){
    const tick = () => {
      const left = lab.end - Date.now(), t = $('#ltimer');
      if (!t){ clearInterval(lab.timer); return; }
      $('span', t).textContent = fmt(left);
      t.classList.toggle('low', left < 5 * 60000);
      if (left <= 0){ clearInterval(lab.timer); lab.tab = 'checks'; draw(); toast('Time up! Showing checks', 'timer'); }
    };
    tick(); lab.timer = setInterval(tick, 1000);
  }
  T.focus();
}

// ---------------------------------------------------------------- SANDBOX
let sbox = null;
function viewSandbox(arg){
  if (!sbox) sbox = newShell();
  $('#main').innerHTML = `<div class="view wide"><div class="labview" style="grid-template-columns:360px minmax(0,1fr)">
    <div class="labpanel"><div class="top"><div class="eyebrow">Free Practice</div><h3 style="margin:4px 0 0">InfiniBand Fabric Sandbox</h3><p class="small muted" style="margin:6px 0 10px">Explore any Linux IB, OpenSM, OFED, mlxlink, or MLNX-OS switch command freely, or load any lab fault scenario.</p>
      <select id="sbscen" class="search"><option value="">Clean Healthy Fabric</option>${LABS.map(l => `<option value="${l.id}">${esc(l.title)}</option>`).join('')}</select>
      <div class="row" style="margin-top:9px"><button class="btn pri sm" id="sbload">Load Scenario</button><button class="btn ghost sm" id="sbreset">Reset</button></div></div>
      <div class="body">${CHEAT.map(g => `<div class="small muted" style="margin:13px 0 5px;font-weight:800">${esc(g.g)}</div><div class="hints">${g.items.slice(0, 5).map(i => `<button data-h="${esc(i[0])}" title="${esc(i[1])}">${esc(i[0])}</button>`).join('')}</div>`).join('')}</div></div>
    <div id="sbterm" style="min-height:0"></div></div></div>`;
  const T = makeTerm($('#sbterm'), sbox.sh, {
    title: 'root@ubuntu1 — InfiniBand Fabric Sandbox',
    banner: 'Sandbox Fabric: ubuntu1 (SM), ubuntu2, ubuntu3, gpu01, gpu02, storage01 + LEAF01-IS5022, LEAF02-IS5030, SPINE01-SX6036, SPINE02-SX6790.\nTip: Run "ssh spine01" for MLNX-OS switch CLI, or "vi /etc/opensm/opensm.conf" to edit live configs.'
  });
  $$('[data-h]').forEach(x => x.onclick = () => T.set(x.dataset.h));
  $('#sbload').onclick = () => { const L = LABS.find(l => l.id === $('#sbscen').value); sbox = newShell(L ? L.setup : null); go('sandbox'); toast(L ? 'Loaded: ' + L.title : 'Clean fabric ready', 'server'); };
  $('#sbreset').onclick = () => { sbox = newShell(); go('sandbox'); toast('Sandbox reset', 'server'); };
  if (arg && arg.prefill) T.set(arg.prefill); else T.focus();
}

// ---------------------------------------------------------------- PRACTICE QUIZ
let qz = null;
function viewQuiz(arg){
  if (arg && arg.domain) return startQuiz({ src:'d' + arg.domain, n:10 });
  if (qz && !qz.done) return drawQuiz();
  const seen = Object.keys(P.qs).length;
  $('#main').innerHTML = `<div class="view"><div class="hdr"><div><div class="eyebrow">Instant-Feedback Drills</div><h1>Practice Quiz</h1><p>${Q.length} questions across all 16 InfiniBand objectives with detailed explanations and wrong-option analysis.</p></div></div>
    <div class="grid g2 stagger"><div class="card"><h3>Select Question Pool</h3>
      <div class="chips" id="qsrc"><button data-s="all" class="on">All Domains (${Q.length})</button>${[1,2,3,4].map(d => `<button data-s="d${d}">Domain ${d}</button>`).join('')}<button data-s="weak">Weak &amp; Unseen</button><button data-s="pt">Scenario Practice Sets (60)</button></div>
      <h3 style="margin-top:20px">Number of Questions</h3>
      <div class="chips" id="qn"><button data-n="10" class="on">10</button><button data-n="20">20</button><button data-n="40">40</button><button data-n="999">All</button></div>
      <div style="margin-top:22px"><button class="btn pri" id="qstart">Start Quiz ${ic('arrow')}</button></div>
    </div>
    <div class="card"><h3>Your Accuracy by Domain</h3>
      ${[1,2,3,4].map(d => { const a = accFor(q => q.d === d); return `<div style="margin:12px 0"><div class="row" style="justify-content:space-between"><span>${d}. ${esc(DOMAINS[d].name)}</span><b>${a == null ? '—' : a + '%'}</b></div><div class="bar" style="margin-top:6px"><i data-w="${a || 0}"></i></div></div>`; }).join('')}
      <div class="small dim">${seen} of ${Q.length} unique questions practiced so far.</div>
    </div></div></div>`;
  let src = 'all', n = 10;
  $$('#qsrc button').forEach(b => b.onclick = () => { $$('#qsrc button').forEach(x => x.classList.remove('on')); b.classList.add('on'); src = b.dataset.s; });
  $$('#qn button').forEach(b => b.onclick = () => { $$('#qn button').forEach(x => x.classList.remove('on')); b.classList.add('on'); n = +b.dataset.n; });
  $('#qstart').onclick = () => startQuiz({ src, n });
}
function startQuiz(o){
  let pool = Q;
  if (o.src[0] === 'd') pool = Q.filter(q => q.d === +o.src[1]);
  if (o.src === 'weak') pool = Q.filter(q => { const s = P.qs[q.id]; return !s || !s.last || s.r / s.t < .7; });
  if (o.src === 'pt') pool = Q.filter(q => q.set);
  if (o.src === 'retry') pool = Q.filter(q => o.ids.includes(q.id));
  if (!pool.length){ toast('No questions match that filter — try All Domains'); return; }
  qz = { list: shuffle(pool).slice(0, o.n), i:0, ans:[], order:null, done:false };
  drawQuiz();
}
function drawQuiz(){
  if (qz.i >= qz.list.length) return quizEnd();
  const q = qz.list[qz.i];
  if (!qz.order) qz.order = shuffle([q.ans].concat(q.wrong));
  const m = modById(q.o);
  $('#main').innerHTML = `<div class="view" style="max-width:880px"><div class="row"><span class="pill b">${q.o} · ${esc(m ? m.title : '')}</span>${q.set ? `<span class="pill a">Set ${q.set}</span>` : ''}<span class="spacer"></span><span class="muted small">Question <b>${qz.i + 1}</b> of ${qz.list.length}</span><button class="btn ghost sm" id="qquit">End Quiz</button></div>
    <div class="bar" style="margin:14px 0 18px"><i style="width:${Math.round(100 * (qz.i + 1) / qz.list.length)}%"></i></div>
    <div class="card"><div class="q">${esc(q.q)}</div><div class="opts">${qz.order.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div><div id="qexp"></div>
      <div class="lfoot"><span class="small dim">Keys <span class="kbd">1</span>–<span class="kbd">4</span> · <span class="kbd">Enter</span> next</span><button class="btn pri" id="qnext" disabled>${qz.i === qz.list.length - 1 ? 'See Results' : 'Next'} ${ic('arrow')}</button></div></div></div>`;
  const pick = i => {
    if (qz.ans[qz.i] != null) return;
    const ok = qz.order[i] === q.ans;
    qz.ans[qz.i] = { i, ok, t: qz.order[i] }; recordQ(q.id, ok); persist();
    $$('.opt').forEach((b, k) => { b.disabled = true; if (qz.order[k] === q.ans) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); });
    $('#qexp').innerHTML = `<div class="explain"><b class="${ok?'ok':'no'}">${ok?'Correct!':'Not quite.'}</b> ${esc(q.x || '')}${ok ? '' : whyPick(q, qz.order[i])}<div class="small dim" style="margin-top:6px">Study: <a href="#" id="qmod">${q.o} ${esc(m ? m.title : '')}</a></div></div>`;
    $('#qmod').onclick = e => { e.preventDefault(); qz.done = true; go('learn', { mod:m.id }); };
    $('#qnext').disabled = false; $('#qnext').focus();
  };
  $$('.opt').forEach(b => b.onclick = () => pick(+b.dataset.i));
  $('#qnext').onclick = () => { qz.i++; qz.order = null; drawQuiz(); };
  $('#qquit').onclick = () => { qz.list = qz.list.slice(0, qz.i + (qz.ans[qz.i] ? 1 : 0)); quizEnd(); };
  keyHandler = e => { if (/^[1-4]$/.test(e.key)) pick(+e.key - 1); if (e.key === 'Enter' && qz.ans[qz.i] != null){ e.preventDefault(); $('#qnext').click(); } };
}
function quizEnd(){
  qz.done = true;
  const n = qz.list.length, right = qz.ans.filter(a => a && a.ok).length, pct = n ? Math.round(100 * right / n) : 0;
  const missed = qz.list.filter((q, i) => !(qz.ans[i] && qz.ans[i].ok));
  $('#main').innerHTML = `<div class="view" style="max-width:920px"><div class="card" style="text-align:center;padding:28px"><div class="eyebrow">Quiz Complete</div>
    <div style="display:flex;justify-content:center;margin:12px 0">${ringSvg(pct, 120, 10, pct >= 80 ? 'rgok' : 'rg', pct + '%')}</div><div class="muted">${right} of ${n} correct</div>
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn pri" id="qagain">New Quiz</button>${missed.length ? `<button class="btn" id="qretry">Retry ${missed.length} Missed</button>` : ''}</div></div>
    <div style="margin-top:22px">${reviewHtml(qz.list.map((q, i) => { const a = qz.ans[i]; return { q, ok: !!(a && a.ok), yours: a ? a.t : null }; }))}</div></div>`;
  enhance($('#main')); reviewWire($('#main'));
  if (pct >= 80 && n >= 5) confetti();
  $('#qagain').onclick = () => { qz = null; go('quiz'); };
  if ($('#qretry')) $('#qretry').onclick = () => startQuiz({ src:'retry', ids:missed.map(q => q.id), n:999 });
}

// ---------------------------------------------------------------- PRACTICE TESTS & FULL EXAM
let ex = null;
const TESTS = {
  P1: { name:'Practice Test 1 (Scenarios)', min:60, n:30, desc:'30 scenario-based questions across all 4 InfiniBand domains with instant feedback and explanations.' },
  P2: { name:'Practice Test 2 (Deep Dive)', min:60, n:30, desc:'30 deep-dive troubleshooting, QoS, routing, PKey, and MLNX-OS questions with instant feedback.' },
  P3: { name:'Comprehensive Mastery Test', min:90, n:50, desc:'50 curated questions covering every single one of the 16 objectives from Fundamentals through Deep Dive.' },
  full: { name:'Full Exam Simulation', min:120, n:30, desc:'30 timed questions (no feedback until submission) + 3 hands-on InfiniBand lab challenges in 120 minutes, weighted 50/50.' }
};
function viewExam(){
  if (ex && !ex.done) return drawExam();
  if (ex && ex.done) return drawReport();
  const card = (k, tone, icon) => {
    const T = TESTS[k];
    const b = k === 'full' ? (P.exams.length ? Math.max(...P.exams.map(e => e.total)) + '%' : null) : (P.pts[k] != null ? P.pts[k] + '%' : null);
    return `<div class="card hov testpick tone-${tone}"><div class="row"><div class="ic">${ic(icon)}</div><span class="spacer"></span>${b ? `<span class="pill g">Best ${b}</span>` : '<span class="pill">Not taken</span>'}</div>
      <h3 style="margin:12px 0 4px">${T.name}</h3>
      <div class="meta"><span>${ic('clock')}${T.min} min</span><span>${ic('check')}${T.n} questions</span>${k === 'full' ? `<span>${ic('flask')}3 labs</span>` : ''}</div>
      <p class="muted small">${T.desc}</p><button class="btn ${k === 'full' ? 'pri' : ''}" data-start="${k}">${ic('play')}Start</button></div>`;
  };
  $('#main').innerHTML = `<div class="view" style="max-width:1100px"><div class="hdr"><div><div class="eyebrow">Assessment Center</div><h1>Practice Tests &amp; Full Exam Simulation</h1>
    <p>Practice tests provide immediate green/red feedback with short explanations as you answer. The <b>Full Exam Simulation</b> mimics a live certification exam with a 120-minute timer, zero hints, and 3 stateful InfiniBand lab challenges scored 50/50.</p></div></div>
    <div class="grid g2 stagger">${card('full','ok','trophy')}${card('P3','warn','target')}${card('P1','pri','target')}${card('P2','info','target')}</div>
    <div class="note ok" style="margin-top:18px">Aim for <b>80%+</b> across all 4 domains. Use the post-exam breakdown to jump straight into weak objectives.</div></div>`;
  $$('[data-start]').forEach(b => b.onclick = () => startExam(b.dataset.start));
}
function startExam(k){
  let list;
  if (k === 'P1' || k === 'P2') list = Q.filter(q => q.set === k);
  else if (k === 'P3') list = SAMPLE.slice();
  else {
    const base = Q.filter(q => !q.set);
    list = [];
    [1,2,3,4].forEach((d, idx) => { list = list.concat(shuffle(base.filter(q => q.d === d)).slice(0, idx < 2 ? 8 : 7)); });
  }
  const qs = shuffle(list).map(q => ({ q, order: shuffle([q.ans].concat(q.wrong)) }));
  const labs = k === 'full' ? ['L1','L2','L3'].map(id => { const L = LABS.find(l => l.id === id); const s = newShell(L.setup); return { L, c:s.c, sh:s.sh, html:'', hist:[] }; }) : [];
  ex = { k, name:TESTS[k].name, end: Date.now() + TESTS[k].min * 60000, qs, ans:{}, flag:{}, i:0, part:'A', li:0, labs, done:false };
  ex.timer = setInterval(() => {
    const t = $('#extimer'), left = ex.end - Date.now();
    if (t){ $('span', t).textContent = fmt(left); t.classList.toggle('low', left < 10 * 60000); }
    if (left <= 0) finishExam(true);
  }, 1000);
  drawExam();
}
const exInstant = () => !!(ex && ex.k !== 'full');
function saveLabTerm(){ if (ex && ex.T){ ex.labs[ex.li].html = ex.T.out.innerHTML; ex.labs[ex.li].hist = ex.T.hist; } }
function drawExam(){
  const answered = Object.keys(ex.ans).length;
  $('#main').innerHTML = `<div class="view wide"><div class="examtop"><b>${esc(ex.name)}</b><span class="timer" id="extimer">${ic('timer')}<span>${fmt(ex.end - Date.now())}</span></span>
    <div class="tabs" style="width:${ex.labs.length ? 430 : 230}px"><button data-p="A" class="${ex.part === 'A' ? 'on' : ''}">${ex.labs.length ? 'Part A · ' : ''}Questions (${answered}/${ex.qs.length})</button>${ex.labs.length ? `<button data-p="B" class="${ex.part === 'B' ? 'on' : ''}">Part B · 3 Labs</button>` : ''}</div>
    <span class="spacer"></span><button class="btn pri" id="exsubmit">${ex.k === 'full' ? 'Submit Exam' : 'Finish Test'}</button></div><div id="exbody"></div></div>`;
  $$('[data-p]').forEach(b => b.onclick = () => { saveLabTerm(); ex.part = b.dataset.p; drawExam(); });
  $('#exsubmit').onclick = () => { const un = ex.qs.length - Object.keys(ex.ans).length; if (confirm((un ? un + ' unanswered question(s). ' : '') + 'Finish and grade now?')) finishExam(false); };
  if (ex.part === 'A') drawExQ(); else drawExLab();
}
function exFeedback(it, k){
  const q = it.q, pick = it.order[k], ok = pick === q.ans;
  $$('#exbody .opt').forEach((b, j) => { b.disabled = true; b.classList.remove('sel'); if (it.order[j] === q.ans) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
  const fb = $('#exfb');
  if (fb) fb.innerHTML = `<div class="explain"><b class="${ok?'ok':'no'}">${ok ? 'Correct!' : 'Incorrect — Answer: ' + esc(q.ans)}</b><div style="margin-top:6px">${esc(shortX(q.x))}</div>${ok ? '' : whyPick(q, pick)}</div>`;
}
function drawExQ(){
  const it = ex.qs[ex.i], q = it.q, a = ex.ans[ex.i];
  $('#exbody').innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:16px;max-width:1240px">
    <div class="card"><div class="row"><span class="pill p">Question ${ex.i + 1} of ${ex.qs.length}</span><span class="spacer"></span><button class="btn ghost sm" id="exflag">${ic('flag')}${ex.flag[ex.i] ? 'Flagged' : 'Flag'}</button></div>
      <div class="q" style="margin-top:12px">${esc(q.q)}</div>
      <div class="opts">${it.order.map((o, k) => `<button class="opt ${a === k ? 'sel' : ''}" data-k="${k}"><span class="k">${'ABCD'[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>
      <div id="exfb"></div>
      <div class="lfoot"><button class="btn" id="exprev" ${ex.i === 0 ? 'disabled' : ''}>${ic('back')}Previous</button><button class="btn pri" id="exnext">${ex.i === ex.qs.length - 1 ? (ex.labs.length ? 'Go to Part B (Labs)' : 'Finish') : 'Next'} ${ic('arrow')}</button></div>
    </div>
    <div class="card"><h3>Navigator</h3><div class="qnav">${ex.qs.map((_, k) => `<button data-j="${k}" class="${ex.ans[k] != null ? 'ans' : ''} ${exInstant() && ex.ans[k] != null ? (ex.qs[k].order[ex.ans[k]] === ex.qs[k].q.ans ? 'okq' : 'badq') : ''} ${ex.flag[k] ? 'flag' : ''} ${k === ex.i ? 'cur' : ''}">${k + 1}</button>`).join('')}</div>
      <div class="small dim" style="margin-top:12px">${exInstant() ? 'Green = right · Red = wrong · Amber = flagged' : 'Green = answered · Amber = flagged'}</div></div></div>`;
  if (exInstant() && a != null) exFeedback(it, a);
  $$('.opt').forEach(b => b.onclick = () => {
    const k = +b.dataset.k;
    if (exInstant()){
      if (ex.ans[ex.i] != null) return;
      ex.ans[ex.i] = k; exFeedback(it, k);
      const nb = $(`[data-j="${ex.i}"]`); if (nb) nb.classList.add('ans', it.order[k] === q.ans ? 'okq' : 'badq');
      $('[data-p=A]').textContent = (ex.labs.length ? 'Part A · ' : '') + 'Questions (' + Object.keys(ex.ans).length + '/' + ex.qs.length + ')';
      return;
    }
    ex.ans[ex.i] = k; $$('.opt').forEach(x => x.classList.toggle('sel', x === b));
    const nb = $(`[data-j="${ex.i}"]`); if (nb) nb.classList.add('ans');
    $('[data-p=A]').textContent = (ex.labs.length ? 'Part A · ' : '') + 'Questions (' + Object.keys(ex.ans).length + '/' + ex.qs.length + ')';
  });
  $('#exflag').onclick = () => { ex.flag[ex.i] = !ex.flag[ex.i]; drawExam(); };
  $('#exprev').onclick = () => { ex.i--; drawExam(); };
  $('#exnext').onclick = () => { if (ex.i < ex.qs.length - 1){ ex.i++; drawExam(); } else if (ex.labs.length){ ex.part = 'B'; drawExam(); } else $('#exsubmit').click(); };
  $$('[data-j]').forEach(b => b.onclick = () => { ex.i = +b.dataset.j; drawExam(); });
  keyHandler = e => { if (/^[1-4]$/.test(e.key)){ const b = $$('.opt')[+e.key - 1]; b && b.click(); } if (e.key === 'Enter') $('#exnext').click(); };
}
function drawExLab(){
  const X = ex.labs[ex.li], L = X.L;
  $('#exbody').innerHTML = `<div class="labview" style="height:calc(100vh - 110px);grid-template-columns:390px minmax(0,1fr)"><div class="labpanel">
    <div class="top"><div class="tabs">${ex.labs.map((_, k) => `<button data-l="${k}" class="${k === ex.li ? 'on' : ''}">Lab ${k + 1}</button>`).join('')}</div><h3 style="margin:12px 0 2px">${esc(L.title)}</h3></div>
    <div class="body" id="exchal">${chalHtml(L, X.c, X.prev, false)}</div>
    <div class="note" style="margin:0 14px 14px">Exam mode: no hints. Use <code>vi &lt;file&gt;</code> for config files.</div></div><div id="exterm" style="min-height:0"></div></div>`;
  const refresh = () => { const box = $('#exchal'); if (!box || ex.labs[ex.li] !== X) return; box.innerHTML = chalHtml(L, X.c, X.prev, false); const st = chalState(L, X.c); if (st) X.prev = st.done; };
  $$('[data-l]').forEach(b => b.onclick = () => { saveLabTerm(); ex.li = +b.dataset.l; drawExLab(); });
  const T = makeTerm($('#exterm'), X.sh, { title:'root@ubuntu1 — Exam Challenge ' + (ex.li + 1), onCmd: refresh });
  if (X.html){ T.out.innerHTML = X.html; T.down(); T.hist = X.hist || []; T.hi = T.hist.length; }
  else T.write('Exam Challenge ' + (ex.li + 1) + ' fabric ready. Type "help" for available commands.', 'sys');
  ex.T = T; T.focus();
}
function finishExam(timeout){
  if (!ex || ex.done) return;
  saveLabTerm(); clearInterval(ex.timer); ex.done = true; ex.T = null;
  const byD = { 1:[0,0], 2:[0,0], 3:[0,0], 4:[0,0] }; let right = 0;
  ex.qs.forEach((it, k) => {
    const ok = ex.ans[k] != null && it.order[ex.ans[k]] === it.q.ans;
    byD[it.q.d][1]++; if (ok){ right++; byD[it.q.d][0]++; }
    recordQ(it.q.id, ok);
  });
  ex.labRes = ex.labs.map(X => X.L.checks.map(([t, f]) => { let ok = false; try { ok = !!f(X.c); } catch(e){} return [t, ok]; }));
  const n = ex.qs.length, mcq = Math.round(100 * right / n);
  const labPct = ex.labs.length ? Math.round(100 * ex.labRes.reduce((s, r) => s + r.filter(x => x[1]).length / r.length, 0) / ex.labRes.length) : null;
  const total = labPct == null ? mcq : Math.round((mcq + labPct) / 2);
  ex.score = { mcq, labPct, total, byD, right, timeout, n };
  if (ex.k === 'full') P.exams.push({ date:new Date().toLocaleString(), mcq, lab:labPct, total });
  else P.pts[ex.k] = Math.max(P.pts[ex.k] || 0, total);
  persist(); setTimeout(() => award(Math.max(20, total), ex.name), 350);
  if (cur === 'exam'){ drawReport(); enhance($('#main')); if (total >= 80) confetti(); }
}
function drawReport(){
  const s = ex.score, hasLabs = ex.labs.length > 0;
  $('#main').innerHTML = `<div class="view" style="max-width:1040px"><div class="hdr"><div><div class="eyebrow">Exam Report</div><h1>${esc(ex.name)}</h1><p>${s.timeout ? 'Time expired. ' : ''}${hasLabs ? 'Questions &amp; Labs weighted 50% each.' : 'Breakdown by domain and full review below.'}</p></div><button class="btn pri" id="exnew">Back to Tests</button></div>
    <div class="grid ${hasLabs?'g3':'g2'} stagger">
      <div class="card" style="display:flex;align-items:center;gap:16px">${ringSvg(s.total, 118, 10, s.total >= 80 ? 'rgok' : 'rg', s.total + '%')}<div><div class="eyebrow">Final Score</div><h3 style="margin:4px 0">${s.total >= 80 ? 'Pass Ready (80%+)' : s.total >= 65 ? 'Close — Review Weak Areas' : 'Needs Study'}</h3></div></div>
      <div class="card stat tone-pri"><div class="ic">${ic('check')}</div><div class="l">Questions</div><div class="v"><span data-count="${s.mcq}" data-suf="%">0</span></div><div class="small dim">${s.right} of ${s.n} correct</div></div>
      ${hasLabs ? `<div class="card stat tone-ok"><div class="ic">${ic('flask')}</div><div class="l">Hands-On Labs</div><div class="v"><span data-count="${s.labPct}" data-suf="%">0</span></div><div class="small dim">live state checks</div></div>` : ''}
    </div>
    <div class="grid ${hasLabs?'g2':''} stagger" style="margin-top:18px">
      <div class="card"><h3>Questions by Domain</h3>${[1,2,3,4].map(d => { const [r, t] = s.byD[d], p = t ? Math.round(100 * r / t) : 0; return `<div class="domainrow ${DCOL[d]}" style="grid-template-columns:1fr 70px"><div><div class="row" style="justify-content:space-between"><span><span class="ddot"></span>${d}. ${esc(DOMAINS[d].name)}</span><b>${r}/${t}</b></div><div class="bar dbar" style="margin-top:6px"><i data-w="${p}"></i></div></div><button class="btn ghost sm" data-dom="${d}">Drill</button></div>`; }).join('')}</div>
      ${hasLabs ? `<div class="card"><h3>Lab Challenges</h3>${ex.labs.map((X, k) => { const r = ex.labRes[k], n = r.filter(x => x[1]).length; return `<div style="margin:8px 0 14px"><div class="row"><b>${k + 1}. ${esc(X.L.title)}</b><span class="spacer"></span><span class="pill ${n===r.length?'g':n?'a':'r'}">${Math.round(100 * n / r.length)}%</span></div>${r.map(([t, ok]) => `<div class="check"><span class="s ${ok?'y':'n'}">${ok?'✓':'✕'}</span><span class="small">${esc(t)}</span></div>`).join('')}</div>`; }).join('')}</div>` : ''}
    </div>
    <div style="margin-top:22px">${reviewHtml(ex.qs.map((it, k) => ({ q:it.q, ok: ex.ans[k] != null && it.order[ex.ans[k]] === it.q.ans, yours: ex.ans[k] != null ? it.order[ex.ans[k]] : null })))}</div></div>`;
  reviewWire($('#main'));
  $('#exnew').onclick = () => { ex = null; go('exam'); };
  $$('[data-dom]').forEach(b => b.onclick = () => go('learn', { domain:+b.dataset.dom }));
}

// ---------------------------------------------------------------- CHEAT SHEET
function viewCheat(){
  let grp = 'All', term = '';
  const total = CHEAT.reduce((s, g) => s + g.items.length, 0);
  $('#main').innerHTML = `<div class="view"><div class="hdr"><div><div class="eyebrow">Quick Reference</div><h1>InfiniBand Command Cheat Sheet</h1><p>${total} essential Linux OFED, OpenSM, MAD, perftest, mlxlink, and MLNX-OS commands. Click copy or print for study.</p></div><button class="btn sm" id="chprint">Print</button></div>
    <div class="searchwrap">${ic('search')}<input class="search" id="chq" placeholder="Search commands or descriptions (e.g. mlxlink, PKeys, sl2vl, ibroute, BER, reload)…"></div>
    <div class="chips" id="chg" style="margin:14px 0"><button class="on" data-g="All">All</button>${CHEAT.map(g => `<button data-g="${esc(g.g)}">${esc(g.g)}</button>`).join('')}</div>
    <div id="chbody" class="cheat"></div></div>`;
  const hl = (s, t) => {
    const e = esc(s); if (!t) return e;
    const i = s.toLowerCase().indexOf(t);
    return i < 0 ? e : esc(s.slice(0, i)) + '<mark style="background:var(--pribg);color:inherit;border-radius:4px;padding:0 2px">' + esc(s.slice(i, i + t.length)) + '</mark>' + esc(s.slice(i + t.length));
  };
  const draw = () => {
    const t = term.toLowerCase();
    $('#chbody').innerHTML = CHEAT.filter(g => grp === 'All' || g.g === grp).map(g => {
      const items = g.items.filter(i => !t || (i[0] + ' ' + i[1]).toLowerCase().includes(t));
      if (!items.length) return '';
      return `<h3>${esc(g.g)} <span class="pill b">Obj ${g.d}</span></h3><table><tr><th>Command</th><th>What It Does</th><th style="width:180px">Source</th></tr>${items.map(i => { const s = SRC[i[2]] || ['', '']; return `<tr><td class="c"><button class="btn ghost sm cp" data-c="${esc(i[0])}">${ic('copy')}</button><span>${hl(i[0], t)}</span></td><td>${hl(i[1], t)}</td><td class="small muted">${esc(s[0])}</td></tr>`; }).join('')}</table>`;
    }).join('') || '<p class="muted">No commands matched.</p>';
    $$('[data-c]').forEach(b => b.onclick = () => copy(b.dataset.c));
  };
  $('#chq').oninput = e => { term = e.target.value; draw(); };
  $$('#chg button').forEach(b => b.onclick = () => { $$('#chg button').forEach(x => x.classList.remove('on')); b.classList.add('on'); grp = b.dataset.g; draw(); });
  $('#chprint').onclick = () => window.print();
  draw();
}

// ---------------------------------------------------------------- REFERENCE
function viewRef(arg){
  const tabs = [['about','About Simulator'], ['matrix','Troubleshooting Matrix'], ['l1','Exam Lab 1 Guide'], ['l2','Exam Lab 2 Guide'], ['l3','Exam Lab 3 Guide']];
  let t = (arg && arg.tab) || 'about';
  $('#main').innerHTML = `<div class="view"><div class="hdr"><div><div class="eyebrow">Reference &amp; Guides</div><h1>Study Guide, Troubleshooting Matrix &amp; Lab Walkthroughs</h1><p>Complete 7-layer troubleshooting decision table and step-by-step solutions for the 3 Exam Lab Challenges.</p></div></div>
    <div class="tabs" id="rtabs" style="max-width:860px">${tabs.map(x => `<button data-t="${x[0]}">${x[1]}</button>`).join('')}</div>
    <div class="card prose" id="rbody" style="margin-top:16px"></div></div>`;
  const draw = () => {
    $$('#rtabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    const b = $('#rbody');
    if (t === 'about') b.innerHTML = DOCS.about;
    else if (t === 'matrix') b.innerHTML = DOCS.matrix;
    else b.innerHTML = '<h2>' + esc(DOCS.labwalk[+t[1] - 1].title) + '</h2>' + DOCS.labwalk[+t[1] - 1].html;
    enhanceCode(b);
  };
  $$('#rtabs button').forEach(x => x.onclick = () => { t = x.dataset.t; draw(); });
  draw();
}

// ---------------------------------------------------------------- Global keys & Boot
document.addEventListener('keydown', e => {
  if ($('#editor').classList.contains('on')) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (keyHandler) keyHandler(e);
});
touchDay(); persist(); applyTheme(); menuState(); renderNav(); sideProgress(); go('home');
window.addEventListener('beforeunload', e => { if (ex && !ex.done){ e.preventDefault(); e.returnValue = ''; } });
})();
