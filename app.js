(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const KEY = 'bolkhata.v1', DAY = 864e5, sleep = ms => new Promise(r => setTimeout(r, ms));
const rs = n => '₹' + Math.round(n).toLocaleString('en-IN');
const r2 = n => Math.round(n * 100) / 100;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const title = s => s.replace(/\b\w/g, c => c.toUpperCase());
const rel = ts => new Date(ts).toDateString() === new Date().toDateString() ? 'Today' : (d => d <= 1 ? 'Yesterday' : d + ' days ago')(Math.floor((Date.now() - ts) / DAY));
const fmtT = ts => new Date(ts).toLocaleString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' });

/* ---------- state ---------- */
const seed = () => { const n = Date.now(), h = (d, text, amount, type) => ({ ts: n - d * DAY, text, amount, type });
  const c = (id, name, tag, balance, lt, ld, history) => ({ id, name, tag, balance, last: { text: lt, ts: n - ld * DAY }, history });
  const i = (id, name, sub, aliases, qty, unit, low, cap) => ({ id, name, sub, aliases, qty, unit, low, cap });
  return { collected: 350, seen: false, muted: false, gemini: '',
    customers: [
      c('c1','Ramesh Sharma','Near Sai Mandir',840,'Atta 5kg',2,[h(6,'Doodh aur Cheeni',300,'udhaar'),h(2,'Atta 5kg',540,'udhaar')]),
      c('c2','Ramesh Yadav','Auto Stand',320,'Chai Patti & Doodh',1,[h(4,'Chai Patti',120,'udhaar'),h(1,'Chai Patti & Doodh',200,'udhaar')]),
      c('c3','Sunita Devi','B-Wing 302',1250,'Monthly Rashan',3,[h(9,'Monthly Rashan',900,'udhaar'),h(3,'Monthly Rashan',350,'udhaar')]),
      c('c4','Suresh Patil','Chai Tapri',460,'Cheeni 3kg',0,[h(5,'Doodh',160,'udhaar'),h(0,'Cheeni 3kg',300,'udhaar')]),
      c('c5','Imran Shaikh','Tailor Shop',190,'Biscuit & Oil',4,[h(4,'Biscuit & Oil',190,'udhaar')]),
      c('c6','Priya Nair','Green Park',0,'Settled ₹600',1,[h(7,'Rashan',600,'udhaar'),h(1,'Settled',600,'jama')])
    ],
    inventory: [
      i('i1','Doodh','Milk',['doodh','dudh','milk'],24,'packet',5,30),
      i('i2','Cheeni','Sugar',['cheeni','chini','sugar','shakkar'],18.5,'kg',5,25),
      i('i3','Basmati Chawal','Rice',['basmati','chawal','chaawal','rice'],32,'kg',8,40),
      i('i4','Chakki Atta','Flour',['atta','aata','chakki','flour'],25,'kg',8,40),
      i('i5','Sunflower Tel','Oil',['tel','tail','oil','sunflower'],14,'litre',4,20),
      i('i6','Chai Patti','Tea',['chai','chaay','patti','tea'],12,'packet',3,20),
      i('i7','Tata Salt','Namak',['tata','namak','nimak','salt'],20,'packet',5,30),
      i('i8','Parle-G Biscuit','Biscuit',['parle','parle-g','biscuit','biscuits','biskut'],35,'packet',10,50)
    ] }; };
let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!S || !S.customers) S = seed();
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const find = (arr, id) => arr.find(x => x.id === id);
let openId = null;

/* ---------- animated numbers ---------- */
function roll(el, to, fmt) {
  const from = el._v ?? 0; el._v = to; cancelAnimationFrame(el._r);
  const t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(from + (to - from) * e); if (p < 1) el._r = requestAnimationFrame(step); };
  el._r = requestAnimationFrame(step);
}

