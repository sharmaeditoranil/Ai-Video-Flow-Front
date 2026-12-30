/* AI Video Flow website */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const API = 'https://license.aivideoflow.in/index.php/api/v1';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // ---- menu
  const menu = $('.menu');
  if (menu) {
    const set = (on) => { document.documentElement.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
    menu.addEventListener('click', () => set(!document.documentElement.classList.contains('open')));
    $$('.nav a').forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
  }

  // ---- the right download first
  if (/Mac/i.test(navigator.userAgent) && !/iPhone|iPad/i.test(navigator.userAgent)) {
    $$('.btns[data-os]').forEach((b) => { const m = $('[data-mac]', b); if (m) { b.prepend(m); const w = $('[data-win]', b); [m.className, w.className] = [w.className, m.className]; } });
  }

  if (/Android|iPhone|iPad/i.test(navigator.userAgent)) $$('.btns[data-os]').forEach((b) => {
    const n = document.createElement('p'); n.className = 'phone-note'; n.textContent = 'Yeh computer app hai. Yeh page apne Windows ya Mac par open kijiye.'; b.before(n);
  });

  // ---- the film and its timeline: it plays by itself, and the hand can scrub it
  const hero = $('.hero');
  if (hero) {
    const film = $$('.film img', hero), shots = $$('.film .sh', hero), cells = $$('.reel li', hero), track = $('.track', hero), range = $('input', track), btn = $('[data-play]', hero), tcode = $('[data-tc]', hero);
    const word = $('[data-word]', hero), seq = $('[data-seq]', hero), why = $('[data-why]', hero);
    const WORDS = ['Teaser', 'Highlight', 'Reel', 'Full Film'], WHY = ['Wide shot, opening', 'Close-up, eyes clear', 'Groom entry', 'Smile, guests', 'Bride close-up, slow motion', 'Couple moment', 'Jaimala, music drop', 'Couple close-up', 'Wide shot, ending'];
    const LONG = 30, START = .13, pad = (n) => String(n).padStart(2, '0');
    let edges = [], at = START, now = -1, play = !calm, seenHero = true, last = 0;
    const measure = () => {
      const vis = cells.filter((c) => c.offsetWidth), w = track.clientWidth || 1;
      edges = vis.map((c) => [c.offsetLeft / w, (c.offsetLeft + c.offsetWidth) / w, cells.indexOf(c)]);
    };
    const load = (i) => { const m = film[i]; if (m && m.dataset.src) { m.src = m.dataset.src; delete m.dataset.src; } };
    const show = (f) => {
      at = f; const n = Math.max(0, edges.findIndex((e, i) => f < e[1] || i === edges.length - 1)), [a, b, i] = edges[n], t = f * LONG;
      track.style.setProperty('--x', f * 100 + '%'); range.value = f * 1000;
      tcode.textContent = `00:${pad(Math.floor(t))}:${pad(Math.floor((t % 1) * 25))}`;
      load(i); load((edges[n + 1] || edges[0])[2]);
      const ready = film[i].complete && film[i].naturalWidth;
      if (i !== now && ready) { shots.forEach((m, k) => m.classList.toggle('on', k === i)); now = i; why.textContent = WHY[i]; }
      cells.forEach((c, k) => c.classList.toggle('at', k === i));
      const w = calm ? 'Teaser' : WORDS[Math.floor((f - START + 1.001) * 8) % 4];
      if (word.textContent !== w) { word.textContent = w; seq.textContent = 'Wedding_' + w.replace(' ', '_'); word.classList.remove('new'); void word.offsetWidth; word.classList.add('new'); }
      if (!calm && now === i) shots[i].style.setProperty('--z', Math.max(0, Math.min(1, (f - a) / (b - a))));
      return ready;
    };
    const tick = (t) => {
      if (!play || !seenHero) { last = 0; return; }
      const d = last ? Math.min(.1, (t - last) / 1000) : 0; last = t;
      const f = at + d / LONG; if (show(f >= 1 ? 0 : f) === false) last = t;
      requestAnimationFrame(tick);
    };
    const set = (on) => { play = on; btn.textContent = on ? 'Pause' : 'Play'; if (on) { last = 0; requestAnimationFrame(tick); } };
    measure(); show(START); set(play);
    addEventListener('resize', () => { measure(); show(at); });
    btn.addEventListener('click', () => set(!play));
    range.addEventListener('input', () => { if (play) set(false); show(Math.min(.9999, range.value / 1000)); });
    film.forEach((m, i) => m.addEventListener('load', () => show(at)));
    addEventListener('load', () => film.forEach((m, i) => load(i)));
    new IntersectionObserver(([e]) => { const was = seenHero; seenHero = e.isIntersecting; if (seenHero && !was && play) set(true); }).observe(hero);
  }

  // ---- things that play once when they come into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .25 });
  $$('.sheet').forEach((x) => seen.observe(x));

  // ---- three jobs, marked on the app
  const mark = $('.screen i'), jobs = $$('.jobs li');
  if (mark) {
    const show = (li) => { jobs.forEach((j) => j.classList.toggle('on', j === li)); ['l', 't', 'w', 'h'].forEach((k) => mark.style.setProperty('--' + k, li.dataset[k] + '%')); };
    let i = 0, timer; show(jobs[0]);
    const loop = () => { timer = setInterval(() => show(jobs[i = (i + 1) % jobs.length]), 2400); };
    jobs.forEach((j, n) => j.addEventListener('pointerenter', () => { clearInterval(timer); i = n; show(j); }));
    if (!calm) new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) loop(); }).observe($('.jobs'));
  }

  // ---- say it, the timeline changes
  const line = $('.line');
  if (line) {
    const PLAN = { start: 'mandap taiyari mehmaan baraat dulhan jaimala saath stage', len: { mandap: 1, taiyari: 1.3, mehmaan: 1.2, baraat: 1.4, dulhan: 1.6, jaimala: 1.6, saath: 1.5, stage: 1.4 } };
    const even = Object.fromEntries(PLAN.start.split(' ').map((k) => [k, 1]));
    const DO = {
      dulhan: { say: 'Done. Dulhan ki entry ab first shot hai, slow motion me.', order: 'dulhan mandap taiyari mehmaan baraat jaimala saath stage', len: { dulhan: 3 } },
      jaimala: { say: 'Done. Jaimala wala shot lamba kar diya, baaki shots chhote.', order: PLAN.start, len: { jaimala: 5 } },
      fast: { say: 'Done. Baraat se start, aur sab cuts fast.', order: 'baraat mehmaan mandap taiyari dulhan jaimala saath stage', len: even },
    };
    const set = (key) => {
      const d = DO[key], from = new Map($$('li', line).map((l) => [l, l.getBoundingClientRect().left]));
      d.order.split(' ').forEach((k) => { const li = $(`[data-s=${k}]`, line); li.style.setProperty('--l', d.len[k] || PLAN.len[k]); line.append(li); });
      if (!calm) from.forEach((x, li) => { const dx = x - li.getBoundingClientRect().left; if (dx) li.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.75,.15,1)' }); });
      $$('.asks button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.do === key));
      $('[data-reply]').textContent = d.say;
    };
    $$('.asks button').forEach((b) => b.addEventListener('click', () => set(b.dataset.do)));
  }

  // ---- prices come from the license server, so the page always shows what is really charged
  const rs = (n) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const price = { gst: 18, month: { id: 0, inr: 399 }, year: { id: 0, inr: 2999 }, ready: false, open: true };
  const bill = $('.bill');
  let term = new URLSearchParams(location.search).get('term') === 'month' ? 'month' : 'year';
  const total = () => { const p = price[term].inr; return { p, g: Math.round(p * price.gst) / 100, get t() { return this.p + this.g; } }; };
  function draw() {
    const per = Math.round(price.year.inr / 12), save = Math.round(100 - 100 * price.year.inr / (price.month.inr * 12));
    const text = { m: rs(price.month.inr), y: rs(price.year.inr), ym: rs(per), save: save + '%', gst: price.gst ? ' + GST' : '', free: String(price.free || 2) };
    $$('[data-p]').forEach((e) => { e.textContent = text[e.dataset.p]; });
    if (!bill) return;
    const x = total();
    $$('.pick button', bill).forEach((b) => b.setAttribute('aria-pressed', b.dataset.term === term));
    $('[data-b=name]', bill).textContent = term === 'year' ? 'Yearly Plan' : 'Monthly Plan';
    $('[data-b=price]', bill).textContent = rs(x.p);
    $('[data-b=pct]', bill).textContent = `GST ${price.gst}%`; $('[data-b=gst]', bill).textContent = rs(x.g);
    $('[data-b=gst]', bill).parentElement.hidden = !price.gst;
    $('[data-b=total]', bill).textContent = rs(x.t);
    $('[data-b=note]', bill).textContent = term === 'year' ? `Sirf ${rs(per)} per month. Monthly plan se ${save}% save.` : 'Jis month zaroorat ho, tab lijiye.';
    const go = $('a.btn', bill); if (go) go.href = 'buy?term=' + term;
    const pay = $('#pay'); if (pay && !pay.dataset.busy) pay.textContent = 'Pay ' + rs(x.t);
  }
  $$('.pick button').forEach((b) => b.addEventListener('click', () => { term = b.dataset.term; draw(); }));
  draw();
  if ($('[data-p]') || bill) fetch(API + '/plans').then((r) => r.json()).then((d) => {
    const own = (d.plans || []).filter((p) => p.kind === 'local' && p.price_inr > 0), y = own.find((p) => p.validity_days >= 300), m = own.find((p) => p.validity_days < 300);
    if (y) price.year = { id: +y.id, inr: +y.price_inr }; if (m) price.month = { id: +m.id, inr: +m.price_inr };
    price.gst = Number(d.gst_percent) || 0; price.free = d.free_daily_projects; price.ready = !!(y && m); price.open = !!d.payments_enabled;
    draw(); if (!price.open) closed();
  }).catch(() => { if ($('#buy')) closed('Payment server se connection nahi ho paya. Internet check karke page reload kijiye.'); });
  function closed(msg) { const e = $('#buy .err'); if (e) { e.textContent = msg || 'Online payment abhi available nahi hai. WhatsApp par message kijiye, hum plan activate kar denge.'; $('#pay').disabled = true; } }

  // ---- buy
  const buy = $('#buy');
  if (buy) {
    const err = $('.err', buy), pay = $('#pay'), extra = $('#gst-fields'), out = $('#done');
    const CH = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const goodGst = (g) => {
      if (!/^[0-3]\d[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) return false;
      let s = 0; for (let i = 0; i < 14; i++) { const v = CH.indexOf(g[i]) * (i % 2 ? 2 : 1); s += Math.floor(v / 36) + v % 36; }
      return CH[(36 - s % 36) % 36] === g[14];
    };
    $('#want-gst').addEventListener('change', (e) => { extra.hidden = !e.target.checked; if (e.target.checked) buy.gstin.focus(); });
    buy.gstin.addEventListener('input', () => { buy.gstin.value = buy.gstin.value.toUpperCase().replace(/[^0-9A-Z]/g, ''); buy.gstin.removeAttribute('aria-invalid'); });
    const busy = (on, t) => { pay.disabled = on; if (on) { pay.dataset.busy = 1; pay.textContent = t; } else { delete pay.dataset.busy; draw(); } };
    const finish = (title, key, text) => {
      out.hidden = false; buy.hidden = true; out.replaceChildren();
      const h = document.createElement('h2'); h.textContent = title; out.append(h);
      if (key) { const k = document.createElement('p'); k.className = 'key'; k.textContent = key; out.append(k); }
      const p = document.createElement('p'); p.textContent = text; out.append(p); out.focus(); out.scrollIntoView({ block: 'center' });
    };
    const post = async (path, body) => (await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
    buy.addEventListener('submit', async (e) => {
      e.preventDefault(); err.textContent = '';
      const wants = $('#want-gst').checked, gstin = wants ? buy.gstin.value.trim() : '';
      if (gstin && !goodGst(gstin)) { buy.gstin.setAttribute('aria-invalid', 'true'); buy.gstin.focus(); err.textContent = 'GST number correct nahi hai. 15 characters check kijiye, ya khaali chhod dijiye.'; return; }
      if (!price.ready) { err.textContent = 'Price abhi load ho raha hai. Ek second baad dobara click kijiye.'; return; }
      busy(true, 'Payment open ho raha hai…');
      try {
        const o = await post('/pay/order', { plan_id: price[term].id, name: buy.name.value, email: buy.email.value, phone: buy.phone.value, gstin, business_name: wants ? buy.business.value : '', total_paise: Math.round(total().t * 100) });
        if (!o.success) { err.textContent = o.error || 'Kuch problem hui. Dobara try kijiye.'; if (o.field === 'gstin') buy.gstin.setAttribute('aria-invalid', 'true'); return busy(false); }
        if (!window.Razorpay) { err.textContent = 'Payment window load nahi hui. Page reload kijiye.'; return busy(false); }
        new window.Razorpay({
          key: o.key_id, order_id: o.order_id, amount: o.amount, currency: 'INR', name: 'AI Video Flow', description: o.plan,
          prefill: { name: o.name, email: o.email, contact: o.phone }, theme: { color: '#4A0F1D' }, modal: { ondismiss: () => busy(false) },
          handler: async (r) => {
            busy(true, 'Payment check ho raha hai…');
            const later = `Payment id: ${r.razorpay_payment_id}. Yeh ID WhatsApp par send kijiye, hum turant check karenge.`;
            try {
              const v = await post('/pay/verify', r);
              if (v.success) finish('Plan active ho gaya.', v.license_key, 'App open kijiye, "Plan" me yeh key paste kijiye aur Activate dabaiye. Key aapke email par bhi bheji gayi hai.');
              else finish('Payment mil gaya, key pending hai.', '', (v.error || '') + ' ' + later);
            } catch (x) { finish('Payment mil gaya, key email par aayegi.', '', later); }
          },
        }).open();
      } catch (x) { err.textContent = 'Payment server se connection nahi ho paya. Internet check karke dobara try kijiye.'; busy(false); }
    });
  }

  // ---- contact opens WhatsApp with the message ready
  const ask = $('#ask');
  if (ask) ask.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (n) => ask[n].value.trim(), t = ['Namaste AI Video Flow,', '', `Name: ${v('name')}`, v('studio') && `Studio: ${v('studio')}`, `Editing software: ${v('software')}`, `Topic: ${v('topic')}`, '', v('message')];
    if (!v('studio')) t.splice(3, 1);
    open('https://wa.me/919939800780?text=' + encodeURIComponent(t.join('\n')), '_blank', 'noopener');
  });
})();
