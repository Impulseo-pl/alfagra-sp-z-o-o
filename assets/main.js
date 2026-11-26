// Stolarstwo Świetlikowski - interakcje (układ wzorowany na klindworthroofing.com).
// Zasada bezpieczeństwa: stan ukryty (.reveal) włącza dopiero ten skrypt klasą na <html>,
// każdy efekt w osobnym try - awaria jednego nie zabija reszty, treść zawsze widoczna.
(function () {
  var safe = function (fn) { try { fn(); } catch (e) {} };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* menu pełnoekranowe pod pigułką */
  safe(function () {
    var btn = document.querySelector('.menu-pill'), ov = document.querySelector('.menu-overlay');
    if (!btn || !ov) return;
    function set(open) {
      document.body.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
      ov.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    btn.addEventListener('click', function () { set(!document.body.classList.contains('menu-open')); });
    ov.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  });

  /* pojawianie przy przewijaniu */
  safe(function () {
    var els = [].slice.call(document.querySelectorAll('.reveal'));
    if (!els.length || !('IntersectionObserver' in window) || reduce) return;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.documentElement.classList.add('js-on');
    els.forEach(function (el) { io.observe(el); });
    // bezpiecznik: po 2,5 s odsłoń wszystko, co już jest na ekranie
    setTimeout(function () {
      els.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('in'); });
    }, 2500);
  });

  /* okno na nieruchome zdjęcie: przyszpilenie tylko w pobliżu sekcji */
  safe(function () {
    var st = [].slice.call(document.querySelectorAll('.stopklatka'));
    if (!st.length) return;
    if (!('IntersectionObserver' in window)) { st.forEach(function (x) { x.classList.add('is-near'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { e.target.classList.toggle('is-near', e.isIntersecting); });
    }, { rootMargin: '25% 0px 25% 0px' });
    st.forEach(function (x) { io.observe(x); });
  });

  /* karuzela usług: strzałki + pasek postępu */
  safe(function () {
    document.querySelectorAll('[data-carousel]').forEach(function (car) {
      var track = car.querySelector('.carousel-track'), prev = car.querySelector('[data-prev]'), next = car.querySelector('[data-next]');
      var bar = car.querySelector('.car-progress i');
      if (!track) return;
      function step() { var c = track.children[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : 300; }
      function upd() {
        var max = track.scrollWidth - track.clientWidth;
        var vis = track.clientWidth / track.scrollWidth;
        if (bar) { bar.style.width = (vis * 100) + '%'; bar.style.left = (max > 0 ? (track.scrollLeft / max) * (100 - vis * 100) : 0) + '%'; }
        if (prev) prev.disabled = track.scrollLeft < 4;
        if (next) next.disabled = track.scrollLeft > max - 4;
      }
      if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
      if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
      track.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
      window.addEventListener('resize', upd, { passive: true });
      upd();
    });
  });

  /* karuzela opinii: jeden cytat naraz */
  safe(function () {
    document.querySelectorAll('[data-quotes]').forEach(function (box) {
      var slides = [].slice.call(box.querySelectorAll('.quote-slide')), i = 0;
      if (slides.length < 2) return;
      function go(n) {
        slides[i].classList.remove('is-active'); slides[i].setAttribute('aria-hidden', 'true');
        i = (n + slides.length) % slides.length;
        slides[i].classList.add('is-active'); slides[i].setAttribute('aria-hidden', 'false');
      }
      var p = box.querySelector('[data-prev]'), n = box.querySelector('[data-next]');
      if (p) p.addEventListener('click', function () { go(i - 1); });
      if (n) n.addEventListener('click', function () { go(i + 1); });
    });
  });

  /* nachodzące karty realizacji: karta przykrywana lekko się zmniejsza;
     wielki tytuł opinii przesuwa się w poziomie razem z przewijaniem */
  safe(function () {
    if (reduce) return;
    var cards = [].slice.call(document.querySelectorAll('.stack-card'));
    var titles = [].slice.call(document.querySelectorAll('.scrolling-title'));
    if (!cards.length && !titles.length) return;
    var tick = false;
    function upd() {
      tick = false;
      cards.forEach(function (c, k) {
        var nx = cards[k + 1]; if (!nx) { c.style.transform = ''; return; }
        var top = c.getBoundingClientRect().top, ntop = nx.getBoundingClientRect().top;
        var h = c.offsetHeight || 1, p = Math.min(1, Math.max(0, 1 - (ntop - top) / h));
        c.style.transform = 'scale(' + (1 - p * 0.05).toFixed(4) + ')';
      });
      titles.forEach(function (t) {
        var r = t.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight + r.height);
        p = Math.min(1, Math.max(0, p));
        t.style.setProperty('--st-x', ((0.5 - p) * 18).toFixed(2) + 'vw');
      });
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd, { passive: true });
    upd();
  });
})();

