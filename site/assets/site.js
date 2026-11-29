'use strict';

const nav = document.querySelector('#nav');
const menu = document.querySelector('#menu');
const mobile = window.matchMedia('(max-width:820px)');
const motion = window.matchMedia('(prefers-reduced-motion:no-preference)');
function setMenu(open, animate = false) {
  nav.classList.toggle('from-pointer', open && animate);
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

document.documentElement.classList.add('js');
menu.hidden = false;
menu.addEventListener('click', event => setMenu(!nav.classList.contains('open'), event.detail > 0));
mobile.addEventListener('change', () => setMenu(false));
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
      viewer.classList.toggle('from-pointer', event.detail > 0);
      viewer.showModal();
      close.focus();
    });
  });
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => opener?.focus());
}

const platformChoices = document.querySelector('.platform-choices');
if (platformChoices) {
  const buttons = Array.from(platformChoices.querySelectorAll('button'));
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  function selectPlatform(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      panels[i].hidden = i !== index;
    });
  }
  function followFragment() {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    const index = panels.findIndex(panel => panel.contains(target));
    if (index >= 0) selectPlatform(index);
    else if (!id) selectPlatform(0);
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      selectPlatform(index);
      history.replaceState(history.state, '', '#' + panels[index].id);
    });
  });
  selectPlatform(0);
  followFragment();
  platformChoices.hidden = false;
  window.addEventListener('hashchange', followFragment);
}

const stage = document.querySelector('.play-stage');
if (stage && motion.matches && window.gsap) {
  const entrance = gsap.timeline({
    defaults: {ease: 'power2.out', clearProps: 'transform,opacity'}
  });
  entrance.from(stage.querySelector('.play-phone'), {y: 12, opacity: .75, duration: .32})
    .from(stage.querySelectorAll('.chip'), {y: 5, opacity: .65, duration: .18, stagger: .08}, .25);
  const finish = () => entrance.progress(1);
  motion.addEventListener('change', finish, {once: true});
  entrance.eventCallback('onComplete', () => motion.removeEventListener('change', finish));
}
