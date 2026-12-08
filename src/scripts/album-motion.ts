import EmblaCarousel from 'embla-carousel';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

function initIndexDialog(): void {
  const dialog = document.getElementById('album-index-dialog') as HTMLDialogElement | null;
  const openBtn = document.getElementById('open-index-btn');
  const closeBtn = document.getElementById('close-index-btn');
  if (!dialog || !openBtn || !closeBtn) return;

  openBtn.addEventListener('click', () => {
    dialog.showModal();
  });

  closeBtn.addEventListener('click', () => {
    dialog.close();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
}

function initLanguagePlaceholder(): void {
  const toast = document.getElementById('lang-toast');
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-lang-placeholder]');
  if (!toast || buttons.length === 0) return;

  let hideTimer: number | undefined;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.langPlaceholder ?? 'IT/FR';
      toast.textContent = `English draft active. ${lang} translation route will be connected in the multilingual pass.`;
      toast.classList.remove('hidden');
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        toast.classList.add('hidden');
      }, 3200);
    });
  });
}

function initStickerFlip(): void {
  const cards = document.querySelectorAll<HTMLElement>('[data-sticker-card]');
  cards.forEach((card) => {
    const buttons = card.querySelectorAll<HTMLButtonElement>('[data-sticker-toggle]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const isFlipped = card.classList.toggle('is-flipped');
        buttons.forEach((b) => {
          b.setAttribute('aria-pressed', String(isFlipped));
        });
      });
    });
  });
}

function initPlayersMobileCarousel(): void {
  const root = document.getElementById('players-embla');
  const prevBtn = document.getElementById('players-prev') as HTMLButtonElement | null;
  const nextBtn = document.getElementById('players-next') as HTMLButtonElement | null;
  const counter = document.getElementById('mobile-slide-counter');
  if (!root || !prevBtn || !nextBtn || !counter) return;

  const embla = EmblaCarousel(root, {
    align: 'start',
    containScroll: 'trimSnaps',
    loop: false,
  });

  const updateControls = () => {
    const idx = embla.selectedScrollSnap();
    const total = embla.scrollSnapList().length;
    counter.textContent = `Sticker ${idx + 1} of ${total}`;
    prevBtn.disabled = !embla.canScrollPrev();
    nextBtn.disabled = !embla.canScrollNext();
    prevBtn.classList.toggle('opacity-40', prevBtn.disabled);
    nextBtn.classList.toggle('opacity-40', nextBtn.disabled);
  };

  prevBtn.addEventListener('click', () => embla.scrollPrev());
  nextBtn.addEventListener('click', () => embla.scrollNext());
  embla.on('select', updateControls);
  embla.on('reInit', updateControls);
  updateControls();
}

function initDemoContactForm(): void {
  const form = document.getElementById('demo-contact-form') as HTMLFormElement | null;
  const status = document.getElementById('contact-form-status');
  if (!form || !status) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = 'Demo preview: form validated locally. Email delivery will be connected on Hostinger.';
    status.classList.remove('hidden');
  });
}

function initMotion(): void {
  const prefersMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  if (!prefersMotion) return;

  const lenis = new Lenis({
    duration: 1.05,
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  const reveals = document.querySelectorAll<HTMLElement>('[data-reveal]');
  reveals.forEach((el) => {
    gsap.from(el, {
      y: 16,
      opacity: 0,
      duration: 0.55,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });
}

initIndexDialog();
initLanguagePlaceholder();
initStickerFlip();
initPlayersMobileCarousel();
initDemoContactForm();
initMotion();
