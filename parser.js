(function () {
  const O = o => Object.assign(Object.create(null), o);
  const NUM = O({ ek:1,do:2,teen:3,chaar:4,char:4,paanch:5,panch:5,chhe:6,saat:7,aath:8,nau:9,das:10,gyarah:11,barah:12,pandrah:15,bees:20,pachees:25,tees:30,chalis:40,pachas:50,saath:60,sattar:70,assi:80,nabbe:90,unnis:19,untis:29,sau:100,hazaar:1000,hajar:1000,aadha:.5,adha:.5,pav:.25,paav:.25,sawa:1.25,dedh:1.5,dhai:2.5 });
  const UNIT = O({ kilo:['kg',1],kilos:['kg',1],kg:['kg',1],kilogram:['kg',1],gram:['kg',.001],grams:['kg',.001],g:['kg',.001],gm:['kg',.001],packet:['packet',1],packets:['packet',1],pkt:['packet',1],peti:['packet',1],litre:['litre',1],liter:['litre',1],ltr:['litre',1],l:['litre',1] });
  const CUR = new Set(['rupaye','rupees','rupay','rupaiye','rs']);
  NUM.tin = 3; NUM.sava = 1.25;
  ['paket','paiket','packit'].forEach(u => UNIT[u] = ['packet', 1]);
  ['rupye','rupe','rupey','rupya'].forEach(c => CUR.add(c));
  const KW = new Set('udhaar udhar likho add baki baaki khata de diya jama diye paid bhar clear settle wapas kam minus nikal nikalo becha deduct stock se aaya aayi restock bhara hisaab hisab balance kitna batao dikhao ke ka ki ko ne hai kar karo kiye kiya kare naya nayi new customer rupaye rupees rupay rs ek'.split(' '));
  const INT = [
    ['check_history', /hisaab|hisab|balance|kitna|batao|dikhao/],
    ['add_stock', /stock add|add stock|aaya|aayi|restock|bhara/],
    ['deduct_stock', /\b(?:kam|minus|nikal|nikalo|becha|deduct)\b|stock se/],
    ['add_udhaar', /de diya/],
    ['record_payment', /jama|diye|paid|diya|\bbhar|clear|settle|wapas/],
    ['add_udhaar', /udhaar|udhar|likho|\badd\b|baki|baaki|khata/]
  ];
  INT[5][1] = /udhaar|udhar|likho|likh|\badd\b|baki|baaki|khata/;
  ['likh','likhiye','dijiye','kijiye'].forEach(w => KW.add(w));

  /* Devanagari → Latin so hi-IN speech output parses */
  const DC = {क:'k',ख:'kh',ग:'g',घ:'gh',च:'ch',छ:'chh',ज:'j',झ:'jh',ट:'t',ठ:'th',ड:'d',ढ:'dh',ण:'n',त:'t',थ:'th',द:'d',ध:'dh',न:'n',प:'p',फ:'f',ब:'b',भ:'bh',म:'m',य:'y',र:'r',ल:'l',व:'v',श:'sh',ष:'sh',स:'s',ह:'h'};
  const DV = {अ:'a',आ:'aa',इ:'i',ई:'i',उ:'u',ऊ:'u',ए:'e',ऐ:'ai',ओ:'o',औ:'au',ऑ:'o'};
  const DM = {'ा':'a','ि':'i','ी':'i','ु':'u','ू':'u','े':'e','ै':'ai','ो':'o','ौ':'au','ॉ':'o'};
  function dev(s) {
    s = s.replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d));
    return s.replace(/[\u0900-\u097F]+/g, w => {
      let o = '', lc = false;
      for (const ch of w) {
        if (DC[ch]) { o += DC[ch] + 'a'; lc = true; }
        else if (DM[ch] !== undefined) { if (lc && o.endsWith('a')) o = o.slice(0, -1); o += DM[ch]; lc = false; }
        else if (ch === '्') { o = o.slice(0, -1); lc = false; }
        else if (DV[ch]) { o += DV[ch]; lc = false; }
        else if (ch === 'ं' || ch === 'ँ') { o += 'n'; lc = false; }
      }
      return lc && o.endsWith('a') ? o.slice(0, -1) : o;
    });
  }

  const MUL = w => w === 'sau' || w === 'hazaar' || w === 'hajar';
  const val = w => /^\d+(\.\d+)?$/.test(w) ? parseFloat(w) : (w in NUM ? NUM[w] : null);
  const norm = s => s.toLowerCase()
    .replace(/₹\s*(\d)/g, '$1 rupaye ')
    .replace(/(\d)\s*(kg|gm|g|ltr|l|rs|packets?|pkt)\b/g, '$1 $2 ')
    .replace(/\brs\.?\s*(\d+)/g, '$1 rupaye ')
    .replace(/\.(?!\d)/g, ' ')
    .replace(/[^\p{L}\p{N}.\-\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const cap = s => s.replace(/\b\p{L}/gu, c => c.toUpperCase());

  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const ph = s => s.replace(/[ou]/g, 'u').replace(/(.)\1+/g, '$1').replace(/w/g, 'v').replace(/h$/, '');
  const sim = (a, b) => { a = ph(a); b = ph(b); return 1 - lev(a, b) / Math.max(a.length, b.length, 1); };

  function nums(tk) {
    const o = [];
    for (let i = 0; i < tk.length; i++) {
      let v = val(tk[i]); if (v == null) continue; let j = i;
      if (!MUL(tk[i]) && MUL(tk[j + 1])) {
        v *= NUM[tk[j + 1]]; j++;
        const x = val(tk[j + 1]);
        if (x != null && !MUL(tk[j + 1]) && !MUL(tk[j + 2]) && x < v) { v += x; j++; }
      }
      o.push({ v, i, j }); i = j;
    }
    return o;
  }

  function matchCust(free, C) {
    let best = 0, res = [];
    for (const c of C) {
      let sc = 0;
      for (const p of c.name.toLowerCase().split(' ')) {
        const m = Math.max(0, ...free.map(w => w.length > 2 ? sim(w, p) : 0));
        if (m >= .78) sc += m;
      }
      if (sc > best + .001) { best = sc; res = [c]; }
      else if (sc > 0 && Math.abs(sc - best) < .001) res.push(c);
    }
    return res;
  }

  function matchItem(free, I) {
    let b = 0, r = null;
    for (const it of I) for (const a of it.al) for (const w of free) {
      if (w.length < 3) continue;
      const s = sim(w, a);
      if (s > b && s >= .8) { b = s; r = { item: it, tok: w }; }
    }
    return r;
  }

  const P = { recent: [], lev, sim };
  P.dup = key => { const n = Date.now(); return P.recent.some(r => r.k === key && n - r.t <= 30000); };
  P.mark = key => P.recent.push({ k: key, t: Date.now() });

  P.parse = (text, C, I) => {
    text = dev(text.normalize('NFC'));
    const out = []; let carry = [];
    for (const raw of text.split(/\s+(?:aur|and|tatha)\s+|\s*[,&]\s*/i)) {
      const s = norm(raw); if (!s) continue;
      const tk = s.split(' '), used = new Set();
      const f = INT.find(x => x[1].test(s));
      let intent = f && f[0], amount = null, qty = null, unit = null, loose = null;
      for (const g of nums(tk)) {
        for (let k = g.i; k <= g.j; k++) used.add(k);
        const nx = tk[g.j + 1];
        if (CUR.has(nx)) { amount = g.v; used.add(g.j + 1); }
        else if (nx in UNIT) { qty = +(g.v * UNIT[nx][1]).toFixed(3); unit = UNIT[nx][0]; used.add(g.j + 1); }
        else if (g.i === g.j && (tk[g.i] === 'pav' || tk[g.i] === 'paav')) { qty = .25; unit = 'kg'; }
        else if (loose == null) loose = g.v;
      }
      if (!intent && amount != null) intent = 'add_udhaar';
      if (!intent) continue;
      const money = intent === 'add_udhaar' || intent === 'record_payment', hist = intent === 'check_history';
      if (money && amount == null && loose != null) amount = loose;
      if (!money && !hist && qty == null && loose != null) qty = loose;
      let free = tk.filter((w, i) => !used.has(i) && !KW.has(w) && !(w in UNIT) && !CUR.has(w) && w.length > 1);
      const m = money || hist ? null : matchItem(free, I);
      if (m) free = free.filter(w => w !== m.tok);
      let cust = money || hist ? matchCust(free, C) : [];
      if (!cust.length && money && carry.length) cust = carry;
      if (cust.length) carry = cust;
      const nm = cust.length ? '' : free.join(' ');
      out.push({
        intent, amount, qty, unit, customers: cust, item: m ? m.item : null,
        newName: (money || hist) && nm ? cap(nm) : '',
        newItem: !money && !hist && !m && free.length ? cap(free.join(' ')) : ''
      });
    }
    return out;
  };
  window.Parser = P;
})();
