'use strict';

const nav = document.querySelector('#nav');
const menu = document.querySelector('#menu');
const mobile = window.matchMedia('(max-width:960px)');
const motion = window.matchMedia('(prefers-reduced-motion:no-preference)');
let menuAnimation;

function setMenu(open, animate = false) {
  menuAnimation?.kill();
  nav.style.removeProperty('opacity');
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  if (open && animate && motion.matches && window.gsap) {
    menuAnimation = gsap.from(nav, {opacity: .65, duration: .16, clearProps: 'opacity'});
  }
}

document.documentElement.classList.add('js');
menu.hidden = false;
menu.addEventListener('click', event => setMenu(!nav.classList.contains('open'), event.detail > 0));
mobile.addEventListener('change', () => setMenu(false));
nav.addEventListener('click', event => {
  if (mobile.matches && event.target.closest('a')) setMenu(false);
});
motion.addEventListener('change', () => menuAnimation?.progress(1));
document.addEventListener('click', event => {
  if (nav.classList.contains('open') && !event.target.closest('header')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

function officialListing(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.origin === 'https://play.google.com' && !url.username && !url.password
      && url.pathname === '/store/apps/details' && !!url.searchParams.get('id') ? url.href : null;
  } catch {
    return null;
  }
}

const listing = officialListing(window.somaiRelease?.googlePlayUrl);
if (listing) {
  document.querySelectorAll('[data-install-primary]').forEach(link => {
    link.href = listing;
    link.querySelector('span').textContent = 'Instalar pela Google Play';
  });
  const status = document.querySelector('[data-store-status]');
  const intro = document.querySelector('[data-store-intro]');
  if (status) status.textContent = 'Disponível na loja';
  if (intro) intro.textContent = 'Conheça o Somaí e instale a versão oficial direto pela Google Play.';
}

const viewer = document.querySelector('#viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const image = viewer.querySelector('#viewer-image');
  const title = viewer.querySelector('#viewer-title');
  const close = viewer.querySelector('#close-viewer');
  let opener;
  document.querySelectorAll('[data-preview]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      title.textContent = link.dataset.preview;
      viewer.setAttribute('aria-labelledby', 'viewer-title');
      viewer.showModal();
      close.focus();
    });
  });
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => opener?.focus());
}

if (window.gsap) {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const stage = document.querySelector('.play-stage');
    if (stage) {
      const entrance = gsap.timeline({defaults: {ease: 'power2.out', clearProps: 'transform,opacity'}});
      entrance.from('.play-phone', {y: 14, opacity: .7, duration: .44})
        .from('.chip', {y: 7, opacity: .5, duration: .23, stagger: .07}, .18);
    }
    const devices = document.querySelector('.devices');
    if (devices) gsap.from(devices, {y: 9, opacity: .7, duration: .36, clearProps: 'transform,opacity'});
    if (!('IntersectionObserver' in window)) return;
    const animations = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const animation = gsap.from(entry.target.children, {
          opacity: .75, y: 6, duration: .25, stagger: .04, clearProps: 'transform,opacity',
          onComplete() { animations.delete(this); }
        });
        animations.add(animation);
      }
    }, {threshold: .1});
    document.querySelectorAll('.gallery,.cards,.features').forEach(group => observer.observe(group));
    return () => {
      observer.disconnect();
      animations.forEach(animation => animation.revert());
    };
  });
}