/* ---------- rendering ---------- */
const lowItems = () => S.inventory.filter(i => i.qty <= i.low);
function renderKPIs() {
  roll($('#kUdhaar'), S.customers.reduce((a, c) => a + c.balance, 0), rs);
  roll($('#kJama'), S.collected, rs);
  const low = lowItems(); roll($('#kLow'), low.length, n => String(Math.round(n)));
  $('#lowNames').textContent = low.length ? low.map(i => i.name).join(', ') + ' — kam!' : 'Sab stock theek hai';
}
function renderCust() {
  const q = $('#search').value.trim().toLowerCase();
  $('#custList').innerHTML = S.customers.filter(c => (c.name + ' ' + c.tag).toLowerCase().includes(q)).map(c => `
    <li class="row ${openId === c.id ? 'open' : ''}" data-id="${c.id}">
      <div class="row-main" tabindex="0" role="button" aria-expanded="${openId === c.id}">
        <div><b>${esc(c.name)}</b><span class="tag">${esc(c.tag)}</span><small>Last: ${esc(c.last.text)} — ${rel(c.last.ts)}</small></div>
        <div class="amt mono ${c.balance ? '' : 'zero'}">${rs(c.balance)}</div></div>
      <div class="hist-wrap"><ul class="hist">${c.history.length ? c.history.slice().reverse().map(h => `
        <li><span class="ts mono">${fmtT(h.ts)}</span><b class="mono">${h.type === 'jama' ? 'Jama −' : 'Udhaar +'}${rs(h.amount)}</b> ${esc(h.text)}${h.spoken ? `<em>🔊 “${esc(h.spoken)}”</em>` : ''}</li>`).join('') : '<li>Abhi koi entry nahi</li>'}</ul></div>
    </li>`).join('') || '<li class="row">Koi customer nahi mila</li>';
}
function renderInv() {
  $('#invList').innerHTML = S.inventory.map(i => {
    const pct = Math.min(100, i.qty / Math.max(i.cap, i.qty, 1) * 100), cls = i.qty <= i.low ? 'low' : i.qty <= i.low * 2 ? 'mid' : '';
    return `<li class="row" data-id="${i.id}"><div class="row-main"><div><b>${esc(i.name)}</b>${i.qty <= i.low ? '<span class="pill low-b">⚠ Low</span>' : ''}<small>${esc(i.sub)} · low below ${i.low} ${i.unit}</small></div>
      <div class="amt mono">${r2(i.qty)} <small style="display:inline">${i.unit}</small></div></div><div class="bar-t"><i class="${cls}" style="width:${pct}%"></i></div></li>`; }).join('');
}
function renderAll(fl = { c: [], i: [] }) {
  renderKPIs(); renderCust(); renderInv();
  const first = [...fl.c.map(id => `#custList [data-id="${id}"]`), ...fl.i.map(id => `#invList [data-id="${id}"]`)];
  first.forEach((sel, k) => { const el = $(sel); if (!el) return; el.classList.add('flash');
    if (k === 0) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
}
$('#custList').addEventListener('click', e => { const r = e.target.closest('.row-main'); if (!r) return; const id = r.parentElement.dataset.id; openId = openId === id ? null : id; renderCust(); });
$('#custList').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('row-main')) e.target.click(); });
$('#search').addEventListener('input', renderCust);

/* ---------- toast ---------- */
let toastT;
function toast(html, o = {}) {
  const h = $('#toastHost');
  h.innerHTML = `<div class="toast ${o.tone || ''}"><div class="t-body">${html}</div><div class="t-actions">${o.onEdit ? '<button class="btn pill sm" data-a="edit">✏️ Edit Manually</button>' : ''}${o.onRespeak ? '<button class="btn pill sm lav" data-a="re">🎙️ Re-speak</button>' : ''}</div><div class="bar"><i></i></div></div>`;
  const t = h.firstChild; requestAnimationFrame(() => t.classList.add('in'));
  t.querySelector('.bar i').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 8000, easing: 'linear', fill: 'forwards' });
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('in'), 8000);
  t.onclick = e => { const a = e.target.dataset.a; if (!a) return; clearTimeout(toastT); t.classList.remove('in'); (a === 'edit' ? o.onEdit : o.onRespeak)(); };
}

/* ---------- layers (modals / drawers) ---------- */
const layerRes = {};
const syncScrim = () => $('#scrim').classList.toggle('open', !!$('.modal.open,#entryDrawer.open,#settingsDrawer.open'));
const openL = id => { $('#' + id).classList.add('open'); syncScrim(); };
const closeL = id => { $('#' + id).classList.remove('open'); syncScrim(); };
const ask = (id, fill) => new Promise(res => { layerRes[id] = v => { delete layerRes[id]; closeL(id); res(v); }; fill && fill(); openL(id); });
const cancelL = id => layerRes[id] ? layerRes[id](null) : closeL(id);
document.addEventListener('click', e => { const b = e.target.closest('[data-cancel]'); if (b) cancelL(b.closest('.modal,.drawer').id); });
$('#scrim').addEventListener('click', () => ['pickerModal', 'keypadModal', 'dupModal', 'entryDrawer', 'settingsDrawer'].forEach(id => $('#' + id).classList.contains('open') && cancelL(id)));
addEventListener('keydown', e => { if (e.key === 'Escape') $('#scrim').click(); });

