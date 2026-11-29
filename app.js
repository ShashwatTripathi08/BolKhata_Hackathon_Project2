(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LS = 'bolkhata_v2', DAY = 864e5, NOTES = ['Atta 5kg','Monthly Rashan','Chai Patti & Doodh','Cheeni 3kg','Biscuit & Oil'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const INR = n => '₹' + (+n).toLocaleString('en-IN'), pad = n => String(n).padStart(2, '0');
const fdt = t => { const d = new Date(t); return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const mid = t => { const d = new Date(t); d.setHours(0,0,0,0); return +d; };

/* ---------- i18n ---------- */
const H = {nh:'होम',nc:'काउंटर खाता',ns:'आँकड़े',ng:'सेटिंग्स',nt:'सीखें 🔊',lv:'काउंटर लाइव • हिंदी + English',p2:'क्षेत्रीय भाषाएँ — फेज़ 2',hb:'भारत के लिए • आवाज़-प्रथम काउंटर इंजन',hh:'अपना उधार बोलिए। हाथ काउंटर पर रखिए।',hs:'BolKhata 8-टैप टाइपिंग की जगह 3 सेकंड की हिंग्लिश बोली से उधार और स्टॉक एक साथ अपडेट करता है।',c1:'काउंटर ऐप खोलें →',c2:'इंटरैक्टिव ट्यूटोरियल',hw:'कैसे काम करता है',w1:'टैप करें और हिंग्लिश में बोलें',w2:'उधार + स्टॉक तुरंत सिंक',w3:'बोलकर पुष्टि और विवाद-मुक्त इतिहास',sh:'असली किराना काउंटर के लिए',f1:'पुश-टू-टॉक शरारत सुरक्षा',f2:'एक जैसे नाम का पिकर',f3:'आधा/पाव/सवा जैसी इकाइयाँ',f4:'बिना API-की लोकल इंजन',sf:'क्या यह जाना-पहचाना है?',uh:'अंदर क्या चलता है',bs:'बोलिए और देखिए',k1:'कुल बकाया उधार',k2:'आज की जमा राशि',k3:'कम स्टॉक चेतावनी',pc:'ग्राहक उधार खाता',pi:'दुकान का स्टॉक',ac:'+ ग्राहक जोड़ें',ai:'+ सामान जोड़ें',mic:'🎤 बोलने के लिए टैप करें',st:'आँकड़े',pm:'मासिक',py:'वार्षिक',a1:'कुल उधार दिया',a2:'कुल जमा वसूली',a3:'वसूली दर',a4:'वॉइस लेनदेन',ch1:'उधार बनाम जमा',ch2:'शीर्ष ग्राहक और तेज़ बिकने वाला सामान',lg:'खाता डेटाबेस',ex:'CSV निर्यात',se:'सेटिंग्स',sp:'दुकानदार प्रोफ़ाइल और डेटा',sd:'डार्क मोड',sl:'दिखावट और भाषा',sv:'आवाज़ पुष्टि और ध्वनि',sm:'डेटा प्रबंधन',eb:'पूरा बैकअप (JSON)',ec:'खाता निर्यात (CSV)',rd:'डेमो डेटा रीसेट',sa:'AI इंजन',ft:'भारत के 1.3 करोड़+ किराना दुकानों के लिए वॉइस-फर्स्ट काउंटर इंटेलिजेंस',tb:'← पीछे',tk:'ट्यूटोरियल छोड़ें'};
const DY = {
 en:{today:'Today',yday:'Yesterday',dago:'days ago',last:'Last',edit:'✏️ Edit Manually',respeak:'🎤 Re-speak',nop:'Samajh nahi aaya — dobara boliye',ambig:'Multiple matches — pick one (open Counter Ledger)',noamt:'Amount samajh nahi aaya — kitne rupaye likhne hain?',nofind:'Customer not found',noitem:'Item not found',noqty:'Quantity samajh nahi aayi',which:'Kaunse',newe:'New Entry',name:'Name',tag:'Landmark',save:'Save',listen:'Suno (Listen)',start:'Start Using BolKhata →',next:'Next →',idle:'Press Tap to Speak…',lis:'Listening…',nomic:'Speech not supported here — use the demo chips or type below',dup:'Duplicate entry detected — ',dup2:' already logged just now',force:'Force Save Anyway',cancel:'Cancel',done:'✓ Executed on Ledger',confirm:'Reset all data to the demo dataset?'},
 hi:{today:'आज',yday:'कल',dago:'दिन पहले',last:'आखिरी',edit:'✏️ हाथ से बदलें',respeak:'🎤 फिर बोलें',nop:'समझ नहीं आया — दोबारा बोलिए',ambig:'कई मिले — एक चुनिए',noamt:'राशि समझ नहीं आई — कितने रुपये लिखने हैं?',nofind:'ग्राहक नहीं मिला',noitem:'सामान नहीं मिला',noqty:'मात्रा समझ नहीं आई',which:'कौन से',newe:'नई एंट्री',name:'नाम',tag:'पहचान',save:'सेव',listen:'सुनो',start:'BolKhata शुरू करें →',next:'आगे →',idle:'बोलने के लिए टैप करें…',lis:'सुन रहा हूँ…',nomic:'यहाँ स्पीच उपलब्ध नहीं — डेमो चिप्स या टाइप करें',dup:'डुप्लिकेट एंट्री — ',dup2:' अभी दर्ज हो चुके हैं',force:'फिर भी सेव करें',cancel:'रद्द',done:'✓ खाते में दर्ज',confirm:'सारा डेटा डेमो पर रीसेट करें?'}
};
const T = k => DY[S.lang][k] || DY.en[k] || k;
const TUT = {
 en:[['1 · Tap & Speak — Bolo','Hold or tap the lavender mic (or press Spacebar) and speak in Hinglish. Tap again to finish. BolKhata never listens all the time, so a mischievous customer cannot add fake entries.'],
     ['2 · Try a Live Command','Tap a chip. It runs on the real ledger behind this card.'],
     ['3 · Fix, Edit & Check Stats','After every command an 8-second bar lets you Edit Manually or Re-speak. Open Statistics for monthly/yearly charts, and Settings for Dark Mode and Hindi.']],
 hi:[['1 · टैप करें और बोलें','बैंगनी माइक को दबाकर रखें या टैप करें (या Spacebar) और हिंग्लिश में बोलें। खत्म करने के लिए फिर टैप करें। BolKhata हमेशा नहीं सुनता, इसलिए शरारती ग्राहक नकली एंट्री नहीं डाल सकते।'],
     ['2 · लाइव कमांड आज़माएँ','किसी चिप को टैप करें। यह पीछे असली खाते पर चलती है।'],
     ['3 · सुधारें, बदलें, आँकड़े देखें','हर कमांड के बाद 8 सेकंड तक हाथ से बदलें या फिर बोलें। आँकड़े टैब में चार्ट हैं और सेटिंग्स में डार्क मोड व हिंदी।']]
};
const CH = ['Ramesh Sharma ke 140 rupaye udhaar likho aur 2 packet doodh kam karo','Priya Nair ne 300 rupaye jama kiye','Imran Shaikh ka hisaab dikhao'];
const DEMO = [['Multi-intent',CH[0]],['Duplicate Ramesh','Ramesh ke 200 rupaye udhaar likho'],['Fractional stock','Aadha kilo cheeni kam karo'],['Missing amount','Sunita Devi ke udhaar likho'],['New customer','Anil Gupta ke 300 rupaye udhaar likho']];

/* ---------- state ---------- */
function seed() {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const now = Date.now(), ago = (d, h = 11) => { const x = new Date(now - d * DAY); x.setHours(h, (d * 7) % 60, 0, 0); return +x; };
  const rows = [['Ramesh Sharma','Near Sai Mandir',840,'Atta 5kg',2,180],['Ramesh Yadav','Auto Stand',320,'Chai Patti & Doodh',1,120],['Sunita Devi','B-Wing 302',1250,'Monthly Rashan',3,640],['Suresh Patil','Chai Tapri',460,'Cheeni 3kg',0,150],['Imran Shaikh','Tailor Shop',190,'Biscuit & Oil',4,90],['Priya Nair','Green Park',0,'Settled ₹600',1,600]];
  const c = rows.map((x, i) => ({ id: 'c' + i, name: x[0], tag: x[1], bal: x[2], ln: x[3], lt: ago(x[4]) }));
  const it = [['Doodh (Milk)','packet',24,5,['doodh','milk','dudh']],['Cheeni (Sugar)','kg',18.5,5,['cheeni','chini','sugar']],['Basmati Chawal (Rice)','kg',32,8,['chawal','rice','basmati']],['Chakki Atta (Flour)','kg',25,8,['atta','aata','flour','chakki']],['Sunflower Tel (Oil)','litre',14,4,['tel','oil','sunflower']],['Chai Patti (Tea)','packet',12,3,['chai','tea','patti']],['Tata Salt (Namak)','packet',20,5,['namak','salt']],['Parle-G Biscuit','packet',35,10,['biscuit','parle-g','parleg','parle']]]
    .map((x, i) => ({ id: 'i' + i, name: x[0], unit: x[1], stock: x[2], low: x[3], al: x[4] }));
  const l = rows.map((x, i) => ({ t: c[i].lt, c: x[0], type: x[0] === 'Priya Nair' ? 'jama' : 'udhaar', note: x[3], amt: x[5], v: true }));
  l.push({ t: ago(0, 9), c: 'Suresh Patil', type: 'jama', note: 'UPI', amt: 200, v: true });
  for (let m = 0; m < 11; m++) for (let k = 0; k < 8; k++) {
    const t = +new Date(2026, m, 1 + (rnd() * 26 | 0), 9 + (rnd() * 10 | 0), rnd() * 60 | 0), x = rnd(), cu = c[rnd() * 6 | 0];
    if (x < .5) l.push({ t, c: cu.name, type: 'udhaar', note: NOTES[rnd() * 5 | 0], amt: Math.round((60 + rnd() * 900) / 10) * 10, v: rnd() < .6 });
    else if (x < .78) l.push({ t, c: cu.name, type: 'jama', note: 'Cash / UPI', amt: Math.round((50 + rnd() * 700) / 10) * 10, v: rnd() < .5 });
    else { const i = it[rnd() * 8 | 0]; l.push({ t, c: 'Store', type: 'stock', note: i.name, amt: 0, item: i.id, q: 3 + (rnd() * 12 | 0), dir: rnd() < .8 ? -1 : 1, v: rnd() < .5 }); }
  }
  return { c, i: it, l, lang: 'en', set: { shop: 'Shree Ganesh Kirana & General Store', owner: 'Shopkeeper', loc: '', upi: '', voice: true, theme: 'light', key: '' } };
}
let S; try { S = JSON.parse(localStorage.getItem(LS)); } catch (e) {} if (!S || !S.c) S = seed();
const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} };
const rel = t => { const n = Math.round((mid(Date.now()) - mid(t)) / DAY); return n <= 0 ? T('today') : n === 1 ? T('yday') : n + ' ' + T('dago'); };
let HL = {}, openId = null;

/* ---------- helpers: roll, dl, speech, chime ---------- */
function roll(el, to, fmt = x => String(Math.round(x))) {
  const from = +el.dataset.v || 0; el.dataset.v = to; const t0 = performance.now();
  (function f(n) { const p = Math.min(1, (n - t0) / 450); el.textContent = fmt(from + (to - from) * p); if (p < 1) requestAnimationFrame(f); })(t0);
}
function dl(name, txt, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
function say(x, force) { if (!force && !S.set.voice) return; try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(x); u.lang = 'hi-IN'; speechSynthesis.speak(u); } catch (e) {} }
function chime() {
  if (!S.set.voice) return;
  try { const a = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.connect(g); g.connect(a.destination); const s = a.currentTime + i * .12;
      g.gain.setValueAtTime(.001, s); g.gain.exponentialRampToValueAtTime(.2, s + .02); g.gain.exponentialRampToValueAtTime(.001, s + .35); o.start(s); o.stop(s + .4); });
  } catch (e) {}
}

