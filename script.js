// ==========================================================================
// Inkonscroll — landing page interactions
// ==========================================================================
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Sticky nav shrink ---------------- */
  const nav = document.getElementById('nav');
  const onScrollNav = () => {
    if (window.scrollY > 12) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------------- Mobile menu ---------------- */
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');
  burger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------------- Scroll reveal ---------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion) {
    revealEls.forEach(el => el.classList.add('is-visible'));
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------------- Animated counters ---------------- */
  const statEls = document.querySelectorAll('.stat__num');
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    if (prefersReducedMotion) {
      el.textContent = target.toLocaleString() + suffix;
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString() + suffix;
    };
    requestAnimationFrame(step);
  };
  if (statEls.length && 'IntersectionObserver' in window) {
    const counterIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          counterIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    statEls.forEach(el => counterIO.observe(el));
  }

  /* ---------------- Career route: scroll-linked line + active stop ---------------- */
  const routeSection = document.getElementById('routeSection');
  const routeFill = document.getElementById('routeLineFill');
  const stops = document.querySelectorAll('.route__stop');

  const updateRoute = () => {
    if (!routeSection) return;
    const rect = routeSection.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = rect.height + vh * 0.6;
    const progressed = Math.min(Math.max(vh * 0.85 - rect.top, 0), total);
    const ratio = Math.min(progressed / total, 1);

    if (routeFill) {
      const len = 1400;
      routeFill.style.strokeDashoffset = String(len - len * ratio);
    }

    const activeCount = Math.round(ratio * stops.length);
    stops.forEach((stop, i) => {
      stop.classList.toggle('is-active', i < activeCount || ratio > 0.97);
    });
  };
  updateRoute();
  window.addEventListener('scroll', () => window.requestAnimationFrame(updateRoute), { passive: true });
  window.addEventListener('resize', updateRoute);

  /* ---------------- Testimonial carousel ---------------- */
  const track = document.getElementById('carouselTrack');
  const dotsWrap = document.getElementById('carouselDots');
  if (track && dotsWrap) {
    const slides = track.children.length;
    let index = 0;
    for (let i = 0; i < slides; i++) {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
    const dots = dotsWrap.querySelectorAll('button');

    function goTo(i) {
      index = (i + slides) % slides;
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, di) => d.classList.toggle('is-active', di === index));
    }

    let autoplay = prefersReducedMotion ? null : setInterval(() => goTo(index + 1), 6000);
    const carousel = document.getElementById('carousel');
    carousel.addEventListener('mouseenter', () => autoplay && clearInterval(autoplay));
    carousel.addEventListener('mouseleave', () => {
      if (!prefersReducedMotion) autoplay = setInterval(() => goTo(index + 1), 6000);
    });

    // basic touch swipe
    let startX = 0;
    track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const delta = e.changedTouches[0].clientX - startX;
      if (delta > 40) goTo(index - 1);
      else if (delta < -40) goTo(index + 1);
    }, { passive: true });
  }

  /* ---------------- Button ripple ---------------- */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (prefersReducedMotion) return;
      const rect = btn.getBoundingClientRect();
      btn.style.setProperty('--rx', `${e.clientX - rect.left}px`);
      btn.style.setProperty('--ry', `${e.clientY - rect.top}px`);
      btn.classList.remove('rippling');
      // force reflow to restart animation
      void btn.offsetWidth;
      btn.classList.add('rippling');
    });
  });

  /* ---------------- Newsletter form ---------------- */
  const form = document.getElementById('newsletterForm');
  const status = document.getElementById('newsletterStatus');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('newsletterEmail').value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!valid) {
        status.textContent = 'Enter a valid email address to subscribe.';
        return;
      }
      status.textContent = `You're subscribed. We'll write to ${email} weekly.`;
      form.reset();
    });
  }

  /* ---------------- Card tilt (subtle, desktop only) ---------------- */
  if (!prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.cat-card, .blog-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-6px) rotateX(${py * -4}deg) rotateY(${px * 4}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }
})();