// duplicate picker
function fillPicker(ids) {
  const cs = ids.map(id => find(S.customers, id));
  $('#pickTitle').textContent = `Kaunse ${title(cs[0].name.split(' ')[0])}?`;
  $('#pickGrid').innerHTML = cs.map(c => `<button class="pick card" data-pick="${c.id}"><b class="serif">${esc(c.name)}</b><span class="tag" style="margin:0;align-self:flex-start">📍 ${esc(c.tag)}</span><span>Last: ${esc(c.last.text)} — ${rel(c.last.ts)}</span><span class="mono amt">${rs(c.balance)}</span><span class="pill lav" style="align-self:flex-start">Yehi hai ✓</span></button>`).join('');
}
$('#pickGrid').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); b && layerRes.pickerModal && layerRes.pickerModal(b.dataset.pick); });

// keypad
let kv = '', kdec = false;
const kshow = () => $('#kDisp').textContent = (kdec ? '' : '₹ ') + (kv || '0');
const keypad = (t, init = '', dec = false) => ask('keypadModal', () => { kv = init ? String(init) : ''; kdec = dec; $('#kTitle').textContent = t; $('#kDot').disabled = !dec; kshow(); });
$('#keys').addEventListener('click', e => { const k = e.target.dataset.k; if (k === undefined) return;
  if (k === 'b') kv = kv.slice(0, -1); else if (k === '.') { if (kdec && !kv.includes('.')) kv = (kv || '0') + '.'; } else if (kv.length < 7) kv = (kv === '0' ? '' : kv) + k;
  kshow(); });
$('#kSave').onclick = () => { const v = parseFloat(kv); if (!(v > 0)) { const m = $('#keypadModal'); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); return; } layerRes.keypadModal && layerRes.keypadModal(v); };
$('#kRe').onclick = () => layerRes.keypadModal && layerRes.keypadModal('respeak');
addEventListener('keydown', e => { if (!$('#keypadModal').classList.contains('open')) return;
  if (/^\d$/.test(e.key) || e.key === '.' || e.key === 'Backspace') { $(`#keys [data-k="${e.key === 'Backspace' ? 'b' : e.key}"]`).click(); } else if (e.key === 'Enter') $('#kSave').click(); });

// duplicate guard modal
const dupAsk = amt => ask('dupModal', () => $('#dupMsg').textContent = `Duplicate entry detected — ${rs(amt)} already logged just now`);
$('#dupForce').onclick = () => layerRes.dupModal && layerRes.dupModal(true);
$('#dupNo').onclick = () => layerRes.dupModal && layerRes.dupModal(false);

// new entry drawer
const entryMode = () => { const m = document.querySelector('[name=etype]:checked').value; $$('.only-c').forEach(x => x.hidden = m !== 'customer'); $$('.only-i').forEach(x => x.hidden = m !== 'item'); };
$$('[name=etype]').forEach(r => r.addEventListener('change', entryMode));
function fillEntry(mode, pre = {}) {
  $('#etype-' + mode).checked = true; entryMode();
  $('#eName').value = pre.name || ''; $('#eTag').value = ''; $('#eBal').value = ''; $('#eQty').value = ''; $('#eLow').value = '';
  $('#eUnit').value = ['packet', 'kg', 'litre', 'peti'].includes(pre.unit) ? pre.unit : 'packet';
  setTimeout(() => $('#eName').focus(), 400);
}
$('#eSave').onclick = () => {
  const name = title($('#eName').value.trim()); if (!name) { $('#eName').focus(); return; }
  const mode = document.querySelector('[name=etype]:checked').value; let id;
  if (mode === 'customer') {
    id = 'c' + Date.now(); S.customers.push({ id, name, tag: $('#eTag').value.trim() || 'New customer', balance: Math.max(0, +$('#eBal').value || 0), last: { text: 'New customer', ts: Date.now() }, history: [] });
    renderAll({ c: [id], i: [] });
  } else {
    id = 'i' + Date.now(); const low = +$('#eLow').value || 5, qty = Math.max(0, +$('#eQty').value || 0);
    S.inventory.push({ id, name, sub: 'Custom', aliases: name.toLowerCase().split(/\s+/), qty, unit: $('#eUnit').value, low, cap: Math.max(qty * 1.5, low * 4, 10) });
    renderAll({ c: [], i: [id] });
  }
  save(); layerRes.entryDrawer ? layerRes.entryDrawer(id) : closeL('entryDrawer');
};
$('#addCust').onclick = () => ask('entryDrawer', () => fillEntry('customer'));
$('#addItem').onclick = () => ask('entryDrawer', () => fillEntry('item'));

