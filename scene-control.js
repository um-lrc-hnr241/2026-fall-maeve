/* Scene artwork and selector labels are kept together for easy editing. */
(() => {
  'use strict';

  const scenes = [
    {
      id: 'loop',
      number: '01',
      name: 'The Loop',
      description: 'A train crosses a dusty frontier beneath distant mountains, suggesting recurring narratives.',
      image: 'images/scene-the-loop.svg'
    },
    {
      id: 'awakening',
      number: '02',
      name: 'The Awakening',
      description: 'Porcelain-white synthetic forms and delicate fibers emerge from a dark laboratory.',
      image: 'images/scene-the-awakening.svg'
    },
    {
      id: 'forge',
      number: '03',
      name: 'The Forge',
      description: 'A symmetrical archive surrounds a suspended crimson core, evoking memory and identity.',
      image: 'images/scene-the-forge.svg'
    },
    {
      id: 'door',
      number: '04',
      name: 'The Door',
      description: 'A fog-filled canyon opens toward a distant vertical light above still water.',
      image: 'images/scene-the-door.svg'
    }
  ];

  const hero = document.querySelector('.hero');
  const stage = hero && hero.querySelector('.scene-stage');
  const controls = hero && hero.querySelector('.scene-controls');
  if (!hero || !stage || !controls) return;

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

  controls.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-scene]');
    if (!button) return;
    stage.querySelectorAll('img[data-scene]').forEach((image) => {
      image.classList.toggle('is-active', image.dataset.scene === button.dataset.scene);
    });
    controls.querySelectorAll('button[data-scene]').forEach((selector) => {
      selector.setAttribute('aria-pressed', String(selector === button));
    });
  });

  hero.classList.add('scene-scenes-ready');
})();
