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

  const fallbacks = {
    loop: 'images/scene-the-loop.svg',
    awakening: 'images/scene-the-awakening.svg',
    forge: 'images/scene-the-forge.svg',
    door: 'images/scene-the-door.svg'
  };

  const hero = document.querySelector('.hero');
  const stage = hero && hero.querySelector('.scene-stage');
  const controls = hero && hero.querySelector('.scene-controls');
  if (!hero || !stage || !controls) return;

  const metadata = document.createElement('div');
  metadata.className = 'scene-metadata liquid-glass';
  metadata.setAttribute('aria-live', 'polite');
  metadata.innerHTML = '<strong></strong><span></span><small></small>';
  hero.appendChild(metadata);
  const metadataTitle = metadata.querySelector('strong');
  const metadataDescription = metadata.querySelector('span');
  const metadataAnnotation = metadata.querySelector('small');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let selectedSceneId = scenes[0].id;
  let selectionVersion = 0;
  const videos = new Map();

  scenes.forEach((scene, index) => {
    const fallback = document.createElement('img');
    fallback.className = 'scene-fallback';
    fallback.src = fallbacks[scene.id];
    fallback.alt = '';
    fallback.dataset.scene = scene.id;
    fallback.classList.toggle('is-active', index === 0);
    fallback.setAttribute('aria-hidden', 'true');
    stage.appendChild(fallback);

    const video = document.createElement('video');
    video.src = scene.video;
    video.autoplay = false;
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute('muted', '');
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('aria-hidden', 'true');
    video.dataset.scene = scene.id;
    video.addEventListener('error', () => {
      const detail = video.error ? ` (media error ${video.error.code})` : '';
      console.error(`Scene video failed to load: ${scene.video}${detail}`, video.error);
      if (scene.id === selectedSceneId) showFallback(scene.id);
    });
    stage.appendChild(video);
    videos.set(scene.id, video);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'scene-selector liquid-glass';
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
        window.clearTimeout(timeout);
        video.removeEventListener('canplay', onReady);
        video.removeEventListener('error', onError);
      };
      const timeout = window.setTimeout(() => {
        cleanup();
        reject(new Error('Timed out waiting for video data.'));
      }, 8000);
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
      if (video.networkState === HTMLMediaElement.NETWORK_EMPTY) video.load();
    });
  }

  async function waitForPlayback(video) {
    const startingTime = video.currentTime;
    let playTimer;
    await Promise.race([
      video.play(),
      new Promise((resolve, reject) => {
        playTimer = window.setTimeout(() => reject(new Error('Timed out starting video playback.')), 4000);
      })
    ]).finally(() => window.clearTimeout(playTimer));
    const deadline = performance.now() + 4000;
    while (performance.now() < deadline) {
      if (video.videoWidth > 0 && video.currentTime > startingTime + 0.05) return true;
      await new Promise((resolve) => window.setTimeout(resolve, 100));
    }
    throw new Error(video.videoWidth === 0
      ? 'Video has no decoded dimensions.'
      : 'Video playback did not advance.');
  }

  function showFallback(sceneId) {
    const video = videos.get(sceneId);
    if (video) video.classList.remove('is-active');
    stage.querySelectorAll('.scene-fallback[data-scene]').forEach((fallback) => {
      fallback.classList.toggle('is-active', fallback.dataset.scene === sceneId);
    });
  }

  function pauseWhenInactive(video, version) {
    window.setTimeout(() => {
      if (version === selectionVersion && selectedSceneId !== video.dataset.scene) video.pause();
    }, 1000);
  }

  function selectScene(scene, button) {
    const version = ++selectionVersion;
    selectedSceneId = scene.id;
    stage.querySelector('.scene-foreground')?.classList.toggle('is-compatible', scene.id === 'loop');

    videos.forEach((video) => {
      video.classList.remove('is-active');
      if (video.dataset.scene !== scene.id) pauseWhenInactive(video, version);
    });
    showFallback(scene.id);
    metadataTitle.textContent = scene.name;
    metadataDescription.textContent = scene.description;
    metadataAnnotation.textContent = scene.annotation;
    controls.querySelectorAll('button[data-scene]').forEach((selector) => {
      selector.setAttribute('aria-pressed', String(selector === button));
    });

    const video = videos.get(scene.id);
    if (reduceMotion.matches) {
      video.pause();
      showFallback(scene.id);
      return;
    }
    waitUntilReady(video)
      .then(() => {
        if (version !== selectionVersion) return null;
        return waitForPlayback(video);
      })
      .then((played) => {
        if (version !== selectionVersion) {
          if (selectedSceneId !== scene.id) video.pause();
          return;
        }
        if (!played) return;
        video.classList.add('is-active');
        stage.querySelector(`.scene-fallback[data-scene="${scene.id}"]`)?.classList.remove('is-active');
      })
      .catch((error) => {
        if (version !== selectionVersion) {
          if (selectedSceneId !== scene.id) video.pause();
          return;
        }
        video.pause();
        showFallback(scene.id);
        console.error(`Scene video failed to load or play: ${scene.video}`, error);
      });
  }

  selectScene(scenes[0], controls.querySelector('button[data-scene="loop"]'));

  const foreground = document.createElement('img');
  foreground.className = `scene-foreground${selectedSceneId === 'loop' ? ' is-compatible' : ''}`;
  foreground.dataset.scene = 'loop';
  foreground.src = 'https://meez.design/web/media/ext/979624a2a689c9e3.png';
  foreground.alt = '';
  foreground.setAttribute('aria-hidden', 'true');
  foreground.addEventListener('load', () => {
    if (foreground.naturalWidth > 0) {
      console.info(`Scene foreground PNG loaded: ${foreground.naturalWidth} × ${foreground.naturalHeight}`);
    }
  });
  foreground.addEventListener('error', () => {
    console.error(`Scene foreground PNG failed to load: ${foreground.src}`);
  });
  stage.appendChild(foreground);

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let pointerX = 0;
  let pointerY = 0;
  let currentX = 0;
  let currentY = 0;
  let frame = 0;

  function moveLayers() {
    currentX += (pointerX - currentX) * 0.08;
    currentY += (pointerY - currentY) * 0.08;
    stage.style.setProperty('--parallax-x', `${currentX * 1.5}px`);
    stage.style.setProperty('--parallax-y', `${currentY * 1.5}px`);
    foreground.style.setProperty('--foreground-x', `${currentX * 3.5}px`);
    foreground.style.setProperty('--foreground-y', `${currentY * 3.5}px`);
    videos.forEach((video) => {
      video.style.setProperty('--parallax-x', `${currentX * 5}px`);
      video.style.setProperty('--parallax-y', `${currentY * 5}px`);
    });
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
      if (reduceMotion.matches || event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      pointerX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
      pointerY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
      if (!frame) frame = window.requestAnimationFrame(moveLayers);
    });
    hero.addEventListener('pointerleave', resetParallax);
  }

  controls.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-scene]');
    if (!button || button.dataset.scene === selectedSceneId) return;

    const scene = scenes.find((item) => item.id === button.dataset.scene);
    if (scene) selectScene(scene, button);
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
      selectionVersion += 1;
      videos.forEach((video) => {
        video.pause();
        video.classList.remove('is-active');
      });
      showFallback(selectedSceneId);
    } else {
      const scene = scenes.find((item) => item.id === selectedSceneId);
      const button = controls.querySelector(`button[data-scene="${selectedSceneId}"]`);
      if (scene && button) selectScene(scene, button);
    }
  });

  hero.classList.add('scene-scenes-ready');
})();