/* ---------- audio: chime + speech ---------- */
let actx, analyser, stream;
const AC = window.AudioContext || window.webkitAudioContext;
const unlock = () => { try { actx = actx || new AC(); actx.state === 'suspended' && actx.resume(); } catch (e) {} };
function chime() {
  if (S.muted) return; unlock(); if (!actx) return;
  [660, 880, 1175].forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * .09;
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .4);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .45); });
}
function speak(t, force) {
  if (!('speechSynthesis' in window) || (S.muted && !force)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices();
  u.voice = v.find(x => /^hi/i.test(x.lang)) || v.find(x => /en-IN/i.test(x.lang)) || null; u.lang = u.voice ? u.voice.lang : 'hi-IN'; u.rate = .95;
  speechSynthesis.speak(u);
}
const setMute = () => { $('#muteBtn').textContent = S.muted ? '🔇' : '🔊'; $('#muteBtn').setAttribute('aria-pressed', S.muted); };
$('#muteBtn').onclick = () => { S.muted = !S.muted; if (S.muted) speechSynthesis.cancel(); save(); setMute(); };

/* ---------- waveform ---------- */
const cv = $('#wave'), cx = cv.getContext('2d'), N = 56, bars = new Float32Array(N), fd = new Uint8Array(128);
let listening = false, simUntil = 0;
function drawWave(t) {
  const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h);
  const sim = simUntil > Date.now(), live = listening && analyser; if (live) analyser.getByteFrequencyData(fd);
  const bw = w / N;
  for (let i = 0; i < N; i++) {
    let target = .12 + .07 * Math.sin(t / 900 + i * .28);                       // idle breathing
    if (live) target = Math.max(.08, fd[Math.floor(i / N * 48)] / 255 * 1.25);  // real mic
    else if (listening || sim) target = .2 + .6 * Math.abs(Math.sin(t / 130 + i * .55)) * (.55 + .45 * Math.random()); // reactive fallback
    bars[i] += (target - bars[i]) * .22;
    const bh = Math.max(4, bars[i] * h * .9), x = i * bw + bw * .2, y = (h - bh) / 2;
    cx.beginPath(); cx.fillStyle = '#DFBFFF'; cx.strokeStyle = '#1A1A1A'; cx.lineWidth = 1.2;
    cx.roundRect ? cx.roundRect(x, y, bw * .6, bh, 3) : cx.rect(x, y, bw * .6, bh); cx.fill(); cx.stroke();
  }
  requestAnimationFrame(drawWave);
}

