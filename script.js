(() => {
  const nav = document.getElementById('nav');
  const burger = document.getElementById('nav-burger');
  const links = document.querySelector('.nav__links');
  const form = document.getElementById('contact-form');
  const note = document.getElementById('contact-note');

  // Nav : état scrolled
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu burger
  if (burger && links) {
    burger.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        links.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Delais d'apparition en CSS animation-delay
  document.querySelectorAll('.reveal[data-reveal-delay]').forEach((el) => {
    el.style.animationDelay = `${Number(el.dataset.revealDelay) || 0}ms`;
  });

  // Count-up animé des chiffres clés. On affiche immédiatement la valeur finale
  // (fallback sans IO, no-JS et rendu statique), puis on rejoue l'animation
  // depuis 0 quand l'élément entre à l'écran.
  const counters = document.querySelectorAll('[data-count-to]');
  const format = (n) => n.toLocaleString('fr-FR');
  counters.forEach((el) => {
    const finalText = format(Number(el.dataset.countTo));
    el.insertBefore(document.createTextNode(finalText), el.firstChild);
  });

  if (counters.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const animate = (el) => {
      const to = Number(el.dataset.countTo);
      const duration = Math.min(1600, 600 + to);
      const start = performance.now();
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      const textNode = el.firstChild;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        textNode.nodeValue = format(Math.round(to * ease(p)));
        if (p < 1) requestAnimationFrame(tick);
      };
      textNode.nodeValue = '0';
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    counters.forEach((el) => io.observe(el));
  }

  // Parallax léger (optionnel, via data-parallax)
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (parallaxEls.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const update = () => {
      const viewCenter = window.innerHeight / 2;
      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const elCenter = rect.top + rect.height / 2;
        const delta = (viewCenter - elCenter) * Number(el.dataset.parallax || 0);
        el.style.transform = `translate3d(0, ${delta.toFixed(1)}px, 0)`;
      });
    };
    let raf = 0;
    const onMove = () => { if (!raf) raf = requestAnimationFrame(() => { update(); raf = 0; }); };
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onMove);
    update();
  }

  // Formulaire
  if (form && note) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const nom = (data.get('nom') || '').toString().trim();
      const email = (data.get('email') || '').toString().trim();

      if (!nom || !email || !/^\S+@\S+\.\S+$/.test(email)) {
        note.textContent = 'Merci de renseigner un nom et une adresse email valides.';
        note.style.color = '#F2EADA';
        return;
      }
      note.textContent = `Merci ${nom.split(' ')[0]}. Nous vous contactons sous 48 heures.`;
      note.style.color = '#E8DCC0';
      form.reset();
    });
  }
})();
