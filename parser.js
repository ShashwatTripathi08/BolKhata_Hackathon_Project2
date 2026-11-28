/* BolKhata local Hinglish NLP engine — zero API keys, fully deterministic. */
(function (g) {
  'use strict';
  const D = o => Object.assign(Object.create(null), o);
  const NUM = D({ ek:1, do:2, teen:3, tin:3, chaar:4, char:4, paanch:5, panch:5, chhe:6, chah:6, saat:7, aath:8, nau:9, das:10, gyarah:11, barah:12, terah:13, chaudah:14, pandrah:15, solah:16, satrah:17, atharah:18, unnis:19, bees:20, untis:29, tees:30, chalis:40, pachas:50, saath:60, sattar:70, assi:80, nabbe:90, sau:100, hazaar:1000, hazar:1000 });
  const FRAC = D({ aadha:.5, aadhe:.5, adha:.5, pav:.25, paav:.25, sawa:1.25, dedh:1.5, dhai:2.5 });
  const MULT = D({ sau:100, hazaar:1000, hazar:1000 });
  const CURR = new Set(['rupaye','rupaya','rupees','rupee','rs','rupay','rupiye']);
  const UNIT = D({ kilo:'kg', kg:'kg', kgs:'kg', kilogram:'kg', gram:'g', grams:'g', g:'g', gm:'g', packet:'packet', packets:'packet', pkt:'packet', pack:'packet', litre:'litre', liter:'litre', litres:'litre', ltr:'litre', l:'litre', peti:'peti', ml:'ml' });
  const KW = {
    hist: ['hisaab','hisab','balance','kitna','batao','dikhao','dikha'],
    addStock: ['aaya','aayi','restock','bhara','bhari'],
    ded: ['kam','minus','nikal','nikalo','becha','bech','deduct'],
    strongPay: ['jama','paid','clear','settle','wapas'],
    strongUdh: ['udhaar','udhar','baki','baaki','khata','likho','likh','add'],
    weakPay: ['diye','diya','bhar']
  };
  const STOP = new Set(['ke','ka','ki','ko','ne','se','mein','me','ji','bhai','ben','sahab','sahib','hai','hain','karo','kar','karna','kardo','kiye','kiya','do','de','liye','le','lo','ye','yeh','stock','add','aur','and','tatha','the','of','for','par','pe','ab','abhi','please','plz','mera','meri','wo','woh']);
  const ALLKW = new Set([].concat(...Object.values(KW)));

  function levenshtein(a, b) {
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    return d[m][n];
  }
  function sim(a, b) {
    if (a === b) return 1;
    if (Math.min(a.length, b.length) <= 3) return 0; // short tokens must match exactly
    return 1 - levenshtein(a, b) / Math.max(a.length, b.length);
  }

  function tokenize(s) {
    return s.toLowerCase()
      .replace(/₹\s*([\d.]+)/g, ' $1 rupaye ')
      .replace(/([\d.]+)\s*rs\.?(?=\s|$)/g, ' $1 rupaye ')
      .replace(/(\d),(\d{3})/g, '$1$2')
      .replace(/(\d)([a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2')
      .replace(/,/g, ' , ')
      .replace(/[^a-z0-9.,\s\u0900-\u097f-]/g, ' ')
      .replace(/\.(?!\d)/g, ' ')
      .split(/\s+/).filter(Boolean);
  }
  function splitClauses(T) {
    const out = [[]];
    T.forEach(t => { if (t === ',' || t === 'aur' || t === 'and' || t === 'tatha') out.push([]); else out[out.length - 1].push(t); });
    return out.filter(c => c.length);
  }

  // Reads Hindi/digit numbers: "dedh sau"→150, "paanch sau"→500, "do hazaar paanch sau"→2500
  function numberAt(T, i) {
    const t = T[i]; let v, len = 1;
    if (/^\d+(\.\d+)?$/.test(t)) v = parseFloat(t);
    else if (t in FRAC) v = FRAC[t];
    else if (t in NUM) v = NUM[t];
    else return null;
    if (T[i + 1] in MULT && !(t in MULT)) { v *= MULT[T[i + 1]]; len = 2; }
    if (v >= 100 && (len === 2 || t in MULT)) {
      const r = numberAt(T, i + len);
      if (r && r.v < v && !(T[i + len] in MULT) && !(T[i + len] in FRAC) && !(T[i + len + r.len] in UNIT)) { v += r.v; len += r.len; }
    }
    return { v, len };
  }

  // Unit-bound binding: number+rupaye → currency ONLY; number+kg/packet/… → quantity ONLY.
  function scanNumbers(T) {
    let cur = null, qty = null; const used = new Set();
    for (let i = 0; i < T.length; i++) {
      const n = numberAt(T, i);
      if (n) {
        const nx = T[i + n.len];
        if (CURR.has(nx) && cur == null) { cur = n.v; for (let k = 0; k <= n.len; k++) used.add(i + k); i += n.len; continue; }
        if (nx in UNIT && qty == null) { qty = { v: n.v, unit: UNIT[nx] }; for (let k = 0; k <= n.len; k++) used.add(i + k); i += n.len; continue; }
      } else if (CURR.has(T[i]) && cur == null) {
        const m = numberAt(T, i + 1);
        if (m && !(T[i + 1 + m.len] in UNIT)) { cur = m.v; for (let k = 0; k <= m.len; k++) used.add(i + k); i += m.len; }
      }
    }
    return { cur, qty, used };
  }

  const isSkip = t => STOP.has(t) || ALLKW.has(t) || CURR.has(t) || t in UNIT || t in NUM || t in FRAC || /^[\d.]+$/.test(t);
  const titleCase = s => s.replace(/\b\w/g, c => c.toUpperCase());

  function matchItem(cand, inv) {
    let best = null, bs = 0; const idx = new Set();
    for (const it of inv) {
      let s = 0; const hit = [];
      for (const [i, t] of cand) for (const al of it.aliases) {
        const x = sim(t, al); if (x > s) s = x; if (x >= .8) hit.push(i);
      }
      if (s > bs) { bs = s; best = it; idx.clear(); hit.forEach(h => idx.add(h)); }
    }
    return bs >= .8 ? { item: best, idx } : null;
  }

  function matchCustomer(cand, custs) {
    let top = 0; const scored = custs.map(c => {
      let s = 0;
      for (const part of c.name.toLowerCase().split(/\s+/)) {
        let b = 0; for (const [, t] of cand) { const x = sim(t, part); if (x > b) b = x; }
        if (b >= .78) s += b;
      }
      if (s > top) top = s; return { id: c.id, s };
    });
    if (top < .78) return null;
    const ids = scored.filter(x => x.s >= top - .05).map(x => x.id);
    return ids.length === 1 ? { id: ids[0] } : { cands: ids };
  }

  function parse(text, ctx) {
    const clauses = splitClauses(tokenize(text));
    const actions = []; let prev = null;
    for (const T of clauses) {
      const has = ws => ws.some(w => T.includes(w));
      const { cur, qty, used } = scanNumbers(T);
      const stockW = T.includes('stock');
      const addS = has(KW.addStock) || (stockW && T.includes('add'));
      const ded = !addS && (has(KW.ded) || (stockW && T.includes('se')));
      const stockAct = (addS || ded) && qty != null;
      const deDiya = T.some((w, i) => w === 'de' && (T[i + 1] === 'diya' || T[i + 1] === 'diye'));
      let money = has(KW.strongPay) ? 'record_payment' : (has(KW.strongUdh) || deDiya) ? 'add_udhaar' : has(KW.weakPay) ? 'record_payment' : null;
      if (!money && cur != null) money = 'add_udhaar';
      const hist = has(KW.hist) && cur == null;
      const moneyAct = !hist && money && (cur != null || !stockAct);
      if (!hist && !moneyAct && !stockAct) continue;

      let cand = T.map((t, i) => [i, t]).filter(([i, t]) => !used.has(i) && !isSkip(t));
      let im = null;
      if (stockAct) {
        im = matchItem(cand, ctx.inventory);
        if (im) cand = cand.filter(([i]) => !im.idx.has(i));
      }
      let cm = (hist || moneyAct) ? matchCustomer(cand, ctx.customers) : null;
      let leftover = cand.filter(([, t]) => !ctx.customers.some(c => c.name.toLowerCase().split(/\s+/).some(p => sim(t, p) >= .78))).map(([, t]) => t);
      if (cm) prev = cm; else if ((hist || moneyAct) && !leftover.length && prev) cm = prev;
      const base = { clause: T.join(' ') };
      if (hist || moneyAct) {
        actions.push(Object.assign({}, base, {
          intent: hist ? 'check_history' : money,
          customerId: cm && cm.id || null, cands: cm && cm.cands || [],
          newName: !cm && leftover.length ? titleCase(leftover.join(' ')) : '',
          amount: hist ? null : cur
        }));
      }
      if (stockAct) {
        let q = qty.v, u = qty.unit;
        if (u === 'g') { q /= 1000; u = 'kg'; } else if (u === 'ml') { q /= 1000; u = 'litre'; }
        actions.push(Object.assign({}, base, {
          intent: addS ? 'add_stock' : 'deduct_stock', itemId: im ? im.item.id : null, qty: Math.round(q * 1000) / 1000, unit: im ? im.item.unit : u,
          newName: !im && !moneyAct && leftover.length ? titleCase(leftover.join(' ')) : (!im && leftover.length ? titleCase(leftover.join(' ')) : '')
        }));
      }
    }
    return { actions };
  }

  // 30-second duplicate transaction guard
  const DupGuard = {
    log: new Map(),
    check(k, now = Date.now()) { const t = this.log.get(k); return t != null && now - t < 30000; },
    record(k) { this.log.set(k, Date.now()); },
    forget(k) { this.log.delete(k); }
  };

  g.Parser = { parse, tokenize, levenshtein, sim, numberAt, DupGuard };
})(window);
