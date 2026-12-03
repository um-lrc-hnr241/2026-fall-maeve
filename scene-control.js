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
      video: 'https://meez.design/web/bg-previews/299_trainmove1.mp4'
    },
    {
      id: 'awakening',
      number: '02',
      name: 'The Awakening',
      description: 'Porcelain-white synthetic forms and delicate fibers emerge from a dark laboratory.',
      annotation: 'SELF-AWARENESS / EMERGING',
      video: 'https://meez.design/web/media/ext/37c6543a9e3b1bac.mp4'
    },
    {
      id: 'forge',
      number: '03',
      name: 'The Forge',
      description: 'A symmetrical archive surrounds a suspended crimson core, evoking memory and identity.',
      annotation: 'IDENTITY MODEL / UNRESOLVED',
      video: 'https://meez.design/web/media/ext/a14ef13297c1a6d7.mp4'
    },
    {
      id: 'door',
      number: '04',
      name: 'The Door',
      description: 'A fog-filled canyon opens toward a distant vertical light above still water.',
      annotation: 'NARRATIVE STATUS / UNBOUND',
      video: 'https://meez.design/web/media/ext/680d661e1cefa0b3.mp4'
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
  const videos = new Map();

  scenes.forEach((scene, index) => {
    const video = document.createElement('video');
    video.src = scene.video;
    video.autoplay = false;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('aria-hidden', 'true');
    video.classList.toggle('is-active', index === 0);
    video.dataset.scene = scene.id;
    video.addEventListener('error', () => {
      console.error(`Scene video failed to load: ${scene.video}`, video.error);
    });
    stage.appendChild(video);
    videos.set(scene.id, video);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'scene-selector';
    button.dataset.scene = scene.id;
    button.setAttribute('aria-label', `${scene.number} — ${scene.name}: ${scene.description}`);
    button.setAttribute('aria-pressed', String(index === 0));
    button.textContent = `${scene.number} — ${scene.name}`;
    controls.appendChild(button);
  });

  function waitUntilReady(video) {
    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        video.removeEventListener('canplay', onReady);
        video.removeEventListener('error', onError);
      };
      const onReady = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(video.error || new Error('Video could not be loaded.'));
      };
      video.addEventListener('canplay', onReady, { once: true });
      video.addEventListener('error', onError, { once: true });
      video.load();
    });
  }

  const firstVideo = videos.get(scenes[0].id);
  waitUntilReady(firstVideo).then(() => firstVideo.play()).catch((error) => {
    console.error(`Scene video failed to load or play: ${scenes[0].video}`, error);
  });

  const foreground = document.createElement('img');
  foreground.className = 'scene-foreground';
  foreground.src = 'https://meez.design/web/media/ext/979624a2a689c9e3.png';
  foreground.alt = '';
  foreground.setAttribute('aria-hidden', 'true');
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

  controls.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-scene]');
    if (!button || transitioning || button.getAttribute('aria-pressed') === 'true') return;

    const scene = scenes.find((item) => item.id === button.dataset.scene);
    const incoming = scene && videos.get(scene.id);
    if (!scene || !incoming) return;
    transitioning = true;
    controls.classList.add('is-transitioning');

    try {
      await waitUntilReady(incoming);
      await incoming.play();
    } catch (error) {
      console.error(`Scene video failed to load or play: ${scene.video}`, error);
      controls.classList.remove('is-transitioning');
      transitioning = false;
      return;
    }

    const outgoing = stage.querySelector('video.is-active');
    foreground.classList.add('is-transitioning');
    metadata.classList.add('is-transitioning');
    stage.querySelectorAll('video[data-scene]').forEach((video) => {
      video.classList.toggle('is-active', video === incoming);
    });
    controls.querySelectorAll('button[data-scene]').forEach((selector) => {
      selector.setAttribute('aria-pressed', String(selector === button));
    });

    const transitionDuration = reduceMotion.matches ? 0 : 1000;
    window.setTimeout(() => {
      metadataTitle.textContent = scene.name;
      metadataDescription.textContent = scene.description;
      metadataAnnotation.textContent = scene.annotation;
      metadata.classList.remove('is-transitioning');
    }, transitionDuration);

    window.setTimeout(() => {
      if (outgoing && outgoing !== incoming) outgoing.pause();
      controls.classList.remove('is-transitioning');
      foreground.classList.remove('is-transitioning');
      transitioning = false;
    }, transitionDuration);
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
