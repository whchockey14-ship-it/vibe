/* ============================================================
   SHOTBYNATZ — interactions
   ============================================================ */
(() => {
  'use strict';
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const touch  = matchMedia('(hover:none)').matches;

  /* ---------------------------------------------------------
     CATALOG DATA
     Add your real photos to assets/img/ and point `src` at them.
     If an image is missing, a branded placeholder is shown so
     the gallery always looks complete. `h` = placeholder height.
  --------------------------------------------------------- */
  const CATALOG = [
    { src:'assets/img/farrell-defense.jpg', cat:'football', title:'Farrell Defense', tag:'#13',          h:420 },
    { src:'assets/img/quiet-storm.jpg',     cat:'edit',     title:'The Quiet Storm', tag:'Cover',         h:380 },
    { src:'assets/img/ghost.jpg',           cat:'football', title:'Ghost',           tag:'Shutdown',      h:430 },
    { src:'assets/img/jikki.jpg',           cat:'baseball', title:'"Jikki" #44',     tag:'Player Card',   h:340 },
    { src:'assets/img/friday-lights.jpg',   cat:'football', title:'Friday Lights',   tag:'Game Day',      h:300 },
    { src:'assets/img/the-grind.jpg',       cat:'portrait', title:'The Grind',       tag:'Portrait',      h:460 },
    { src:'assets/img/diamond-king.jpg',    cat:'baseball', title:'Diamond King',    tag:'Spring',        h:360 },
    { src:'assets/img/sideline.jpg',        cat:'football', title:'Sideline',        tag:'Candid',        h:320 },
    { src:'assets/img/gold-hour.jpg',       cat:'edit',     title:'Gold Hour',       tag:'Edit',          h:440 },
    { src:'assets/img/captain.jpg',         cat:'portrait', title:'The Captain',     tag:'Senior',        h:380 },
    { src:'assets/img/at-bat.jpg',          cat:'baseball', title:'At Bat',          tag:'Action',        h:300 },
    { src:'assets/img/under-lights.jpg',    cat:'football', title:'Under Lights',    tag:'Night',         h:420 },
    { src:'assets/img/the-walk.jpg',        cat:'portrait', title:'The Walk',        tag:'Tunnel',        h:350 },
    { src:'assets/img/dugout.jpg',          cat:'baseball', title:'Dugout',          tag:'Moment',        h:330 },
    { src:'assets/img/kickoff.jpg',         cat:'football', title:'Kickoff',         tag:'Game Day',      h:400 },
  ];

  /* ---------------------------------------------------------
     PRELOADER
  --------------------------------------------------------- */
  const pre = $('#preloader'), bar = $('#loadBar'), count = $('#loadCount');
  let p = 0;
  const tick = setInterval(() => {
    p += Math.random() * 16;
    if (p >= 100) { p = 100; clearInterval(tick); finish(); }
    bar.style.width = p + '%';
    count.textContent = Math.floor(p);
  }, 110);
  function finish() {
    setTimeout(() => {
      pre.classList.add('done');
      document.body.classList.add('loaded');
    }, 350);
  }
  // safety net
  window.addEventListener('load', () => { if (p < 100) { p = 100; bar.style.width = '100%'; count.textContent = 100; clearInterval(tick); finish(); } });

  /* ---------------------------------------------------------
     CUSTOM CURSOR (rAF lerp)
  --------------------------------------------------------- */
  if (!touch) {
    const dot = $('.cursor-dot'), ring = $('.cursor-ring'), label = $('.cursor-label');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; });
    (function loop(){ rx += (mx - rx) * .18; ry += (my - ry) * .18;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();

    const setCur = (t) => { document.body.classList.remove('cur-link','cur-view');
      if (t === 'link') document.body.classList.add('cur-link');
      if (t === 'view') { document.body.classList.add('cur-view'); label.textContent = 'View'; } };
    document.addEventListener('mouseover', e => {
      const el = e.target.closest('[data-cursor]');
      setCur(el ? el.dataset.cursor : null);
    });
    addEventListener('mousedown', () => ring.style.opacity = '.5');
    addEventListener('mouseup',   () => ring.style.opacity = '1');
  }

  /* ---------------------------------------------------------
     NAV
  --------------------------------------------------------- */
  const nav = $('#nav');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40), { passive: true });
  const toggle = $('#navToggle');
  toggle.addEventListener('click', () => document.documentElement.classList.toggle('menu-open'));
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => document.documentElement.classList.remove('menu-open')));
  $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  $('#year').textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     GALLERY BUILD
     Loads assets/img/catalog.json first (managed by studio.html);
     falls back to the built-in CATALOG above if not found.
  --------------------------------------------------------- */
  const gallery = $('#gallery');
  let ITEMS = CATALOG;

  fetch('assets/img/catalog.json', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(data => { if (Array.isArray(data) && data.length) ITEMS = data; })
    .catch(() => {})
    .finally(buildGallery);

  function buildGallery() {
  ITEMS.forEach((item, i) => {
    const card = document.createElement('article');
    card.className = 'card';
    card.dataset.cat = item.cat;
    card.dataset.cursor = 'view';
    card.dataset.index = i;
    card.style.setProperty('--h', item.h + 'px');

    const ph = `<div class="card__ph" data-num="${String(i + 1).padStart(2,'0')}" style="--h:${item.h}px">
        <span class="card__cat">${item.cat}</span>
        <span class="card__title">${item.title}</span></div>`;

    card.innerHTML = `
      <div class="card__inner">
        <span class="card__tag">${item.tag}</span>
        <img alt="${item.title} — shotbynatz" loading="lazy"
             src="${item.src}" onerror="this.replaceWith(window.__phEl(this))"
             data-ph='${ph.replace(/'/g, "&#39;")}'>
        <div class="card__overlay">
          <span class="card__cat">${item.cat}</span>
          <span class="card__title">${item.title}</span>
        </div>
      </div>`;
    gallery.appendChild(card);
  });

  // placeholder swap helper (used by onerror)
  window.__phEl = (img) => {
    const wrap = document.createElement('div');
    wrap.innerHTML = img.dataset.ph;
    return wrap.firstElementChild;
  };

  // stagger reveal of cards
  const cardObs = new IntersectionObserver((es) => {
    es.forEach((e, i) => { if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('in'), (e.target.dataset.stagger || 0) * 1);
      cardObs.unobserve(e.target);
    }});
  }, { threshold: .08 });
  $$('.card').forEach((c, i) => { c.dataset.stagger = (i % 3) * 70; cardObs.observe(c); });
  } // end buildGallery

  /* ---------------------------------------------------------
     FILTERS
  --------------------------------------------------------- */
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter').forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const f = btn.dataset.filter;
    $$('.card').forEach(c => {
      const show = f === 'all' || c.dataset.cat === f;
      c.classList.toggle('hide', !show);
    });
  }));

  /* ---------------------------------------------------------
     LIGHTBOX
  --------------------------------------------------------- */
  const lb = $('#lightbox'), lbMedia = $('#lbMedia'), lbCap = $('#lbCaption');
  let visible = [];
  function openLB(index) {
    visible = $$('.card:not(.hide)');
    const pos = visible.findIndex(c => +c.dataset.index === index);
    show(pos < 0 ? 0 : pos);
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('lb-open');
  }
  function show(pos) {
    lb.dataset.pos = pos;
    const card = visible[pos];
    const item = ITEMS[+card.dataset.index];
    const img = card.querySelector('img');
    lbMedia.innerHTML = '';
    if (img && img.complete && img.naturalWidth) {
      const c = img.cloneNode(); c.removeAttribute('onerror'); c.loading = 'eager';
      lbMedia.appendChild(c);
    } else {
      lbMedia.innerHTML = card.querySelector('.card__ph')?.outerHTML || '';
    }
    lbCap.innerHTML = `<b>${item.title}</b>${item.cat} • ${item.tag}`;
  }
  function step(d) {
    let pos = (+lb.dataset.pos + d + visible.length) % visible.length;
    lbMedia.style.opacity = 0;
    setTimeout(() => { show(pos); lbMedia.style.opacity = 1; }, 160);
  }
  function closeLB() {
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('lb-open');
  }
  gallery.addEventListener('click', e => {
    const card = e.target.closest('.card');
    if (card) openLB(+card.dataset.index);
  });
  $('#lbClose').addEventListener('click', closeLB);
  $('#lbNext').addEventListener('click', () => step(1));
  $('#lbPrev').addEventListener('click', () => step(-1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  /* ---------------------------------------------------------
     REVEAL ON SCROLL
  --------------------------------------------------------- */
  const revObs = new IntersectionObserver((es) => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); } });
  }, { threshold: .15 });
  $$('.reveal').forEach(el => revObs.observe(el));

  /* ---------------------------------------------------------
     COUNTERS
  --------------------------------------------------------- */
  const counters = $$('[data-count]');
  const cObs = new IntersectionObserver((es) => {
    es.forEach(e => { if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1600;
      (function run(t){ const k = Math.min(1, (t - t0) / dur), v = Math.floor((1 - Math.pow(1 - k, 3)) * end);
        el.textContent = v + (k === 1 ? suf : ''); if (k < 1) requestAnimationFrame(run); })(t0);
      cObs.unobserve(el);
    });
  }, { threshold: .5 });
  counters.forEach(c => cObs.observe(c));

  /* ---------------------------------------------------------
     PARALLAX + MAGNETIC (skip on reduced motion / touch)
  --------------------------------------------------------- */
  if (!reduce) {
    const px = $$('[data-parallax]');
    addEventListener('scroll', () => {
      const vh = innerHeight;
      px.forEach(el => {
        const r = el.getBoundingClientRect();
        const speed = +el.dataset.parallax;
        const off = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.transform = `translateY(${off.toFixed(1)}px)`;
      });
    }, { passive: true });
  }
  if (!touch) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .35;
        const y = (e.clientY - r.top - r.height / 2) * .45;
        el.style.transform = `translate(${x}px,${y}px)`;
      });
      el.addEventListener('mouseleave', () => el.style.transform = '');
    });
  }

  /* ---------------------------------------------------------
     JOURNAL / BLOG teasers (homepage)
  --------------------------------------------------------- */
  const FALLBACK_POSTS = [
    { slug:'what-i-do', title:'What I Actually Do: Pictures + Graphics', date:'2026-06-01', tag:'Studio',
      excerpt:'shotbynatz is two crafts in one: I shoot the game, then I build the graphic.', cover:'assets/img/quiet-storm.jpg' },
    { slug:'the-graphic-process', title:'Building a Player Graphic, Start to Finish', date:'2026-05-18', tag:'Graphics',
      excerpt:'From a RAW export to a finished card — type, color, grain, and the details.', cover:'assets/img/jikki.jpg' },
    { slug:'shooting-friday-nights', title:'Shooting Friday Night Football', date:'2026-05-02', tag:'Photography',
      excerpt:'Bad light, fast action, one shot. How I cover a game.', cover:'assets/img/ghost.jpg' },
  ];
  const journalGrid = $('#journalGrid');
  if (journalGrid) {
    fetch('assets/blog/posts.json', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(d => renderJournal(Array.isArray(d) && d.length ? d : FALLBACK_POSTS))
      .catch(() => renderJournal(FALLBACK_POSTS));
  }
  function renderJournal(posts) {
    journalGrid.innerHTML = posts.slice(0, 3).map((p, i) => {
      const d = new Date(p.date).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
      return `<a class="jcard" href="blog.html#${p.slug}" data-cursor="view" style="--d:${i*90}ms">
        <span class="jcard__media"><span class="jcard__img" style="background-image:url(${p.cover})"></span>
          <span class="jcard__tag">${p.tag}</span></span>
        <span class="jcard__body">
          <span class="jcard__date">${d}</span>
          <span class="jcard__title">${p.title}</span>
          <span class="jcard__exc">${p.excerpt}</span>
          <span class="jcard__read">Read →</span>
        </span></a>`;
    }).join('');
    $$('.jcard', journalGrid).forEach(c => revObs.observe(c));
  }

  /* ---------------------------------------------------------
     SPOTLIGHT bg images (swap placeholders for real photos
     if present in assets/img/)
  --------------------------------------------------------- */
  const spotMap = { ghost:'assets/img/DSCF9109.jpg', storm:'assets/img/DSCF9067.jpg', jikki:'assets/img/IMG_1888.jpg' };
  $$('.spotlight__img[data-img]').forEach(el => {
    const url = spotMap[el.dataset.img]; if (!url) return;
    const test = new Image();
    test.onload = () => { el.style.backgroundImage = `url(${url})`; };
    test.src = url;
  });
})();