/* ---------- navigation / theme / language ---------- */
function go(v) {
  $$('.view').forEach(e => { if (e.id !== 'v-' + v) { e.classList.remove('show'); setTimeout(() => { if (!e.classList.contains('show')) e.classList.remove('active'); }, 260); } });
  const e = $('#v-' + v); e.classList.add('active'); requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add('show')));
  $$('#side [data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === v)); openSide(false);
  $('#dock').hidden = v !== 'counter'; window.scrollTo({ top: 0, behavior: 'smooth' });
  if (v === 'stats') renderStats(); if (v === 'settings') renderSet();
}
function theme() { document.documentElement.dataset.theme = S.set.theme; $('#themeBtn').textContent = S.set.theme === 'dark' ? '☀️' : '🌙'; }
function setTheme(d) { S.set.theme = d ? 'dark' : 'light'; theme(); save(); if ($('#v-stats').classList.contains('active')) renderStats(); }
function applyLang() {
  document.documentElement.lang = S.lang;
  $$('[data-i18n]').forEach(e => { e.dataset.en = e.dataset.en || e.textContent; e.textContent = (S.lang === 'hi' && H[e.dataset.i18n]) || e.dataset.en; });
  if (!listening) $('#tr').textContent = T('idle');
  $$('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === S.lang));
  renderAll(); if (TC.isOpen) TC.render();
}
function setLang(l) { S.lang = l; save(); applyLang(); }

/* ---------- rendering ---------- */
function renderAll() { const h = HL; HL = {}; rK(); rC(h.c); rI(h.i); if ($('#v-stats').classList.contains('active')) renderStats(); }
function rK() {
  $('#shopn').textContent = `${S.set.shop} — ${S.set.owner}`;
  roll($('#k1'), S.c.reduce((a, c) => a + c.bal, 0), INR);
  roll($('#k2'), S.l.filter(e => e.type === 'jama' && e.t >= mid(Date.now())).reduce((a, e) => a + e.amt, 0), INR);
  roll($('#k3'), S.i.filter(i => i.stock <= i.low).length);
}
function hist(c) {
  return S.l.filter(e => e.c === c.name).sort((a, b) => b.t - a.t).slice(0, 6)
    .map(e => `<div class="h"><span class="mono">${fdt(e.t)}</span> · ${e.type} · ${esc(e.note)} · <b class="mono">${INR(e.amt)}</b></div>`).join('') || '—';
}
function rC(hl) {
  const q = $('#cq').value.toLowerCase();
  $('#clist').innerHTML = S.c.filter(c => (c.name + c.tag).toLowerCase().includes(q)).map(c =>
    `<div class="row ${c.id === hl ? 'flash' : ''}" data-id="${c.id}"><div class="rh"><div><b>${esc(c.name)}</b><small>${esc(c.tag)}</small><small>${T('last')}: ${esc(c.ln)} — ${rel(c.lt)}</small></div><b class="mono">${INR(c.bal)}</b></div><div class="acc ${openId === c.id ? 'open' : ''}">${hist(c)}</div></div>`).join('');
  if (hl) { const e = $(`#clist [data-id="${hl}"]`); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}
function rI(hl) {
  $('#ilist').innerHTML = S.i.map(i => { const low = i.stock <= i.low, p = Math.min(100, i.stock / (i.low * 6) * 100);
    return `<div class="row ${low ? 'low' : ''} ${i.id === hl ? 'flash' : ''}" data-id="${i.id}"><div class="rh"><b>${esc(i.name)}</b><b class="mono">${i.stock} ${i.unit}</b></div><div class="sb"><i style="width:${p}%"></i></div></div>`; }).join('');
  if (hl) { const e = $(`#ilist [data-id="${hl}"]`); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}

/* ---------- statistics ---------- */
const P = { mode: 'm', m: 10 };
let bars = [];
const periodL = () => S.l.filter(e => { const d = new Date(e.t); return d.getFullYear() === 2026 && (P.mode === 'y' || d.getMonth() === P.m); });
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
function renderStats() {
  const sel = $('#msel');
  if (!sel.options.length) sel.innerHTML = Array.from({ length: 11 }, (_, k) => 10 - k).map(m => `<option value="${m}">${new Date(2026, m, 1).toLocaleString('en', { month: 'long' })} 2026</option>`).join('');
  sel.value = P.m; sel.hidden = P.mode === 'y'; $('#fy').hidden = P.mode !== 'y';
  const L = periodL(), sum = ty => L.filter(e => e.type === ty).reduce((a, e) => a + e.amt, 0), iss = sum('udhaar'), col = sum('jama');
  roll($('#s1'), iss, INR); roll($('#s2'), col, INR); roll($('#s3'), iss ? col / iss * 100 : 0, x => x.toFixed(1) + '%'); roll($('#s4'), L.filter(e => e.v).length);
  chart(L);
  const mx = Math.max(1, ...S.c.map(c => c.bal));
  const vel = S.i.map(i => [i, L.filter(e => e.item === i.id && e.dir < 0).reduce((a, e) => a + e.q, 0)]).sort((a, b) => b[1] - a[1]).slice(0, 5), vm = Math.max(1, vel[0][1]);
  $('#topc').innerHTML = '<h4>Top credit customers</h4>' + [...S.c].sort((a, b) => b.bal - a.bal).slice(0, 5).map(c => `<div class="mv"><span>${esc(c.name)}</span><b class="mono">${INR(c.bal)}</b><div class="sb"><i style="width:0" data-w="${c.bal / mx * 100}"></i></div></div>`).join('');
  $('#topi').innerHTML = '<h4>Inventory velocity</h4>' + vel.map(([i, q]) => `<div class="mv"><span>${esc(i.name)}</span><b class="mono">${q}</b><div class="sb"><i style="width:0" data-w="${q / vm * 100}"></i></div></div>`).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => $$('#v-stats [data-w]').forEach(e => e.style.width = e.dataset.w + '%')));
  rT(L);
}
function chart(L) {
  const cv = $('#ch'), g = cv.getContext('2d'), w = cv.width = cv.clientWidth || 600, h = cv.height = 260, n = P.mode === 'y' ? 12 : 5;
  const B = Array.from({ length: n }, () => [0, 0]);
  L.forEach(e => { if (e.type === 'stock') return; const d = new Date(e.t), k = P.mode === 'y' ? d.getMonth() : Math.min(4, Math.floor((d.getDate() - 1) / 7)); B[k][e.type === 'udhaar' ? 0 : 1] += e.amt; });
  const mx = Math.max(1, ...B.flat()), bw = (w - 40) / n, ink = css('--ink-primary'), c1 = css('--accent-forest'), c2 = css('--accent-lavender-hover'), t0 = performance.now();
  const lab = i => P.mode === 'y' ? new Date(2026, i, 1).toLocaleString('en', { month: 'short' }) : 'W' + (i + 1);
  bars = [];
  B.forEach((b, i) => b.forEach((v, j) => { const bh = v / mx * (h - 50); bars.push({ x: 30 + i * bw + bw * .12 + j * bw * .38, y: h - 24 - bh, w: bw * .36, h: bh, txt: `${lab(i)} · ${j ? 'Jama' : 'Udhaar'}: ${INR(v)}` }); }));
  (function f(now) {
    const p = Math.min(1, (now - t0) / 600), e = 1 - Math.pow(1 - p, 3);
    g.clearRect(0, 0, w, h); g.font = '11px JetBrains Mono, monospace'; g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 1.5;
    bars.forEach((r, k) => { const hh = r.h * e; g.fillStyle = k % 2 ? c2 : c1; g.fillRect(r.x, h - 24 - hh, r.w, hh); g.strokeRect(r.x, h - 24 - hh, r.w, hh); });
    g.fillStyle = ink; B.forEach((_, i) => g.fillText(lab(i), 30 + i * bw + bw * .3, h - 8));
    g.beginPath(); g.moveTo(28, h - 24); g.lineTo(w, h - 24); g.stroke();
    if (p < 1) requestAnimationFrame(f);
  })(t0);
}
function rT(L) {
  const q = $('#lq').value.toLowerCase(), ty = $('#lt').value;
  const rows = L.filter(e => (!ty || e.type === ty) && (e.c + e.note).toLowerCase().includes(q)).sort((a, b) => b.t - a.t).slice(0, 150);
  $('#ltab').innerHTML = '<tr><th>Date</th><th>Customer</th><th>Type</th><th>Items / Notes</th><th>Amount (₹)</th></tr>' +
    rows.map(e => `<tr><td class="mono">${fdt(e.t)}</td><td>${esc(e.c)}</td><td>${e.type}</td><td>${esc(e.note)}</td><td class="mono">${e.amt ? INR(e.amt) : '—'}</td></tr>`).join('');
}
const csv = () => dl('bolkhata-ledger.csv', ['Date,Customer,Type,Notes,Amount'].concat(S.l.slice().sort((a, b) => a.t - b.t).map(e => [fdt(e.t), e.c, e.type, e.note, e.amt].map(x => '"' + String(x).replace(/"/g, '""') + '"').join(','))).join('\n'), 'text/csv');
function renderSet() {
  $$('[data-f]').forEach(i => i.value = S.set[i.dataset.f] || ''); $('#tgT').checked = S.set.theme === 'dark'; $('#tgV').checked = S.set.voice; $('#gk').value = S.set.key || '';
  $('#sum').textContent = `${S.c.length} customers • ${S.i.length} items • ${S.l.length} entries • ${(new Blob([JSON.stringify(S)]).size / 1024).toFixed(1)} KB`;
}

/* ---------- toast & modals ---------- */
let tT;
function toast(html, b) {
  const el = $('#toast');
  el.innerHTML = html + (b ? `<div class="tbtn"><button class="pill" id="te">${T('edit')}</button><button class="pill" id="tr2">${T('respeak')}</button></div>` : '') + '<i class="tp"></i>';
  if (b) { $('#te').onclick = b.edit; $('#tr2').onclick = b.re; }
  el.classList.add('show'); clearTimeout(tT); tT = setTimeout(() => el.classList.remove('show'), 8000);
}
function modal(html, cls, setup) {
  return new Promise(res => {
    const m = $('#modal'), s = m.firstElementChild; s.className = 'sheet ' + (cls || ''); s.innerHTML = html; m.classList.add('open');
    const done = v => { m.classList.remove('open'); res(v); };
    m.onclick = e => { if (e.target === m) done(null); };
    s.querySelectorAll('[data-x]').forEach(b => b.onclick = () => done(null));
    setup(s, done);
  });
}
const pick = cs => modal(`<h3>${T('which')} ${esc(cs[0].name.split(' ')[0])}?</h3><div class="two">${cs.map(c => `<button class="card pk" data-id="${c.id}"><b>${esc(c.name)}</b><small>${esc(c.tag)}</small><b class="mono">${INR(c.bal)}</b><small>${esc(c.ln)} — ${rel(c.lt)}</small></button>`).join('')}</div><p><button class="pill" data-x>✕</button></p>`, '',
  (s, d) => s.querySelectorAll('.pk').forEach(b => b.onclick = () => d(S.c.find(c => c.id === b.dataset.id))));
const keypad = (title, init) => modal(`<h3>${title}</h3><div class="mono disp" id="kd">${init || '0'}</div><div class="pad">${[1,2,3,4,5,6,7,8,9,'.',0,'⌫'].map(k => `<button class="pill" data-k="${k}">${k}</button>`).join('')}</div><div class="two"><button class="pill" id="kr">${T('respeak')}</button><button class="pill cta" id="ko">✓ OK</button></div><p><button class="pill" data-x>✕</button></p>`, '',
  (s, d) => { let v = init ? String(init) : ''; const sh = () => s.querySelector('#kd').textContent = v || '0';
    s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; v = k === '⌫' ? v.slice(0, -1) : (k === '.' && v.includes('.')) ? v : v + k; sh(); });
    s.querySelector('#ko').onclick = () => d(parseFloat(v) || null); s.querySelector('#kr').onclick = () => { d(null); listen(); }; });
const dupWarn = amt => modal(`<h3>⚠️ ${T('dup')}${INR(amt)}${T('dup2')}</h3><div class="two"><button class="pill" data-x>${T('cancel')}</button><button class="pill cta" id="fs">${T('force')}</button></div>`, 'amber', (s, d) => s.querySelector('#fs').onclick = () => d(true));
const newEntry = (k, name = '') => modal(`<h3>${T('newe')}</h3><label>${T('name')}<input class="in" id="nn" value="${esc(name)}"></label>${k === 'c' ? `<label>${T('tag')}<input class="in" id="nt"></label>` : `<label>Unit<select class="in" id="nu"><option>packet<option>kg<option>litre</select></label><label>Stock<input class="in" id="ns" type="number" value="0"></label>`}<p><button class="pill cta" id="nsv">✓ ${T('save')}</button> <button class="pill" data-x>✕</button></p>`, 'drawer',
  (s, d) => s.querySelector('#nsv').onclick = () => {
    const n = s.querySelector('#nn').value.trim(); if (!n) return; let o;
    if (k === 'c') { o = { id: 'c' + Date.now(), name: n, tag: s.querySelector('#nt').value || '—', bal: 0, ln: 'New', lt: Date.now() }; S.c.push(o); }
    else { o = { id: 'i' + Date.now(), name: n, unit: s.querySelector('#nu').value, stock: +s.querySelector('#ns').value || 0, low: 3, al: [n.toLowerCase()] }; S.i.push(o); }
    save(); renderAll(); d(o); });

/* ---------- command execution ---------- */
let batch = null;
async function run(text, inline) {
  const acts = Parser.parse(text, S.c, S.i);
  if (!acts.length) { toast(T('nop')); return null; }
  batch = { snap: JSON.stringify([S.c, S.i, S.l]), rec: Parser.recent.slice(), acts };
  return exec(acts, inline);
}
async function exec(acts, inline) {
  const lines = [];
  for (const a of acts) { const r = await one(a, inline); if (r) lines.push(r); }
  if (!lines.length) return [];
  save(); renderAll();
  if (!inline) { chime(); say(lines.map(l => l.say).join('. ')); toast(lines.map(l => `<div>${l.html}</div>`).join(''), { edit: editManual, re: () => { undo(); listen(); } }); }
  return lines;
}
function undo() { [S.c, S.i, S.l] = JSON.parse(batch.snap); Parser.recent.length = 0; Parser.recent.push(...batch.rec); save(); renderAll(); }
async function editManual() {
  undo(); const a = batch.acts.find(x => x.amount != null || x.qty != null); if (!a) return;
  const k = a.amount != null ? 'amount' : 'qty', v = await keypad(T('edit'), a[k]); if (v != null) a[k] = v; exec(batch.acts);
}
async function one(a, inline) {
  const I = a.intent, money = I === 'add_udhaar' || I === 'record_payment';
  a.customers = a.customers.map(x => S.c.find(y => y.id === x.id)).filter(Boolean);
  a.pick = a.pick ? S.c.find(y => y.id === a.pick.id) || null : null;
  a.item = a.item ? S.i.find(y => y.id === a.item.id) || null : null;
  if (money || I === 'check_history') {
    let c = a.pick || (a.customers.length === 1 ? a.customers[0] : null);
    if (!c && a.customers.length > 1) { if (inline) return { html: T('ambig'), say: '' }; c = await pick(a.customers); if (!c) return null; }
    if (!c && a.newName) { if (inline) return { html: T('nofind') + ': ' + esc(a.newName), say: '' }; c = await newEntry('c', a.newName); if (!c) return null; }
    if (!c) { toast(T('nofind')); return null; }
    a.pick = c;
    if (I === 'check_history') { openId = c.id; HL.c = c.id; return { html: `${esc(c.name)}: <b>${INR(c.bal)}</b>`, say: `${c.name} ka baaki ${c.bal} rupaye hai` }; }
    let amt = a.amount;
    if (!(amt > 0)) { if (inline) return { html: T('noamt'), say: '' }; amt = await keypad(T('noamt')); if (!(amt > 0)) return null; a.amount = amt; }
    const key = c.id + '|' + I + '|' + amt;
    if (!inline && Parser.dup(key) && !(await dupWarn(amt))) return null;
    Parser.mark(key);
    const pay = I === 'record_payment'; c.bal = Math.max(0, c.bal + (pay ? -amt : amt)); c.ln = pay ? 'Jama (voice)' : 'Udhaar (voice)'; c.lt = Date.now();
    S.l.push({ t: Date.now(), c: c.name, type: pay ? 'jama' : 'udhaar', note: c.ln, amt, v: true }); HL.c = c.id;
    return { html: `${esc(c.name)} ${pay ? '−' : '+'}<b>${INR(amt)}</b> → ${INR(c.bal)}`, say: `${c.name} ka ${amt} rupaye ${pay ? 'jama' : 'udhaar'} likh diya` };
  }
  let it = a.item;
  if (!it && a.newItem) { if (inline) return { html: T('noitem') + ': ' + esc(a.newItem), say: '' }; it = await newEntry('i', a.newItem); if (!it) return null; a.item = it; }
  if (!it) { toast(T('noitem')); return null; }
  if (!(a.qty > 0)) { toast(T('noqty')); return null; }
  const sg = I === 'add_stock' ? 1 : -1; it.stock = Math.max(0, +(it.stock + sg * a.qty).toFixed(3));
  S.l.push({ t: Date.now(), c: 'Store', type: 'stock', note: `${it.name} ${sg > 0 ? '+' : '−'}${a.qty} ${it.unit}`, amt: 0, item: it.id, q: a.qty, dir: sg, v: true }); HL.i = it.id;
  return { html: `${esc(it.name)} ${sg > 0 ? '+' : '−'}<b>${a.qty} ${it.unit}</b> → ${it.stock}`, say: `${it.name} stock ab ${it.stock} ${it.unit} hai` };
}

/* ---------- voice: recognition + waveform ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let listening = false, rec = null, stream = null, analyser = null, actx = null, tr = '', t0 = 0, skipUp = false;
let alts = [], micLang = localStorage.getItem('bk_mlang') || 'hi-IN';
const bestOf = a => { let b = a[0] || '', bs = -1; for (const x of new Set(a)) { if (!x) continue; const p = Parser.parse(x, S.c, S.i), sc = p.length * 3 + p.filter(q => q.amount > 0 || q.qty > 0).length * 2 + p.filter(q => q.customers.length === 1 || q.item).length * 2 - p.filter(q => q.newName || q.newItem).length; if (sc > bs) { bs = sc; b = x; } } return b; };
function listen() {
  if (listening) { stopL(true); return; }
  try { speechSynthesis.cancel(); } catch (e) {}
  listening = true; tr = ''; t0 = Date.now(); $('#mic').classList.add('rec'); $('#tr').textContent = T('lis');
  alts = [];
  if (SR) {
    rec = new SR(); rec.lang = micLang; rec.interimResults = true; rec.maxAlternatives = 5; rec.continuous = true;
    rec.onresult = e => { alts = Array.from({ length: 5 }, (_, k) => [...e.results].map(r => (r[k] || r[0]).transcript).join(' ').trim()); tr = alts[0]; $('#tr').textContent = tr; };
    rec.onerror = ev => { if (ev.error === 'no-speech' || ev.error === 'aborted') return; $('#tr').textContent = 'Mic error: ' + ev.error; stopL(true); };
    rec.onend = () => { if (listening) stopL(false); };
    try { rec.start(); } catch (e) {}
  } else toast(T('nomic'));
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) navigator.mediaDevices.getUserMedia({ audio: true }).then(s => {
    if (!listening) { s.getTracks().forEach(x => x.stop()); return; }
    stream = s; actx = new (window.AudioContext || window.webkitAudioContext)(); analyser = actx.createAnalyser(); analyser.fftSize = 64; actx.createMediaStreamSource(s).connect(analyser);
  }).catch(() => { analyser = null; });
}
function stopL(cancel) {
  if (!listening) return; listening = false; $('#mic').classList.remove('rec');
  try { rec && rec.stop(); } catch (e) {}
  if (stream) stream.getTracks().forEach(x => x.stop()); if (actx) actx.close().catch(() => {}); stream = analyser = actx = null;
  if (cancel) { $('#tr').textContent = T('idle'); return; }
  setTimeout(() => { const x = bestOf(alts.length ? alts : [tr]).trim(); $('#tr').textContent = x || T('idle'); if (x) run(x); }, 600);
}
function demo(text) {
  if (listening) stopL(true); listening = true; $('#mic').classList.add('rec'); let i = 0;
  const iv = setInterval(() => { i += 2; $('#tr').textContent = text.slice(0, i); if (i >= text.length) { clearInterval(iv); listening = false; $('#mic').classList.remove('rec'); run(text); } }, 25);
}
const micDown = () => { if (listening) { stopL(false); skipUp = true; return; } listen(); };
const micUp = () => { if (skipUp) { skipUp = false; return; } if (listening && Date.now() - t0 > 500) stopL(false); };
const cv = $('#wave'), wg = cv.getContext('2d'); let lv = 0;
function wave(ts) {
  requestAnimationFrame(wave); if ($('#dock').hidden) return;
  const w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight; let tg = .14;
  if (listening) { if (analyser) { const d = new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(d); tg = .15 + d.reduce((a, b) => a + b, 0) / d.length / 160; } else tg = .5 + .3 * Math.sin(ts / 130); }
  lv += (tg - lv) * .15; wg.fillStyle = css('--accent-lavender-hover');
  for (let i = 0, n = Math.floor(w / 9); i < n; i++) { const a = (Math.sin(ts / 400 + i * .45) + 1) / 4 + .5 * Math.abs(Math.sin(ts / 230 - i * .2)), bh = Math.max(3, h * lv * a * (listening ? 1 : .6)); wg.fillRect(i * 9, (h - bh) / 2, 5, bh); }
}

/* ---------- tutorial controller ---------- */
const TC = {
  isOpen: false, step: 1,
  show(s) { this.isOpen = true; this.step = s || 1; $('#tut').hidden = false; document.body.style.overflow = 'hidden'; this.render(); },
  hide() { this.isOpen = false; $('#tut').hidden = true; document.body.style.overflow = ''; try { speechSynthesis.cancel(); } catch (e) {} localStorage.setItem('bolkhata_tutorial_seen', 'true'); },
  move(d) { if (this.step + d > 3) { this.hide(); go('counter'); $('#mic').focus(); return; } this.step = Math.max(1, this.step + d); this.render(); },
  render() {
    const s = this.step, [h, p] = TUT[S.lang][s - 1];
    $('#tbody').innerHTML = `<h3>${h}</h3><p>${p}</p>` + (s === 1 ? `<button class="pill" id="tl">🔊 ${T('listen')}</button>` : '') +
      (s === 2 ? `<div class="chips" style="flex-wrap:wrap">${CH.map((c, i) => `<button class="pill" data-ch="${i}" style="white-space:normal">${c}</button>`).join('')}</div><div id="tres"></div>` : '');
    $('#tdots').innerHTML = [1, 2, 3].map(i => `<i class="d ${i === s ? 'on' : ''}"></i>`).join('') + ` ${s} / 3`;
    $('#tback').disabled = s === 1; $('#tnext').textContent = s === 3 ? T('start') : T('next');
    if (s === 1) $('#tl').onclick = () => say(p, true);
    $$('#tbody [data-ch]').forEach(b => b.onclick = async () => {
      b.disabled = true; const L = await run(CH[b.dataset.ch], true); b.disabled = false;
      $('#tres').innerHTML = L && L.length ? `<div class="res">${L.map(l => l.html).join('<br>')}</div><span class="badge">${T('done')}</span>` : `<div class="res">${T('nop')}</div>`;
    });
  }
};

/* ---------- wiring ---------- */
$$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
$$('.replay').forEach(b => b.onclick = () => { openSide(false); TC.show(1); });
$('#tryTut').onclick = () => { go('counter'); TC.show(1); };
$('#tnext').onclick = () => TC.move(1); $('#tback').onclick = () => TC.move(-1); $('#tskip').onclick = () => TC.hide(); $('#tx').onclick = () => TC.hide();
$('#tut').onclick = e => { if (e.target === $('#tut')) TC.hide(); };
$('#langBtn').onclick = () => setLang(S.lang === 'en' ? 'hi' : 'en');
$$('.seg [data-l]').forEach(b => b.onclick = () => setLang(b.dataset.l));
$('#themeBtn').onclick = () => setTheme(S.set.theme !== 'dark'); $('#tgT').onchange = e => setTheme(e.target.checked);
$('#tgV').onchange = e => { S.set.voice = e.target.checked; save(); };
$$('[data-f]').forEach(i => i.oninput = () => { S.set[i.dataset.f] = i.value; save(); rK(); });
$('#gk').oninput = e => { S.set.key = e.target.value; save(); $('#gs').textContent = e.target.value ? 'Gemini key saved locally — the Local Hinglish Engine still handles all parsing.' : 'Gemini API key not set — running Local Hinglish Engine (100% Free & Offline-Ready)'; };
$('#bk').onclick = () => dl('bolkhata-backup.json', JSON.stringify({ customers: S.c, inventory: S.i, ledger: S.l }, null, 2), 'application/json');
$('#ec2').onclick = csv; $('#csv').onclick = csv;
$('#rst').onclick = () => { if (!confirm(T('confirm'))) return; localStorage.removeItem(LS); S = seed(); theme(); applyLang(); renderSet(); };
$('#addC').onclick = () => newEntry('c'); $('#addI').onclick = () => newEntry('i');
$('#cq').oninput = () => rC();
$('#clist').onclick = e => { const r = e.target.closest('.row'); if (!r) return; const a = r.querySelector('.acc'), was = a.classList.contains('open'); $$('#clist .acc').forEach(x => x.classList.remove('open')); if (!was) a.classList.add('open'); openId = was ? null : r.dataset.id; };
$$('[data-pm]').forEach(b => b.onclick = () => { P.mode = b.dataset.pm; $$('[data-pm]').forEach(x => x.classList.toggle('on', x === b)); renderStats(); });
$('#msel').onchange = e => { P.m = +e.target.value; renderStats(); };
$('#lq').oninput = () => rT(periodL()); $('#lt').onchange = () => rT(periodL());
$('#chips').innerHTML = DEMO.map((d, i) => `<button class="pill" data-d="${i}">${d[0]}</button>`).join('');
$$('#chips [data-d]').forEach(b => b.onclick = () => demo(DEMO[b.dataset.d][1]));
const mic = $('#mic'); mic.onpointerdown = e => { e.preventDefault(); micDown(); }; mic.onpointerup = micUp; mic.onpointercancel = micUp;
const spaceOK = () => $('#v-counter').classList.contains('show') && !TC.isOpen && !$('#modal').classList.contains('open') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (TC.isOpen) TC.hide(); openSide(false); return; }
  if (e.code === 'Space' && !e.repeat && spaceOK()) { e.preventDefault(); micDown(); }
});
addEventListener('keyup', e => { if (e.code === 'Space' && spaceOK()) { e.preventDefault(); micUp(); } });
$('#ch').onmousemove = e => { const r = $('#ch').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, b = bars.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h), t = $('#tip');
  if (b) { t.textContent = b.txt; t.style.display = 'block'; t.style.left = e.clientX + 12 + 'px'; t.style.top = e.clientY + 12 + 'px'; } else t.style.display = 'none'; };
