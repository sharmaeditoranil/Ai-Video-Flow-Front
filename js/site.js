/* AI Video Flow website */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const API = 'https://license.aivideoflow.in/index.php/api/v1';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // ---- menu
  const menu = $('.menu');
  if (menu) {
    const set = (on) => { document.documentElement.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Band karein' : 'Menu'; };
    menu.addEventListener('click', () => set(!document.documentElement.classList.contains('open')));
    $$('.nav a').forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
  }

  // ---- the right download first
  if (/Mac/i.test(navigator.userAgent) && !/iPhone|iPad/i.test(navigator.userAgent)) {
    $$('.btns[data-os]').forEach((b) => { const m = $('[data-mac]', b); if (m) { b.prepend(m); const w = $('[data-win]', b); [m.className, w.className] = [w.className, m.className]; } });
  }

  if (/Android|iPhone|iPad/i.test(navigator.userAgent)) $$('.btns[data-os]').forEach((b) => {
    const n = document.createElement('p'); n.className = 'phone-note'; n.textContent = 'App computer par chalta hai. Yeh page apne Windows ya Mac par kholiye.'; b.before(n);
  });

  // ---- words that stretch to the width of their clip
  function fit(el, room) {
    const at = (w) => { el.style.fontStretch = w + '%'; return el.getBoundingClientRect().width; };
    const a = at(50), b = at(150);
    el.style.fontStretch = Math.max(50, Math.min(150, 50 + 100 * (room - a) / Math.max(1, b - a))) + '%';
  }
  function fitCut(cut) {
    const box = $('.fit', cut), cs = getComputedStyle(box), room = cut.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - ($('.grip', cut) && cut.classList.contains('a') ? 18 : 0);
    const words = $$('span', box);
    if (words.length && getComputedStyle(words[0]).display === 'block') {
      words.forEach((w) => { w.style.display = 'inline-block'; fit(w, room); w.style.display = ''; });
    } else {
      words.forEach((w) => { w.style.fontStretch = 'inherit'; });
      box.style.display = 'inline-block'; const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      fit(box, room + pad); box.style.display = '';
    }
  }
  function fitBars() {
    $$('.bar:not(.long) .len').forEach((l) => fit($('span', l), l.clientWidth - 20));
    $$('.bar.long .len span, .bar.wide .len span').forEach((s) => fit(s, s.parentElement.clientWidth * .94));
  }
  const fitAll = () => { $$('.cut').forEach(fitCut); fitBars(); };
  fitAll();
  document.fonts && document.fonts.ready.then(fitAll);
  let raf; addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fitAll); });

  // ---- trim the headline by its handle
  $$('.cut .grip').forEach((g) => {
    const cut = g.parentElement, right = cut.classList.contains('a');
    g.addEventListener('pointerdown', (e) => {
      g.setPointerCapture(e.pointerId);
      const move = (m) => {
        const w = innerWidth, x = Math.max(.04 * w, Math.min(.96 * w, m.clientX));
        if (right) cut.style.marginRight = Math.min(.55 * w, w - x) + 'px'; else cut.style.marginLeft = Math.min(.55 * w, x) + 'px';
        fitCut(cut);
      };
      g.addEventListener('pointermove', move);
      g.addEventListener('pointerup', () => g.removeEventListener('pointermove', move), { once: true });
    });
  });

  // ---- the playhead: cuts the raw clip into shots on its first pass, then follows the hand
  const hero = $('.hero');
  if (hero) {
    const head = $('.head', hero), range = $('.ruler input', hero), shots = $$('.reel li', hero);
    const tc = (f) => { const t = f * 60, s = Math.floor(t); return `00:${String(s).padStart(2, '0')}:${String(Math.floor((t - s) * 25)).padStart(2, '0')}`; };
    const go = (f) => {
      const x = f * innerWidth;
      head.style.setProperty('--x', (f * 100) + '%'); head.dataset.t = tc(f); head.classList.toggle('flip', f > .82); range.value = f * 1000;
      shots.forEach((s) => { const r = s.getBoundingClientRect(); if (x >= r.left) s.classList.add('done'); s.classList.toggle('at', x >= r.left && x < r.right); });
    };
    const REST = .64;
    let hand = false;
    range.addEventListener('input', () => { hand = true; shots.forEach((s) => s.classList.add('done')); go(range.value / 1000); });
    if (calm) { shots.forEach((s) => s.classList.add('done')); go(REST); }
    else {
      const t0 = performance.now(), D = 2600;
      const tick = (t) => {
        if (hand) return;
        const k = Math.min(1, (t - t0 - 350) / D);
        if (k < 1) go(Math.max(0, k)); else { const b = Math.min(1, (t - t0 - 350 - D) / 700); shots.forEach((s) => s.classList.add('done')); go(1 - (1 - REST) * (1 - Math.pow(1 - b, 3))); if (b >= 1) return; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      setTimeout(() => shots.forEach((s) => s.classList.add('done')), 4500);
    }
  }

  // ---- things that play once when they come into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .25 });
  $$('.bar,.sheet').forEach((x) => seen.observe(x));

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
    const PLAN = { start: 'diya mehndi dhol bride groom varmala agni vidaai', len: { diya: 1, mehndi: 1.3, dhol: 1.3, bride: 1.6, groom: 1.4, varmala: 1.6, agni: 1.6, vidaai: 1.5 } };
    const DO = {
      bride: { order: 'bride diya mehndi dhol groom varmala agni vidaai', len: { bride: 2.8 } },
      varmala: { order: PLAN.start, len: { varmala: 5 } },
      fast: { order: 'dhol mehndi diya groom bride varmala agni vidaai', len: { diya: 1, mehndi: 1, dhol: 1, bride: 1, groom: 1, varmala: 1, agni: 1, vidaai: 1 } },
    };
    const set = (key) => {
      const d = DO[key], from = new Map($$('li', line).map((l) => [l, l.getBoundingClientRect().left]));
      d.order.split(' ').forEach((k) => { const li = $(`[data-s=${k}]`, line); li.style.setProperty('--l', d.len[k] || PLAN.len[k]); line.append(li); });
      if (!calm) from.forEach((x, li) => { const dx = x - li.getBoundingClientRect().left; if (dx) li.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.75,.15,1)' }); });
      $$('.asks button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.do === key));
    };
    $$('.asks button').forEach((b) => b.addEventListener('click', () => set(b.dataset.do)));
  }

  // ---- page strip
  const strip = $('.strip');
  if (strip) {
    const links = $$('a', strip), secs = links.map((a) => $(a.getAttribute('href')));
    const size = () => links.forEach((a, i) => { const end = secs[i + 1] ? secs[i + 1].offsetTop : document.documentElement.scrollHeight; a.style.setProperty('--g', end - secs[i].offsetTop); });
    const run = () => strip.style.setProperty('--p', (100 * scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * .997 + '%');
    size(); run(); addEventListener('resize', size); addEventListener('load', size); addEventListener('scroll', run, { passive: true });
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
    $('[data-b=name]', bill).textContent = term === 'year' ? 'AI Video Flow, 1 saal' : 'AI Video Flow, 1 mahina';
    $('[data-b=price]', bill).textContent = rs(x.p);
    $('[data-b=pct]', bill).textContent = `GST ${price.gst}%`; $('[data-b=gst]', bill).textContent = rs(x.g);
    $('[data-b=gst]', bill).parentElement.hidden = !price.gst;
    $('[data-b=total]', bill).textContent = rs(x.t);
    $('[data-b=note]', bill).textContent = term === 'year' ? `${rs(per)} mahina padta hai. Monthly se ${save}% kam.` : 'Har mahine jab zaroorat ho, tab lijiye.';
    const go = $('a.btn', bill); if (go) go.href = 'buy?term=' + term;
    const pay = $('#pay'); if (pay && !pay.dataset.busy) pay.textContent = rs(x.t) + ' pay karein';
  }
  $$('.pick button').forEach((b) => b.addEventListener('click', () => { term = b.dataset.term; draw(); }));
  draw();
  if ($('[data-p]') || bill) fetch(API + '/plans').then((r) => r.json()).then((d) => {
    const own = (d.plans || []).filter((p) => p.kind === 'local' && p.price_inr > 0), y = own.find((p) => p.validity_days >= 300), m = own.find((p) => p.validity_days < 300);
    if (y) price.year = { id: +y.id, inr: +y.price_inr }; if (m) price.month = { id: +m.id, inr: +m.price_inr };
    price.gst = Number(d.gst_percent) || 0; price.free = d.free_daily_projects; price.ready = !!(y && m); price.open = !!d.payments_enabled;
    draw(); if (!price.open) closed();
  }).catch(() => { if ($('#buy')) closed('Payment server se connection nahi ho paya. Internet dekhkar page dobara kholiye.'); });
  function closed(msg) { const e = $('#buy .err'); if (e) { e.textContent = msg || 'Online payment abhi band hai. WhatsApp par message kijiye, hum plan chalu kar denge.'; $('#pay').disabled = true; } }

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
      if (gstin && !goodGst(gstin)) { buy.gstin.setAttribute('aria-invalid', 'true'); buy.gstin.focus(); err.textContent = 'GST number sahi nahi hai. 15 akshar dobara dekhiye, ya khaali chhod dijiye.'; return; }
      if (!price.ready) { err.textContent = 'Price abhi load ho raha hai. Ek second baad dobara dabaiye.'; return; }
      busy(true, 'Payment khul raha hai…');
      try {
        const o = await post('/pay/order', { plan_id: price[term].id, name: buy.name.value, email: buy.email.value, phone: buy.phone.value, gstin, business_name: wants ? buy.business.value : '', total_paise: Math.round(total().t * 100) });
        if (!o.success) { err.textContent = o.error || 'Kuch gadbad hui. Dobara koshish kijiye.'; if (o.field === 'gstin') buy.gstin.setAttribute('aria-invalid', 'true'); return busy(false); }
        if (!window.Razorpay) { err.textContent = 'Payment window load nahi hui. Page dobara kholiye.'; return busy(false); }
        new window.Razorpay({
          key: o.key_id, order_id: o.order_id, amount: o.amount, currency: 'INR', name: 'AI Video Flow', description: o.plan,
          prefill: { name: o.name, email: o.email, contact: o.phone }, theme: { color: '#D6006E' }, modal: { ondismiss: () => busy(false) },
          handler: async (r) => {
            busy(true, 'Payment check ho raha hai…');
            const later = `Payment id: ${r.razorpay_payment_id}. Ye number WhatsApp par bhej dijiye, hum turant dekhenge.`;
            try {
              const v = await post('/pay/verify', r);
              if (v.success) finish('Plan chalu ho gaya.', v.license_key, 'App kholiye, "Plan" me ye key paste kijiye aur Activate dabaiye. Key aapke email par bhi bheji gayi hai.');
              else finish('Payment mila, key baaki hai.', '', (v.error || '') + ' ' + later);
            } catch (x) { finish('Payment mila, key email par aayegi.', '', later); }
          },
        }).open();
      } catch (x) { err.textContent = 'Payment server se connection nahi ho paya. Internet dekhkar dobara koshish kijiye.'; busy(false); }
    });
  }

  // ---- contact opens WhatsApp with the message ready
  const ask = $('#ask');
  if (ask) ask.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (n) => ask[n].value.trim(), t = ['Namaste AI Video Flow,', '', `Naam: ${v('name')}`, v('studio') && `Studio: ${v('studio')}`, `Editing software: ${v('software')}`, `Kaam: ${v('topic')}`, '', v('message')];
    if (!v('studio')) t.splice(3, 1);
    open('https://wa.me/919939800780?text=' + encodeURIComponent(t.join('\n')), '_blank', 'noopener');
  });
})();