// LICZNIK WAŻNOŚCI DEMA (K. 09.08: pełne odliczanie dni/godzin/minut/sekund).
// Element wstrzykuje multipage TYLKO w dema. Nie wita klienta przy wejściu - wjeżdża
// po zejściu z pierwszego ekranu i chowa się po powrocie na górę.
(function () {
  var el = document.querySelector('.demo-wazne');
  if (!el || !el.getAttribute('data-do')) return;
  var koniec = new Date(el.getAttribute('data-do') + 'T23:59:59');
  if (isNaN(koniec)) return;
  var txt = el.querySelector('.dw-txt') || el;
  var dwa = function (n) { return (n < 10 ? '0' : '') + n; };

  var cykl = parseInt(el.getAttribute('data-cykl') || '0', 10);   // dni; 0 = brak wznowienia
  function tyka() {
    var teraz = new Date(), ms = koniec - teraz;
    // po wygaśnięciu licznik rusza od nowa (K. 10.08) - dema i tak zostają, a odliczanie
    // ma dawać klientowi realne poczucie, że sprawa ma termin.
    while (ms <= 0 && cykl > 0) {
      koniec = new Date(koniec.getTime() + cykl * 86400000);
      ms = koniec - teraz;
    }
    if (ms <= 0) { txt.innerHTML = 'Wersja pokazowa wygasła'; el.classList.add('is-koniec'); return false; }
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
    var g = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sek = s % 60;
    var zegar = dwa(g) + ':' + dwa(m) + ':' + dwa(sek);
    txt.innerHTML = d > 0
      ? 'Wersja pokazowa · <b>' + d + ' dni</b> <span class="dw-zeg">' + zegar + '</span>'
      : 'Wersja pokazowa · <b class="dw-pilne">' + zegar + '</b>';
    el.classList.toggle('is-pilne', d === 0);
    return true;
  }
  if (tyka() !== false) setInterval(tyka, 1000);
  el.hidden = false;

  var tick = false;
  function stan() {
    el.classList.toggle('is-on', (window.scrollY || 0) > window.innerHeight * 0.55);
    tick = false;
  }
  window.addEventListener('scroll', function () {
    if (tick) return; tick = true; requestAnimationFrame(stan);
  }, { passive: true });
  stan();
})();


/* === DOLNY PASEK MOBILE: chowa się przy stopce ===
   Lekcja 13.08.2026 (Zielony Azymut): klient zgłosił, że pasek „Zapytaj o termin"
   zasłania treść na dole strony. Rezerwę pod treścią daje CSS (razem z safe-area
   iPhone'a), a tu drugie zabezpieczenie: gdy w kadrze jest stopka albo sekcja CTA
   — czyli te same przyciski — pasek zjeżdża w dół i wraca po odjechaniu w górę.
   Brak IntersectionObserver = pasek zostaje widoczny, czyli stan sprzed zmiany. */
(function () {
  try {
    var pasek = document.querySelector('.sticky-reserve, .sticky-call');
    if (!pasek || !('IntersectionObserver' in window)) return;
    var cele = document.querySelectorAll('footer, .cta');
    if (!cele.length) return;
    var widoczne = 0;
    var io = new IntersectionObserver(function (wpisy) {
      wpisy.forEach(function (w) { widoczne += w.isIntersecting ? 1 : -1; });
      if (widoczne < 0) widoczne = 0;
      pasek.classList.toggle('schowany', widoczne > 0);
    }, { threshold: 0.01 });
    cele.forEach(function (el) { io.observe(el); });
  } catch (e) {}
})();

/* === licznik otwarć demo (buy-signal) v3 — geo po stronie serwera === */
(function(){try{if(String(location.protocol).indexOf('http')!==0)return;try{if(/[?&#]team=1/.test(location.search+location.hash)){localStorage.setItem('nb_team','1');}}catch(e){}try{if(localStorage.getItem('nb_team')==='1')return;}catch(e){}if(/crm-newbeginning|crm\.impulseo\.pl/.test(document.referrer||''))return;try{if(navigator.webdriver)return;}catch(e){}try{if(/^https?:\/\/(kris20032|impulseo-pl)\.github\.io\/?$/i.test(document.referrer||''))return;}catch(e){}if(sessionStorage.getItem('_dv'))return;sessionStorage.setItem('_dv','1');var seg=(location.pathname.split('/').filter(Boolean)[0])||'';var base=location.origin+(seg?('/'+seg):'');var ua='';try{ua=(navigator.userAgent||'').slice(0,300);}catch(e){}var EP='https://zngfubfinbojfgaxdrbf.supabase.co/functions/v1/demo-view';try{fetch(EP,{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({demo_url:base,page:location.pathname,referrer:(document.referrer||null),user_agent:(ua||null)})}).catch(function(){});}catch(e){}}catch(e){}})();
