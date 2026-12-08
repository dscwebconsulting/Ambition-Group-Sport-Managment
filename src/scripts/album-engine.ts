import EmblaCarousel from 'embla-carousel';
import gsap from 'gsap';

type SectionId = 'cover' | 'players' | 'our-story' | 'about' | 'social-commitment';

const SECTION_META: Record<SectionId, { code: string; label: string; path: string; order: number }> = {
  cover: { code: '00', label: 'Cover', path: '/', order: 0 },
  players: { code: '01', label: 'Players', path: '/players', order: 1 },
  'our-story': { code: '02', label: 'Our Story', path: '/our-story', order: 2 },
  about: { code: '03', label: 'About', path: '/about', order: 3 },
  'social-commitment': { code: '04', label: 'Social Commitment', path: '/social-commitment', order: 4 },
};

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initAlbumEngine(): void {
  const app = document.getElementById('album-app');
  if (!app) return;

  let currentSection = (app.dataset.initialSection as SectionId) || 'cover';
  let isAnimating = false;
  let mobileCarousel: ReturnType<typeof EmblaCarousel> | null = null;

  const spreadShell = document.getElementById('album-spread-shell');
  const overlay = document.getElementById('page-turn-overlay');
  const leaves = Array.from(document.querySelectorAll<HTMLElement>('[data-turn-leaf]'));
  const chapterLabel = document.getElementById('topbar-chapter-label');
  const dialog = document.getElementById('album-index-dialog') as HTMLDialogElement | null;

  const updateNavState = (target: SectionId) => {
    const meta = SECTION_META[target];
    if (chapterLabel) chapterLabel.textContent = `${meta.code} · ${meta.label}`;
    document.querySelectorAll<HTMLAnchorElement>('.album-nav-pill').forEach((pill) => {
      const active = pill.dataset.albumLink === target;
      pill.classList.toggle('bg-[var(--ag-red)]', active);
      pill.classList.toggle('text-white', active);
      pill.classList.toggle('text-white/75', !active);
      if (active) pill.setAttribute('aria-current', 'page');
      else pill.removeAttribute('aria-current');
    });
  };

  const showSectionDom = (target: SectionId) => {
    document.querySelectorAll<HTMLElement>('[data-section]').forEach((sec) => {
      sec.classList.toggle('hidden', sec.dataset.section !== target);
    });
    if (spreadShell) {
      spreadShell.classList.toggle('hidden', target === 'cover');
    }
    updateNavState(target);
    if (target === 'players') {
      mobileCarousel?.reInit();
    }
  };

  const animateIntoSection = (target: SectionId) => {
    if (prefersReducedMotion()) return;
    const targetEl = document.querySelector<HTMLElement>(`[data-section="${target}"]`);
    if (!targetEl) return;
    const items = targetEl.querySelectorAll<HTMLElement>('[data-sub-item]');
    if (items.length > 0) {
      gsap.fromTo(
        items,
        { opacity: 0, y: 18, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.42, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    } else {
      gsap.fromTo(
        targetEl,
        { opacity: 0, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }
  };

  const navigateToSection = (target: SectionId, pushHistory = true) => {
    if (target === currentSection || isAnimating) {
      dialog?.close();
      return;
    }

    dialog?.close();

    if (pushHistory) {
      window.history.pushState({ section: target }, '', SECTION_META[target].path);
    }

    if (prefersReducedMotion() || !overlay || leaves.length === 0) {
      showSectionDom(target);
      currentSection = target;
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    isAnimating = true;
    const forward = SECTION_META[target].order >= SECTION_META[currentSection].order;
    const pageCount = Math.min(3, Math.max(1, Math.abs(SECTION_META[target].order - SECTION_META[currentSection].order)));
    const activeLeaves = leaves.slice(0, pageCount);

    overlay.classList.remove('hidden');
    overlay.classList.add('flex');

    gsap.set(leaves, { display: 'none' });
    gsap.set(activeLeaves, {
      display: 'block',
      rotateY: forward ? 0 : -165,
      opacity: 1,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
        isAnimating = false;
      },
    });

    tl.to(activeLeaves, {
      rotateY: forward ? -175 : 0,
      opacity: 0.92,
      duration: 0.58,
      stagger: 0.08,
      ease: 'power2.inOut',
    })
      .add(() => {
        showSectionDom(target);
        currentSection = target;
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, '-=0.22')
      .to(activeLeaves, {
        opacity: 0,
        duration: 0.18,
      })
      .add(() => {
        animateIntoSection(target);
      }, '-=0.1');
  };

  // Intercept internal album links
  document.querySelectorAll<HTMLAnchorElement>('[data-album-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = link.dataset.albumLink as SectionId | undefined;
      if (!target || !(target in SECTION_META)) return;
      e.preventDefault();
      navigateToSection(target, true);
    });
  });

  // Browser back / forward
  window.addEventListener('popstate', () => {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    const match = (Object.keys(SECTION_META) as SectionId[]).find(
      (k) => SECTION_META[k].path === path
    );
    navigateToSection(match ?? 'cover', false);
  });

  // Subsections ("animazione accompagna l'utente dentro il contenuto")
  document.querySelectorAll<HTMLButtonElement>('[data-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.subtab;
      if (!key) return;
      const [group] = key.split(':');

      // Update tabs in this group
      document.querySelectorAll<HTMLButtonElement>(`[data-subtab^="${group}:"]`).forEach((tab) => {
        const isActive = tab.dataset.subtab === key;
        tab.setAttribute('aria-selected', String(isActive));
        if (group === 'story') {
          tab.classList.toggle('bg-[var(--ag-navy)]', isActive);
          tab.classList.toggle('border-[var(--ag-navy)]', isActive);
          tab.classList.toggle('text-white', isActive);
          tab.classList.toggle('bg-white', !isActive);
          tab.classList.toggle('text-[var(--ag-navy)]', !isActive);
          tab.classList.toggle('border-[var(--ag-border)]', !isActive);
        } else {
          tab.classList.toggle('bg-[var(--ag-navy)]', isActive);
          tab.classList.toggle('text-white', isActive);
          tab.classList.toggle('bg-white', !isActive);
          tab.classList.toggle('text-[var(--ag-navy)]', !isActive);
        }
      });

      // Show target subpanel & animate "into" it
      document.querySelectorAll<HTMLElement>(`[data-subpanel^="${group}:"]`).forEach((panel) => {
        const isTarget = panel.dataset.subpanel === key;
        panel.classList.toggle('hidden', !isTarget);
        if (isTarget && !prefersReducedMotion()) {
          const items = panel.querySelectorAll<HTMLElement>('[data-sub-item]');
          const animTargets = items.length > 0 ? items : [panel];
          gsap.fromTo(
            animTargets,
            { opacity: 0, y: 14, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' }
          );
        }
      });

      if (key === 'players:all') {
        mobileCarousel?.reInit();
      }
    });
  });

  // 3D Tilt + Dynamic Foil Sheen on Stickers & Cover Crest
  if (!prefersReducedMotion()) {
    document.querySelectorAll<HTMLElement>('[data-sticker-tilt]').forEach((el) => {
      const sheen = el.querySelector<HTMLElement>('.sticker-sheen');
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 10;
        const ry = (px - 0.5) * 12;
        el.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        if (sheen) {
          sheen.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          sheen.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        }
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  // Sticker Front/Back Flip
  document.querySelectorAll<HTMLElement>('[data-sticker-card]').forEach((card) => {
    const buttons = card.querySelectorAll<HTMLButtonElement>('[data-sticker-toggle]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const isFlipped = card.classList.toggle('is-flipped');
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(isFlipped)));
      });
    });
  });

  // Index Dialog
  const openBtn = document.getElementById('open-index-btn');
  const closeBtn = document.getElementById('close-index-btn');
  if (dialog && openBtn && closeBtn) {
    openBtn.addEventListener('click', () => dialog.showModal());
    closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // Language Switcher Placeholder
  const toast = document.getElementById('lang-toast');
  let timer: number | undefined;
  document.querySelectorAll<HTMLButtonElement>('[data-lang-placeholder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!toast) return;
      const lang = btn.dataset.langPlaceholder ?? 'IT/FR';
      toast.textContent = `English draft active. ${lang} version will be connected in the multilingual pass.`;
      toast.classList.remove('hidden');
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => toast.classList.add('hidden'), 3000);
    });
  });

  // Mobile Players Carousel (1 page at a time)
  const emblaRoot = document.getElementById('players-embla');
  const prevBtn = document.getElementById('players-prev') as HTMLButtonElement | null;
  const nextBtn = document.getElementById('players-next') as HTMLButtonElement | null;
  const counter = document.getElementById('mobile-slide-counter');
  if (emblaRoot && prevBtn && nextBtn && counter) {
    mobileCarousel = EmblaCarousel(emblaRoot, { align: 'start', containScroll: 'trimSnaps', loop: false });
    const updateControls = () => {
      if (!mobileCarousel) return;
      const idx = mobileCarousel.selectedScrollSnap();
      const total = mobileCarousel.scrollSnapList().length;
      counter.textContent = `Sticker ${idx + 1} of ${total}`;
      prevBtn.disabled = !mobileCarousel.canScrollPrev();
      nextBtn.disabled = !mobileCarousel.canScrollNext();
      prevBtn.classList.toggle('opacity-40', prevBtn.disabled);
      nextBtn.classList.toggle('opacity-40', nextBtn.disabled);
    };
    prevBtn.addEventListener('click', () => mobileCarousel?.scrollPrev());
    nextBtn.addEventListener('click', () => mobileCarousel?.scrollNext());
    mobileCarousel.on('select', updateControls);
    mobileCarousel.on('reInit', updateControls);
    updateControls();
  }

  // Demo Contact Form
  const form = document.getElementById('demo-contact-form') as HTMLFormElement | null;
  const status = document.getElementById('contact-form-status');
  if (form && status) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      status.textContent = 'Demo preview: form validated locally. Email delivery will be connected on Hostinger.';
      status.classList.remove('hidden');
    });
  }
}

initAlbumEngine();
