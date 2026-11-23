/* ==========================================================================
   WB SEGURANÇA ELETRÔNICA — ENGINE DE INTERAÇÕES E ANIMAÇÕES
   Progressivo: se JS falhar ou prefers-reduced-motion estiver ativo,
   todo o conteúdo permanece imediatamente visível.
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Atualizar ano no rodapé
     ------------------------------------------------------------------------ */
  const yearTarget = document.getElementById('wb-year');
  if (yearTarget) {
    yearTarget.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Estado do cabeçalho ao rolar (passivo via requestAnimationFrame)
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.wb-header');
  let scrollTicking = false;

  function updateHeaderState() {
    if (!header) return;
    if (window.scrollY > 24) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
    scrollTicking = false;
  }

  if (header) {
    updateHeaderState();
    window.addEventListener(
      'scroll',
      function () {
        if (!scrollTicking) {
          window.requestAnimationFrame(updateHeaderState);
          scrollTicking = true;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     3. Menu Mobile (Abertura/Fechamento suave, Escape e clique fora)
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('wb-menu-toggle');
  const mobileDrawer = document.getElementById('wb-mobile-drawer');
  const mobileBackdrop = document.getElementById('wb-mobile-backdrop');

  function setMobileMenu(open) {
    if (!menuToggle || !mobileDrawer || !mobileBackdrop) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileDrawer.classList.toggle('is-open', open);
    mobileBackdrop.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  if (menuToggle && mobileDrawer && mobileBackdrop) {
    menuToggle.addEventListener('click', function () {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isExpanded);
    });

    mobileBackdrop.addEventListener('click', function () {
      setMobileMenu(false);
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenu(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setMobileMenu(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Revelação progressiva (One-shot IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll(
    '.wb-reveal, .wb-reveal-left, .wb-reveal-right, .wb-mask-reveal, .wb-accent-line'
  );

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    revealTargets.forEach(function (el) {
      const delay = el.getAttribute('data-delay');
      if (delay) {
        el.style.transitionDelay = delay + 'ms';
      }
    });

    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    revealTargets.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     5. Contagem progressiva dos indicadores (quem-somos.html, 1x apenas)
     ------------------------------------------------------------------------ */
  const statCounters = document.querySelectorAll('[data-count-target]');

  function animateCounter(el) {
    const target = Number(el.getAttribute('data-count-target'));
    const prefix = el.getAttribute('data-count-prefix') || '';
    const suffix = el.getAttribute('data-count-suffix') || '';
    if (!Number.isFinite(target)) return;

    if (prefersReducedMotion) {
      el.textContent = prefix + target + suffix;
      return;
    }

    const duration = 1450;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = prefix + current + suffix;

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = prefix + target + suffix;
      }
    }

    window.requestAnimationFrame(step);
  }

  if (statCounters.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      statCounters.forEach(function (el) {
        const prefix = el.getAttribute('data-count-prefix') || '';
        const target = el.getAttribute('data-count-target') || '';
        const suffix = el.getAttribute('data-count-suffix') || '';
        el.textContent = prefix + target + suffix;
      });
    } else {
      const statsObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );

      statCounters.forEach(function (el) {
        statsObserver.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Parallax discreto em #parallax (somente desktop, sem reduced motion)
     ------------------------------------------------------------------------ */
  const parallaxEl = document.getElementById('parallax');
  const parallaxSection = parallaxEl ? parallaxEl.closest('.wb-parallax-band') : null;

  if (parallaxEl && parallaxSection && !prefersReducedMotion) {
    let parallaxVisible = false;
    let parallaxTicking = false;

    function updateParallax() {
      if (!parallaxVisible || window.innerWidth < 992) {
        parallaxEl.style.transform = 'translate3d(0, 0, 0)';
        parallaxTicking = false;
        return;
      }
      const rect = parallaxSection.getBoundingClientRect();
      const viewportMid = window.innerHeight / 2;
      const sectionMid = rect.top + rect.height / 2;
      const delta = (sectionMid - viewportMid) / window.innerHeight;
      const offset = Math.max(-22, Math.min(22, delta * -28));
      parallaxEl.style.transform = 'translate3d(0, ' + offset.toFixed(1) + 'px, 0)';
      parallaxTicking = false;
    }

    if ('IntersectionObserver' in window) {
      const pObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            parallaxVisible = entry.isIntersecting;
            if (parallaxVisible) {
              window.requestAnimationFrame(updateParallax);
            }
          });
        },
        { rootMargin: '100px 0px' }
      );
      pObserver.observe(parallaxSection);
    } else {
      parallaxVisible = true;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (parallaxVisible && !parallaxTicking) {
          window.requestAnimationFrame(updateParallax);
          parallaxTicking = true;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     7. Transição suave entre páginas (com fallback e sem flashes brancos)
     ------------------------------------------------------------------------ */
  window.addEventListener('pageshow', function () {
    document.body.classList.remove('wb-page-leaving');
  });

  if (!prefersReducedMotion) {
    document.querySelectorAll('a[href]').forEach(function (anchor) {
      anchor.addEventListener('click', function (event) {
        if (
          event.defaultPrevented ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          anchor.target === '_blank'
        ) {
          return;
        }

        const href = anchor.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('tel:') || href.startsWith('mailto:')) {
          return;
        }

        // Navegação nativa via View Transitions quando suportada, ou fallback suave de opacidade
        if (!('startViewTransition' in document)) {
          event.preventDefault();
          document.body.classList.add('wb-page-leaving');
          window.setTimeout(function () {
            window.location.href = href;
          }, 180);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Carrossel de Depoimentos de Clientes (index.html)
     ------------------------------------------------------------------------ */
  const track = document.getElementById('wb-testimonials-track');
  const prevBtn = document.getElementById('wb-testimonials-prev');
  const nextBtn = document.getElementById('wb-testimonials-next');
  const dotsContainer = document.getElementById('wb-testimonials-dots');

  if (track && prevBtn && nextBtn && dotsContainer) {
    const cards = Array.from(track.querySelectorAll('.wb-testimonial-card'));
    let currentIndex = 0;

    function getVisibleCount() {
      if (window.innerWidth >= 992) return 3;
      if (window.innerWidth >= 768) return 2;
      return 1;
    }

    function getMaxIndex() {
      return Math.max(0, cards.length - getVisibleCount());
    }

    function renderDots(maxIndex) {
      const needed = maxIndex + 1;
      if (dotsContainer.children.length === needed) {
        Array.from(dotsContainer.children).forEach(function (dot, idx) {
          const active = idx === currentIndex;
          dot.classList.toggle('is-active', active);
          dot.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        return;
      }

      dotsContainer.innerHTML = '';
      for (let i = 0; i < needed; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'wb-carousel-dot' + (i === currentIndex ? ' is-active' : '');
        dot.setAttribute('aria-label', 'Ir para posição ' + (i + 1) + ' dos depoimentos');
        dot.setAttribute('aria-selected', i === currentIndex ? 'true' : 'false');
        dot.addEventListener('click', function () {
          goToIndex(i);
        });
        dotsContainer.appendChild(dot);
      }
    }

    function updateCarousel() {
      if (cards.length === 0) return;
      const maxIndex = getMaxIndex();
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      if (currentIndex < 0) currentIndex = 0;

      const cardWidth = cards[0].getBoundingClientRect().width;
      const gap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap) || 24;
      const offset = currentIndex * (cardWidth + gap);

      track.style.transform = 'translate3d(' + (-offset).toFixed(2) + 'px, 0, 0)';
      prevBtn.disabled = currentIndex === 0;
      nextBtn.disabled = currentIndex >= maxIndex;
      renderDots(maxIndex);
    }

    function goToIndex(index) {
      const maxIndex = getMaxIndex();
      currentIndex = Math.max(0, Math.min(index, maxIndex));
      updateCarousel();
    }

    prevBtn.addEventListener('click', function () {
      goToIndex(currentIndex - 1);
    });

    nextBtn.addEventListener('click', function () {
      goToIndex(currentIndex + 1);
    });

    // Suporte a gesto de deslize (touch)
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener(
      'touchstart',
      function (e) {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );

    track.addEventListener(
      'touchend',
      function (e) {
        touchEndX = e.changedTouches[0].screenX;
        const delta = touchStartX - touchEndX;
        if (Math.abs(delta) > 42) {
          goToIndex(currentIndex + (delta > 0 ? 1 : -1));
        }
      },
      { passive: true }
    );

    // Suporte a teclado dentro da região do carrossel
    const carouselRegion = track.closest('.wb-testimonials-carousel');
    if (carouselRegion) {
      carouselRegion.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
          goToIndex(currentIndex + 1);
        } else if (e.key === 'ArrowLeft') {
          goToIndex(currentIndex - 1);
        }
      });
    }

    let resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(updateCarousel, 120);
    });

    updateCarousel();
  }
})();