/* ---------- speech recognition ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec, cancelled = false, finalText = '', holdStart = 0, busy = false;
const ui = (on, lbl) => { $('#micBtn').classList.toggle('rec', on); $('#micLbl').textContent = on ? (lbl || 'Listening… tap to cancel') : 'Tap to Speak'; };
async function startListening() {
  if (listening || busy) return; unlock();
  if (!SR) { toast('Is browser mein mic speech support nahi hai — neeche Demo Chips use karein.', { tone: 'warn' }); return; }
  listening = true; cancelled = false; finalText = ''; ui(true); $('#transcript').textContent = 'Sun raha hoon…';
  try { if (!analyser) { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); unlock(); const src = actx.createMediaStreamSource(stream); analyser = actx.createAnalyser(); analyser.fftSize = 128; analyser.smoothingTimeConstant = .8; src.connect(analyser); } } catch (e) { analyser = null; }
  if (!listening) return;
  rec = new SR(); rec.lang = 'en-IN'; rec.interimResults = true; rec.continuous = false;
  rec.onresult = e => { let t = ''; for (const r of e.results) t += r[0].transcript + ' '; finalText = t.trim(); $('#transcript').textContent = finalText || '…'; };
  rec.onerror = e => { if (e.error === 'not-allowed') toast('Mic permission band hai — Demo Chips use karein.', { tone: 'warn' }); };
  rec.onend = () => { const t = finalText; listening = false; ui(false);
    if (cancelled) $('#transcript').textContent = 'Cancel kiya ✕'; else if (t) handleCommand(t); else $('#transcript').textContent = 'Kuch sunai nahi diya — dobara try karein'; };
  try { rec.start(); } catch (e) { listening = false; ui(false); }
}
const stopListening = () => { if (rec && listening) rec.stop(); };
function cancelListening() { if (!listening) return; cancelled = true; try { rec && rec.abort(); } catch (e) {} listening = false; ui(false); $('#transcript').textContent = 'Cancel kiya ✕'; }
const mic = $('#micBtn');
mic.addEventListener('pointerdown', e => { e.preventDefault(); if (listening) { cancelListening(); return; } holdStart = Date.now(); startListening(); });
mic.addEventListener('pointerup', () => { if (listening && holdStart && Date.now() - holdStart > 700) stopListening(); holdStart = 0; });
addEventListener('keydown', e => { if (e.code !== 'Space' || e.repeat || /INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)) return;
  e.preventDefault(); if (listening) cancelListening(); else { holdStart = Date.now(); startListening(); } });
addEventListener('keyup', e => { if (e.code === 'Space' && listening && holdStart && Date.now() - holdStart > 700) stopListening(); holdStart = 0; });

// demo chips (no microphone needed)
async function simulate(text) {
  if (busy) return; if (listening) cancelListening(); busy = true;
  try { const w = text.split(' '); simUntil = Date.now() + w.length * 120 + 500; ui(true, 'Demo chal raha hai…'); let s = '';
    for (const x of w) { s += (s ? ' ' : '') + x; $('#transcript').textContent = s; await sleep(110); }
    ui(false); await handleCommand(text); } finally { busy = false; }
}
document.addEventListener('click', e => { const d = e.target.closest('[data-demo]'); if (d) simulate(d.dataset.demo); });

/* ---------- apply actions ---------- */
let curText = '';
function applyMoney(c, intent, amt) {
  const b = { bal: c.balance, last: { ...c.last }, coll: S.collected };
  const entry = { ts: Date.now(), type: intent === 'add_udhaar' ? 'udhaar' : 'jama', amount: amt, text: intent === 'add_udhaar' ? 'Udhaar' : 'Payment', spoken: curText };
  if (intent === 'add_udhaar') c.balance += amt; else { c.balance = Math.max(0, c.balance - amt); S.collected += amt; }
  c.last = { text: intent === 'add_udhaar' ? 'Udhaar ' + rs(amt) : 'Settled ' + rs(amt), ts: Date.now() }; c.history.push(entry);
  const key = `${c.id}|${intent}|${amt}`; Parser.DupGuard.record(key);
  return { kind: 'money', intent, c, amt, undo() { c.balance = b.bal; c.last = b.last; S.collected = b.coll; c.history = c.history.filter(x => x !== entry); Parser.DupGuard.forget(key); } };
}
function applyStock(it, intent, q) {
  const before = it.qty; it.qty = r2(intent === 'deduct_stock' ? Math.max(0, it.qty - q) : it.qty + q);
  return { kind: 'stock', intent, it, q, undo() { it.qty = before; } };
}
async function resolveAction(a, cache) {
  const isStock = a.intent === 'deduct_stock' || a.intent === 'add_stock';
  if (isStock) {
    let it = a.itemId && find(S.inventory, a.itemId);
    if (!it) { if (!a.newName) { toast('Item samajh nahi aaya — dobara boliye.', { tone: 'warn' }); return 'cancel'; }
      const id = await ask('entryDrawer', () => fillEntry('item', { name: a.newName, unit: a.unit })); if (!id) return 'cancel'; it = find(S.inventory, id); }
    return applyStock(it, a.intent, a.qty);
  }
  let id = a.customerId;
  if (!id && a.cands.length > 1) { const ck = a.cands.join(); id = cache[ck] || await ask('pickerModal', () => fillPicker(a.cands)); if (!id) return 'cancel'; cache[ck] = id; }
  if (!id) { if (!a.newName) { toast('Kiska khata? Customer ka naam samajh nahi aaya.', { tone: 'warn' }); return 'cancel'; }
    id = cache['new:' + a.newName] || await ask('entryDrawer', () => fillEntry('customer', { name: a.newName })); if (!id) return 'cancel'; cache['new:' + a.newName] = id; }
  const c = find(S.customers, id);
  if (a.intent === 'check_history') { openId = id; return { kind: 'hist', c }; }
  let amt = a.amount;
  if (!amt) { amt = await keypad(`Amount samajh nahi aaya — kitne rupaye ${a.intent === 'add_udhaar' ? 'likhne' : 'jama karne'} hain?`);
    if (amt === 'respeak') return 'respeak'; if (!amt) return 'cancel'; }
  if (Parser.DupGuard.check(`${id}|${a.intent}|${amt}`) && !(await dupAsk(amt))) return 'cancel';
  return applyMoney(c, a.intent, amt);
}