$('#ch').onmouseleave = () => $('#tip').style.display = 'none';
(() => { const s = 'Ramesh Sharma ke 140 rupaye udhaar likho aur 2 packet doodh kam karo', el = $('#tw'), pv = $('#pv'); let i = 0;
  setInterval(() => { i = (i + 1) % (s.length + 40); el.textContent = s.slice(0, Math.min(i, s.length)); pv.classList.toggle('on', i >= s.length); }, 60); })();

/* sidebar */
const side = $('#side'), scrim = $('#scrim');
function openSide(o) { side.classList.toggle('open', o); scrim.classList.toggle('open', o); $('#burger').setAttribute('aria-expanded', o); }
$('#burger').onclick = () => openSide(!side.classList.contains('open'));
$('#sclose').onclick = scrim.onclick = () => openSide(false);

/* mic language + typed fallback */
const ml = $('#mlang'), sl = () => ml.textContent = '🎙 ' + (micLang === 'hi-IN' ? 'Hindi mic (हिं)' : 'English-India mic');
ml.onclick = () => { micLang = micLang === 'hi-IN' ? 'en-IN' : 'hi-IN'; localStorage.setItem('bk_mlang', micLang); sl(); }; sl();
$('#typed').onkeydown = e => { if (e.key === 'Enter' && e.target.value.trim()) { run(e.target.value.trim()); e.target.value = ''; } };

/* landing liveliness */
const MQ = ['Ramesh Sharma +₹140 udhaar','Doodh −2 packet','Sunita Devi jama ₹300','Cheeni −0.5 kg','Imran Shaikh ka hisaab','Atta +20 kg aaya','Priya Nair settle ₹600'];
$('.mq').innerHTML = [...MQ, ...MQ].map(x => `<span>● ${x}</span>`).join('');
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || e.target.classList.contains('in')) return; e.target.classList.add('in');
  e.target.querySelectorAll('[data-count]').forEach(n => roll(n, +n.dataset.count, x => Math.round(x) + n.dataset.suf));
}), { threshold: .2 });
$$('.rv').forEach(e => io.observe(e));
$$('.tilt').forEach(c => { c.onmousemove = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-3px)`; }; c.onmouseleave = () => c.style.transform = ''; });
$$('[data-say]').forEach(b => b.onclick = () => { go('counter'); setTimeout(() => demo(b.dataset.say), 600); });

theme(); applyLang(); go('home'); requestAnimationFrame(wave);
})();
