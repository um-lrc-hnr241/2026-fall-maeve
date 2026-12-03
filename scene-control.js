/* Scene artwork and selector labels are kept together for easy editing. */
(() => {
  'use strict';

  const scenes = [
    {
      id: 'loop',
      number: '01',
      name: 'The Loop',
      description: 'A train crosses a dusty frontier beneath distant mountains, suggesting recurring narratives.',
      annotation: 'NARRATIVE CYCLE / 01',
      image: 'images/scene-the-loop.svg'
    },
    {
      id: 'awakening',
      number: '02',
      name: 'The Awakening',
      description: 'Porcelain-white synthetic forms and delicate fibers emerge from a dark laboratory.',
      annotation: 'SELF-AWARENESS / EMERGING',
      image: 'images/scene-the-awakening.svg'
    },
    {
      id: 'forge',
      number: '03',
      name: 'The Forge',
      description: 'A symmetrical archive surrounds a suspended crimson core, evoking memory and identity.',
      annotation: 'IDENTITY MODEL / UNRESOLVED',
      image: 'images/scene-the-forge.svg'
    },
    {
      id: 'door',
      number: '04',
      name: 'The Door',
      description: 'A fog-filled canyon opens toward a distant vertical light above still water.',
      annotation: 'NARRATIVE STATUS / UNBOUND',
      image: 'images/scene-the-door.svg'
    }
  ];

  const hero = document.querySelector('.hero');
  const stage = hero && hero.querySelector('.scene-stage');
  const controls = hero && hero.querySelector('.scene-controls');
  if (!hero || !stage || !controls) return;

  const metadata = document.createElement('div');
  metadata.className = 'scene-metadata';
  metadata.setAttribute('aria-live', 'polite');
  metadata.innerHTML = '<strong></strong><span></span><small></small>';
  hero.appendChild(metadata);
  const metadataTitle = metadata.querySelector('strong');
  const metadataDescription = metadata.querySelector('span');
  const metadataAnnotation = metadata.querySelector('small');
  let transitioning = false;

  scenes.forEach((scene, index) => {
    const image = document.createElement('img');
    image.src = scene.image;
    image.alt = '';
    image.width = 1600;
    image.height = 1000;
    image.decoding = 'async';
    image.classList.toggle('is-active', index === 0);
    image.dataset.scene = scene.id;
    stage.appendChild(image);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'scene-selector';
    button.dataset.scene = scene.id;
    button.setAttribute('aria-label', `${scene.number} — ${scene.name}: ${scene.description}`);
    button.setAttribute('aria-pressed', String(index === 0));
    button.textContent = `${scene.number} — ${scene.name}`;
    controls.appendChild(button);
  });

  const foreground = document.createElement('div');
  foreground.className = 'scene-foreground';
  stage.appendChild(foreground);

  metadataTitle.textContent = scenes[0].name;
  metadataDescription.textContent = scenes[0].description;
  metadataAnnotation.textContent = scenes[0].annotation;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pointerX = 0;
  let pointerY = 0;
  let currentX = 0;
  let currentY = 0;
  let frame = 0;

  function moveLayers() {
    currentX += (pointerX - currentX) * 0.08;
    currentY += (pointerY - currentY) * 0.08;
    stage.style.setProperty('--parallax-x', `${currentX * 5}px`);
    stage.style.setProperty('--parallax-y', `${currentY * 5}px`);
    foreground.style.setProperty('--foreground-x', `${currentX * 12}px`);
    foreground.style.setProperty('--foreground-y', `${currentY * 12}px`);
    if (Math.abs(pointerX - currentX) > 0.01 || Math.abs(pointerY - currentY) > 0.01) {
      frame = window.requestAnimationFrame(moveLayers);
    } else {
      frame = 0;
    }
  }

  function resetParallax() {
    pointerX = 0;
    pointerY = 0;
    if (!frame && !reduceMotion.matches) frame = window.requestAnimationFrame(moveLayers);
  }

  if (finePointer.matches && !reduceMotion.matches) {
    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      pointerX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
      pointerY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
      if (!frame) frame = window.requestAnimationFrame(moveLayers);
    });
    hero.addEventListener('pointerleave', resetParallax);
  }

  controls.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-scene]');
    if (!button || transitioning || button.getAttribute('aria-pressed') === 'true') return;

    const scene = scenes.find((item) => item.id === button.dataset.scene);
    if (!scene) return;
    transitioning = true;
    controls.classList.add('is-transitioning');
    foreground.classList.add('is-transitioning');
    metadata.classList.add('is-transitioning');
    stage.querySelectorAll('img[data-scene]').forEach((image) => {
      image.classList.toggle('is-active', image.dataset.scene === scene.id);
    });
    controls.querySelectorAll('button[data-scene]').forEach((selector) => {
      selector.setAttribute('aria-pressed', String(selector === button));
    });

    window.setTimeout(() => {
      metadataTitle.textContent = scene.name;
      metadataDescription.textContent = scene.description;
      metadataAnnotation.textContent = scene.annotation;
      metadata.classList.remove('is-transitioning');
    }, 800);

    window.setTimeout(() => {
      controls.classList.remove('is-transitioning');
      foreground.classList.remove('is-transitioning');
      transitioning = false;
    }, 1600);
  });

  reduceMotion.addEventListener?.('change', () => {
    if (reduceMotion.matches) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      pointerX = 0;
      pointerY = 0;
      currentX = 0;
      currentY = 0;
      stage.style.setProperty('--parallax-x', '0px');
      stage.style.setProperty('--parallax-y', '0px');
      foreground.style.setProperty('--foreground-x', '0px');
      foreground.style.setProperty('--foreground-y', '0px');
    }
  });

  hero.classList.add('scene-scenes-ready');
})();