/* ---------- command pipeline ---------- */
const unitSp = (q, u) => `${r2(q)} ${u}`;
function readback(done) {
  return done.map(r => r.kind === 'money' ? (r.intent === 'add_udhaar' ? `${r.c.name} ke ${r.amt} rupaye udhaar likh diye` : `${r.c.name} ke ${r.amt} rupaye jama kar liye`)
    : r.kind === 'stock' ? `${unitSp(r.q, r.it.unit)} ${r.it.name.split(' ')[0]} ${r.intent === 'deduct_stock' ? 'kam kar diye' : 'stock mein jod diye'}`
    : `${r.c.name} ka balance ${r.c.balance} rupaye hai`).join(' aur ');
}
function summary(done) {
  return done.map(r => r.kind === 'money' ? `✅ <b>${esc(r.c.name)}</b> — ${r.intent === 'add_udhaar' ? 'udhaar +' : 'jama −'}<b>${rs(r.amt)}</b> (balance <b>${rs(r.c.balance)}</b>)`
    : r.kind === 'stock' ? `📦 <b>${esc(r.it.name)}</b> ${r.intent === 'deduct_stock' ? '−' : '+'}<b>${r2(r.q)} ${r.it.unit}</b> (bacha <b>${r2(r.it.qty)}</b>)${r.it.qty <= r.it.low ? ' ⚠️ low!' : ''}`
    : `📒 <b>${esc(r.c.name)}</b> — balance <b>${rs(r.c.balance)}</b>`).join('<br>');
}
function finish(done) {
  save(); const fl = { c: [], i: [] }; done.forEach(r => (r.kind === 'stock' ? fl.i : fl.c).push((r.it || r.c).id));
  renderAll(fl); chime(); speak(readback(done));
  toast(summary(done), { onEdit: () => editManual(done), onRespeak: () => { done.forEach(r => r.undo && r.undo()); save(); renderAll(); startListening(); } });
}
async function editManual(done) {
  done.forEach(r => r.undo && r.undo()); const out = [];
  for (const r of done) {
    if (r.kind === 'money') { const v = await keypad(`${r.c.name} — sahi rupaye?`, r.amt); out.push(typeof v === 'number' ? applyMoney(r.c, r.intent, v) : null); }
    else if (r.kind === 'stock') { const v = await keypad(`${r.it.name} — sahi quantity (${r.it.unit})?`, r.q, true); out.push(typeof v === 'number' ? applyStock(r.it, r.intent, v) : null); }
    else out.push(r);
  }
  const ok = out.filter(Boolean); ok.length ? finish(ok) : (save(), renderAll(), toast('Entry hata di gayi.', { tone: 'err' }));
}
async function handleCommand(text) {
  text = text.trim(); if (!text) return; $('#transcript').textContent = '“' + text + '”';
  const res = Parser.parse(text, { customers: S.customers, inventory: S.inventory });
  if (!res.actions.length) { toast('Samajh nahi aaya — dobara boliye ya Demo Chips try karein.', { tone: 'warn', onRespeak: startListening }); speak('Samajh nahi aaya, dobara boliye'); return; }
  curText = text; const done = [], cache = {};
  for (const a of res.actions) {
    const r = await resolveAction(a, cache);
    if (r === 'cancel') break;
    if (r === 'respeak') { done.forEach(x => x.undo && x.undo()); save(); renderAll(); startListening(); return; }
    done.push(r);
  }
  if (!done.length) { toast('Action cancel kar diya.', { tone: 'err' }); return; }
  finish(done);
}

