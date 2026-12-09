(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nav scroll state
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    if (open) nav.classList.add('is-scrolled'); else onScroll();
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  // Rotator
  const rot = document.querySelector('[data-rotator]');
  if (rot) {
    const slides = [...rot.querySelectorAll('[data-slide]')];
    const tabs = [...rot.querySelectorAll('[data-tab]')];
    const bars = [...rot.querySelectorAll('.bar')];
    const DUR = 7000;
    let i = 0, timer, remaining = DUR, started = 0;
    const show = (n) => {
      i = n;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === n));
      tabs.forEach((t, k) => t.setAttribute('aria-selected', String(k === n)));
      bars.forEach((b, k) => {
        b.classList.remove('is-active', 'is-done');
        void b.offsetWidth;
        if (k < n) b.classList.add('is-done');
        if (k === n) b.classList.add(reduce ? 'is-done' : 'is-active');
      });
    };
    const schedule = (ms) => {
      clearTimeout(timer);
      if (reduce) return;
      started = Date.now(); remaining = ms;
      timer = setTimeout(() => { show((i + 1) % slides.length); schedule(DUR); }, ms);
    };
    rot.style.setProperty('--dur', DUR + 'ms');
    tabs.forEach((t, k) => t.addEventListener('click', () => { show(k); schedule(DUR); }));
    rot.addEventListener('mouseenter', () => {
      if (reduce) return;
      clearTimeout(timer); remaining -= Date.now() - started; rot.classList.add('is-paused');
    });
    rot.addEventListener('mouseleave', () => { rot.classList.remove('is-paused'); schedule(Math.max(remaining, 400)); });
    show(0); schedule(DUR);
  }

  // Console steps
  const steps = [...document.querySelectorAll('[data-step]')];
  const views = [...document.querySelectorAll('[data-view]')];
  const setStep = (n) => {
    steps.forEach((s, k) => s.setAttribute('aria-selected', String(k === n)));
    views.forEach((v, k) => v.classList.toggle('is-active', k === n));
  };
  steps.forEach((s, k) => s.addEventListener('click', () => setStep(k)));

  // Reveal on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  document.querySelectorAll('.reveal').forEach((el, idx) => {
    if (!io) { el.classList.add('is-in'); return; }
    const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.transitionDelay = Math.min(sib, 5) * 70 + 'ms';
    io.observe(el);
  });

  // Timeline progress line
  const tl = document.querySelector('.timeline');
  if (tl && io) {
    new IntersectionObserver((en, o) => {
      if (en[0].isIntersecting) { tl.style.setProperty('--progress', '100%'); o.disconnect(); }
    }, { threshold: 0.4 }).observe(tl);
  }

  // Contact form → opens email draft
  const form = document.getElementById('contact-form');
  const status = form.querySelector('.form__status');
  const F = form.elements;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = F.name.value.trim();
    const email = F.email.value.trim();
    let ok = true;
    [F.name, F.email].forEach(f => f.classList.remove('is-invalid'));
    if (!name) { F.name.classList.add('is-invalid'); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { F.email.classList.add('is-invalid'); ok = false; }
    if (!ok) { status.textContent = 'Please add your name and a valid work email.'; return; }
    const body = `Name: ${name}\nEmail: ${email}\nOrganization: ${F.org.value}\nInterest: ${F.interest.value}\n\n${F.message.value}`;
    const href = `mailto:steve.scarbrough@crucialvelocityai.com?subject=${encodeURIComponent('Briefing request: ' + F.interest.value)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Thanks. Your email app should open with the request ready to send.';
    window.location.href = href;
  });

  document.getElementById('yr').textContent = new Date().getFullYear();
})();
