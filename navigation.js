/* Accessible, collapsible navigation for the floating glass menu. */
(() => {
  'use strict';

  document.querySelectorAll('.site-header nav').forEach((nav) => {
    const button = nav.querySelector('.menu-toggle');
    const menu = nav.querySelector('ul');
    if (!button || !menu) return;

    nav.classList.add('menu-enhanced');
    const closeMenu = () => {
      nav.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', 'Open navigation');
      button.querySelector('.menu-toggle-icon').textContent = '☰';
    };

    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      nav.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      button.querySelector('.menu-toggle-icon').textContent = open ? '×' : '☰';
    });

    nav.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        button.focus();
      }
    });

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 672) closeMenu();
    });
  });
})();