/* ---------- tutorial ---------- */
const DEMOS = ['Ramesh Sharma ke 140 rupaye udhaar likho aur 2 packet doodh stock se kam karo', 'Ramesh ke 200 rupaye udhaar likho', 'Sunita ji ne 500 rupaye jama kiye aur aadha kilo cheeni stock se kam karo'];
const STEPS = [
  { icon: '🎙️', title: 'Step 1 — Bolo (Tap & Speak)', text: 'Lavender mic button dabaiye ya Spacebar dabaiye, phir boliye. Mic hamesha ON nahi rehta — isse counter par koi shararat nahi kar sakta.', say: 'Pehla step. Lavender mic button dabaiye ya spacebar dabaiye, phir boliye. Mic hamesha chalu nahi rehta, isliye counter par koi shararat nahi kar sakta.' },
  { icon: '🗣️', title: 'Step 2 — Live Command Try Karein', text: 'Neeche kisi bhi command par tap karein — BolKhata sunega, samjhega aur tables update karega.', say: 'Doosra step. Neeche kisi bhi command par tap kijiye. BolKhata usse samjhega aur khata update karega.',
    extra: DEMOS.map((d, i) => `<button class="demo-chip" data-demo="${esc(d)}">${i + 1}. “${esc(d)}”</button>`).join('') },
  { icon: '✏️', title: 'Step 3 — Galti? Fix / Undo', text: 'Har entry ke baad 8 second ka confirmation bar aata hai. Galat lage to "Edit Manually" ya "Re-speak" dabaiye.', say: 'Teesra step. Har entry ke baad aath second ka bar aata hai. Galti ho to Edit Manually ya Re-speak dabaiye.',
    extra: '<div class="mock">✅ <b class="mono">Ramesh Sharma — udhaar +₹140</b><div class="mb"><span>✏️ Edit Manually</span><span>🎙️ Re-speak</span></div><div class="mbar"></div></div>' }
]; let ts = 0;
function tutRender() {
  const s = STEPS[ts]; $('#tutBody').innerHTML = `<div class="t-ico">${s.icon}</div><h3>${s.title}</h3><p>${s.text}</p><button class="btn pill lav" id="suno" style="display:block;margin:0 auto 10px">🔊 Suno (Listen)</button>${s.extra || ''}`;
  $('#suno').onclick = () => speak(s.say, true);
  $('#tutDots').innerHTML = STEPS.map((_, i) => `<i class="${i === ts ? 'on' : ''}"></i>`).join('');
  $('#tutPrev').style.visibility = ts ? 'visible' : 'hidden'; $('#tutNext').textContent = ts === STEPS.length - 1 ? 'Shuru karein ✓' : 'Aage →';
}
const openTut = () => { ts = 0; tutRender(); openL('tutDrawer'); };
const closeTut = () => { S.seen = true; save(); closeL('tutDrawer'); speechSynthesis && speechSynthesis.cancel(); };
$('#tutBtn').onclick = openTut; $('#tutSkip').onclick = closeTut;
$('#tutPrev').onclick = () => { ts = Math.max(0, ts - 1); tutRender(); };
$('#tutNext').onclick = () => ts === STEPS.length - 1 ? closeTut() : (ts++, tutRender());

/* ---------- settings ---------- */
const gStat = () => { $('#gStat').textContent = S.gemini ? 'Gemini key saved (optional) — Local Hinglish Engine still runs first' : 'Gemini API key not set — running Local Hinglish Engine'; };
$('#setBtn').onclick = () => { $('#gKey').value = S.gemini || ''; gStat(); openL('settingsDrawer'); };
$('#gKey').addEventListener('input', e => { S.gemini = e.target.value.trim(); save(); gStat(); });
$('#resetBtn').onclick = () => { localStorage.removeItem(KEY); S = seed(); S.seen = true; save(); openId = null; Parser.DupGuard.log.clear(); renderAll(); closeL('settingsDrawer'); setMute(); toast('Demo data reset ho gaya ✔'); };

/* ---------- boot ---------- */
setMute(); renderAll(); requestAnimationFrame(drawWave);
if ('speechSynthesis' in window) speechSynthesis.getVoices();
if (!S.seen) setTimeout(openTut, 600);
})();
