(() => {
  'use strict';

  const COLUMNS = window.MapData.WIDTH;
  const ROWS = window.MapData.HEIGHT;
  const display = window.EditorDisplay;
  for (const pose of Object.values(window.CreatureDirectionArt['poison-ooze'])) pose.src += '?v=wave-1';
  const TILE_SIZE = display.settings.tileSize;
  const { TERRAIN } = window.MapData;
  const MOB_TYPES = Object.freeze({
    bat: { name: 'Летучая мышь - вампир', team: 'enemy', src: 'assets/mobs/bat-vampire.png', displaySize: { width: 72, height: 86 }, padding: { top: 27, right: 4, bottom: 15, left: 3 } },
    'bat-flock': { name: 'Летучие мыши', team: 'enemy', src: 'assets/mobs/bat-flock.png', displaySize: { width: 72, height: 86 }, padding: { top: 65, right: 31, bottom: 34, left: 31 } },
    wolf: { name: 'Волк', team: 'enemy', src: 'assets/mobs/wolf-clean.png', displaySize: { width: 90, height: 108 }, padding: { top: 88, right: 2, bottom: 8, left: 2 } },
    'black-wolf': { name: 'Чёрный волк', team: 'enemy', src: 'assets/mobs/black-wolf-clean.png', displaySize: { width: 90, height: 108 }, padding: { top: 88, right: 2, bottom: 8, left: 2 } },
    'bear': { name: 'Медведь', team: 'enemy', src: 'assets/mobs/bear.png', displaySize: { width: 90, height: 108 }, padding: { top: 30, right: 4, bottom: 4, left: 4 } },
    werewolf: { name: 'Оборотень', team: 'enemy', src: 'assets/mobs/werewolf.png', displaySize: { width: 90, height: 108 }, padding: { top: 4.777778, right: 9.6, bottom: 4.777778, left: 8.4 } },
    hound: { name: 'Гончая', team: 'enemy', src: 'assets/mobs/hound.png', displaySize: { width: 72, height: 86 }, padding: { top: 22.694444, right: 7.2, bottom: 4.777778, left: 6 } },
    ifrit: { name: 'Ифрит', team: 'enemy', src: 'assets/mobs/ifrit.png', displaySize: { width: 54, height: 78 }, padding: { top: 4, right: 7, bottom: 5, left: 6 } },
    'gelatinous-cube': { name: 'Желатиновый куб', team: 'enemy', src: 'assets/mobs/gelatinous-cube.png', displaySize: { width: 48, height: 48 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    'dragon-turtle': { name: 'Драконовая черепаха', team: 'enemy', src: 'assets/mobs/dragon-turtle.png', displaySize: { width: 90, height: 108 }, padding: { top: 44, right: 2, bottom: 5, left: 2 } },
    'hill-giant': { name: 'Холмовой великан', team: 'enemy', src: 'assets/mobs/hill-giant.png', displaySize: { width: 90, height: 108 }, padding: { top: 4.777778, right: 10.8, bottom: 4.777778, left: 9.6 } },
    'giant-toad': { name: 'Гигантская жаба', team: 'enemy', src: 'assets/mobs/giant-toad.png', displaySize: { width: 90, height: 108 }, padding: { top: 44.194444, right: 2.4, bottom: 4.777778, left: 2.4 } },
    shadow: { name: 'Тень', team: 'enemy', src: 'assets/mobs/shadow-waist-070.png', displaySize: { width: 100, height: 86 }, padding: { top: 60, right: 0, bottom: 4, left: 44 } },
    specter: { name: 'Спектр', team: 'enemy', src: 'assets/mobs/specter-clean.png', displaySize: { width: 100, height: 86 }, padding: { top: 60, right: 0, bottom: 4, left: 44 } },
    rogue: { name: 'Разбойник', team: 'enemy', src: 'assets/mobs/rogue.png', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    bandit: { name: 'Бандит', team: 'enemy', src: 'assets/mobs/bandit.png', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    skeleton: { name: 'Скелет', team: 'enemy', src: 'assets/mobs/skeleton-white.png', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    assassin: { name: 'Ассассин', team: 'enemy', src: 'assets/mobs/assassin.png?v=20261211-assassin-palette', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    'poison-ooze': { name: 'Ядовитая слизь', team: 'enemy', src: 'assets/mobs/poison-ooze.png?v=wave-1', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    'dwarf-mage': { name: 'Гном-маг', team: 'enemy', src: 'assets/mobs/dwarf-mage.png', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    'dwarf-soldier': { name: 'Гном-солдат', team: 'enemy', src: 'assets/mobs/dwarf-soldier.png', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    thorvald: { name: 'Король гномов Торвальд', team: 'enemy', src: 'assets/mobs/thorvald.png?v=thorvald-1', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    zombie: { name: 'Зомби', team: 'enemy', src: 'assets/mobs/zombie-mouth.png', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    vision: { name: 'Видение', team: 'enemy', src: 'assets/mobs/vision.png', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    vampire: { name: 'Вампир', team: 'enemy', src: 'assets/mobs/vampire-purple.png', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    'ghost-monk': { name: 'Дух монаха', team: 'enemy', src: 'assets/mobs/ghost-monk-opaque.png', displaySize: { width: 72, height: 86 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
    'lake-spirit': { name: 'Дух озера', team: 'enemy', src: 'assets/mobs/lake-spirit.png', displaySize: { width: 60, height: 72 }, padding: { top: 4, right: 3, bottom: 4, left: 2 } },
    nymph: { name: 'Нимфа', team: 'enemy', src: 'assets/mobs/nymph.png', displaySize: { width: 72, height: 86 }, padding: { top: 4.777778, right: 3.6, bottom: 4.777778, left: 2.4 } },
    wizard: { name: 'Маг', team: 'ally', src: 'assets/mobs/wizard.png', displaySize: { width: 72, height: 86 }, padding: { top: 4.777778, right: 8.4, bottom: 4.777778, left: 8.4 } },
    monk: { name: 'Монах', team: 'ally', src: 'assets/mobs/monk.png', displaySize: { width: 72, height: 86 }, padding: { top: 7.166667, right: 10.8, bottom: 4.777778, left: 10.8 } },
    warrior: { name: 'Воин', team: 'ally', src: 'assets/mobs/warrior.png', displaySize: { width: 72, height: 86 }, padding: { top: 4, right: 13, bottom: 4, left: 12 } },
    archer: { name: 'Лучник', team: 'ally', src: 'assets/mobs/archer.png', displaySize: { width: 72, height: 86 }, padding: { top: 4, right: 4, bottom: 4, left: 4 } },
    halfling: { name: 'Полурослик', team: 'ally', src: 'assets/mobs/halfling.png', displaySize: { width: 72, height: 86 }, padding: { top: 4, right: 4, bottom: 4, left: 4 } },
    druid: { name: 'Друид', team: 'ally', src: 'assets/mobs/druid.png', displaySize: { width: 72, height: 86 }, padding: { top: 4, right: 4, bottom: 4, left: 4 } }
  });
  const OBJECT_TYPES = Object.freeze(Object.fromEntries(Object.entries(window.MapObjects.TYPES)
    .map(([type, definition]) => [type, { ...definition, src: `assets/objects/${type}.png` }])));
  const landLayers = [
    { terrain: TERRAIN.dirt, image: 'dirt', level: 1 },
    { terrain: TERRAIN.swamp, image: 'swamp', level: 2 },
    { terrain: TERRAIN.sand, image: 'sand', level: 3 }
  ];
  const terrainLevels = [0, 3, 4, 1, 2, 4];
  const waterNeighbors = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const isWater = terrain => terrain === TERRAIN['deep-water'] || terrain === TERRAIN['shallow-water'];
  const MASKS = [0, 1, 4, 5, 7, 16, 17, 20, 21, 23, 28, 29, 31, 64, 65, 68, 69, 71, 80, 81, 84, 85, 87, 92, 93, 95, 112, 113, 116, 117, 119, 124, 125, 127, 193, 197, 199, 209, 213, 215, 221, 223, 241, 245, 247, 253, 255];
  const maskIndex = new Map(MASKS.map((mask, index) => [mask, index]));
  const neighbors = [[0, -1, 1], [1, -1, 2], [1, 0, 4], [1, 1, 8], [0, 1, 16], [-1, 1, 32], [-1, 0, 64], [-1, -1, 128]];
  let mapDocument = window.MapData.createMap();
  let map = mapDocument.tiles;
  let mobs = mapDocument.mobs;
  let objects = mapDocument.objects;
  const canvas = document.getElementById('map');
  canvas.width = COLUMNS * TILE_SIZE;
  canvas.height = ROWS * TILE_SIZE;
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--cell-size', `${TILE_SIZE}px`);
  rootStyle.setProperty('--map-width', `${canvas.width}px`);
  rootStyle.setProperty('--map-height', `${canvas.height}px`);
  rootStyle.setProperty('--reference-cell-size', `${display.referenceTileSize}px`);
  // Keep original terrain pixels offscreen, so lighting never compounds on repaint.
  const unlitCanvas = document.createElement('canvas');
  unlitCanvas.width = canvas.width;
  unlitCanvas.height = canvas.height;
  const context = unlitCanvas.getContext('2d');
  const displayContext = canvas.getContext('2d');
  const surface = document.querySelector('.map-surface');
  const buttons = [...document.querySelectorAll('[data-terrain]')];
  const mobButtons = [...document.querySelectorAll('[data-mob]')];
  const allyButtons = [...document.querySelectorAll('[data-ally]')];
  const objectButtons = [...document.querySelectorAll('[data-object]')];
  const modeButtons = [...document.querySelectorAll('[data-mode].toolbar-button')];
  const overlayPalette = document.getElementById('overlay-palette');
  const overlayButtons = [...overlayPalette.querySelectorAll('[data-overlay]')];
  const paintingOverlay = () => editorMode === 'terrain' && overlayButtons.some(button => button.dataset.overlay === terrainBrush);
  for (const button of overlayButtons) {
    const swatch = button.querySelector('canvas');
    if (swatch) swatch.getContext('2d').drawImage(window.SurfaceLayer.render(new Map([['0,0', button.dataset.overlay]]), 1, 1, 48), 0, 0);
  }
  let webCanvas, surfaceCanvas;
  function refreshOverlayCanvas() {
    surfaceCanvas = window.SurfaceLayer.render(mapDocument.surfaces, COLUMNS, ROWS, TILE_SIZE);
    webCanvas = window.WebLayer.render(mapDocument.webs, COLUMNS, ROWS, TILE_SIZE);
  }
  const terrainPalette = document.getElementById('terrain-palette');
  const terrainBrushPalette = document.getElementById('terrain-brush-palette');
  const brushSizeGroups = [
    { mode: 'terrain', attribute: 'brushSize', buttons: [...document.querySelectorAll('[data-brush-size]')] },
    { mode: 'lighting', attribute: 'lightingBrushSize', buttons: [...document.querySelectorAll('[data-lighting-brush-size]')] }
  ];
  const brushPreview = document.getElementById('terrain-brush-preview');
  const mobPalette = document.getElementById('mob-palette');
  const allyPalette = document.getElementById('ally-palette');
  const objectPalette = document.getElementById('object-palette');
  const smallObjectPalette = document.getElementById('small-object-palette');
  const objectMode = () => editorMode === 'objects' || editorMode === 'small-objects';
  let lastPointerPoint = null;
  const wallPalette = document.getElementById('wall-palette');
  const lightingPalette = document.getElementById('lighting-palette');
  const ambientInput = document.getElementById('ambient-brightness');
  const brushInput = document.getElementById('cell-brightness');
  const ambientValue = document.getElementById('ambient-value');
  const brushValue = document.getElementById('cell-value');
  const lightingPresets = [...document.querySelectorAll('[data-ambient]')];
  const brushPresets = [...document.querySelectorAll('[data-brush-light]')];
  const resetLightingButton = document.getElementById('reset-lighting');
  const wallButtons = [...document.querySelectorAll('[data-wall]')];
  const levelButton = document.getElementById('toggle-level');
  const paletteTitle = document.getElementById('terrain-title');
  const mobLayer = document.getElementById('mob-layer');
  const objectLayer = document.getElementById('object-layer');
  const dropTarget = document.getElementById('mob-drop-target');
  const status = document.getElementById('status');
  const cursor = document.getElementById('keyboard-cursor');
  const saveButton = document.getElementById('save-map');
  const loadButton = document.getElementById('load-map');
  const chooseMapButton = document.getElementById('choose-map');
  const fileInput = document.getElementById('map-file');
  const deleteButton = document.getElementById('delete-selection');
  const images = {};
  let terrainSourceSize;
  let selectedTerrain = TERRAIN.grass;
  let selectedWall = 'monastery';
  let terrainBrush = 'floor';
  const brushSizes = { terrain: 1, lighting: 1 };
  let brushHoverCell = null;
  let lightingBrush = 100;
  let selectedMob = 'wolf';
  let selectedAlly = 'wizard';
  let selectedObject = 'crate';
  let editorMode = 'terrain';
  const paintingMode = () => editorMode === 'terrain' || editorMode === 'lighting';
  let entityDrag = null;
  let selectedEntity = null;
  let ready = false;
  let currentFileHandle = null;
  let currentFileName = `map-${COLUMNS}x${ROWS}.json`;
  let activePointer = null;
  let lastCell = null;
  let keyboardCell = { x: 0, y: 0 };

  function normalizeMask(mask) {
    for (const [diagonal, a, b] of [[2, 1, 4], [8, 4, 16], [32, 16, 64], [128, 64, 1]]) {
      if (!(mask & a && mask & b)) mask &= ~diagonal;
    }
    return mask;
  }

  function terrainMask(x, y, level) {
    let mask = 0;
    for (const [dx, dy, bit] of neighbors) {
      // Continue the edge terrain visually; no cells exist outside the map.
      let terrain = map[Math.max(0, Math.min(ROWS - 1, y + dy))][Math.max(0, Math.min(COLUMNS - 1, x + dx))];
      // Void and stone floors must not introduce a grass underlay at the edge.
      if (mapDocument.mapType === 'underground' &&
          (terrain === TERRAIN.void || terrainLevels[terrain] === undefined)) terrain = map[y][x];
      if (terrainLevels[terrain] >= level) mask |= bit;
    }
    return normalizeMask(mask);
  }

  function drawBase(material, variant, x, y) {
    context.drawImage(images.base, variant * terrainSourceSize, material * terrainSourceSize, terrainSourceSize, terrainSourceSize,
      x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  }

  function drawOverlay(layer, mask, x, y) {
    const index = maskIndex.get(mask);
    context.drawImage(images[layer], (index % 8) * terrainSourceSize, Math.floor(index / 8) * terrainSourceSize, terrainSourceSize, terrainSourceSize,
      x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  }

  function drawUnlitCell(x, y) {
    const terrain = map[y][x];
    const variant = (((x * 73856093) ^ (y * 19349663)) >>> 0) % 3;
    if (terrain === TERRAIN.void) {
      context.fillStyle = '#000';
      context.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      const wall = window.MapData.wallInfo(mapDocument, x, y);
      if (wall) context.drawImage(window.UndergroundRenderer.wallTile(wall.style, wall.mask, images[`wall-${wall.style}`]),
        x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      return;
    }
    if (terrain === TERRAIN['wooden-floor']) {
      context.drawImage(images['wooden-floor'], variant*terrainSourceSize, 0, terrainSourceSize, terrainSourceSize,
        x*TILE_SIZE, y*TILE_SIZE, TILE_SIZE, TILE_SIZE);
      return;
    }
    if (terrain === TERRAIN['monastery-floor'] || terrain === TERRAIN['cave-earth']) {
      drawFloor(x, y, terrain, variant);
      return;
    }
    drawBase(TERRAIN.grass, variant, x, y);
    // Matching land masks let each upper layer cover the lower ones cleanly.
    // Sand remains the last land layer, preserving the beach around all water.
    for (const layer of landLayers) {
      if (terrainLevels[terrain] < layer.level) continue;
      const mask = terrainMask(x, y, layer.level);
      if (mask === 255) drawBase(layer.terrain, variant, x, y);
      else drawOverlay(layer.image, mask, x, y);
    }
    if (isWater(terrain)) {
      const mask = terrainMask(x, y, 4);
      if (mask === 255) drawBase(terrain, variant, x, y);
      else drawOverlay(terrain === TERRAIN['deep-water'] ? 'water' : 'shallow-water', mask, x, y);
    }
  }

  function drawFloor(x, y, terrain, variant) {
    const name = terrain === TERRAIN['monastery-floor'] ? 'monastery-floor' : 'cave-earth';
    const underground = mapDocument.mapType === 'underground';
    // Underground floor cells stay completely filled, including at the void boundary.
    let mask = 0;
    for (const [dx, dy, bit] of neighbors) {
      const t = map[Math.max(0, Math.min(ROWS - 1, y + dy))][Math.max(0, Math.min(COLUMNS - 1, x + dx))];
      if (underground ? t !== TERRAIN['cave-earth'] : t === terrain) mask |= bit;
    }
    mask = normalizeMask(mask);
    if (underground && terrain === TERRAIN['cave-earth']) mask = 255;
    if (mask === 255) {
      context.drawImage(images[name], variant * terrainSourceSize, 0, terrainSourceSize, terrainSourceSize,
        x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    } else {
      if (underground) context.drawImage(images['cave-earth'], variant * terrainSourceSize, 0, terrainSourceSize, terrainSourceSize,
        x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      else drawBase(TERRAIN.grass, variant, x, y);
      drawOverlay(`${name}-edges`, mask, x, y);
    }
  }

  function drawLitCell(x, y) {
    const left = x * TILE_SIZE, top = y * TILE_SIZE;
    displayContext.save();
    const brightness = window.MapData.lightAt(mapDocument, x, y);
    displayContext.filter = brightness === 1 ? 'none' : `brightness(${brightness})`;
    displayContext.clearRect(left, top, TILE_SIZE, TILE_SIZE);
    displayContext.drawImage(unlitCanvas, left, top, TILE_SIZE, TILE_SIZE, left, top, TILE_SIZE, TILE_SIZE);
    if (surfaceCanvas) displayContext.drawImage(surfaceCanvas, left, top, TILE_SIZE, TILE_SIZE, left, top, TILE_SIZE, TILE_SIZE);
    if (webCanvas) displayContext.drawImage(webCanvas, left, top, TILE_SIZE, TILE_SIZE, left, top, TILE_SIZE, TILE_SIZE);
    displayContext.restore();
  }

  function drawCell(x, y) {
    drawUnlitCell(x, y);
    drawLitCell(x, y);
  }

  function lightEntity(entity, cell = entity) {
    if (!entity.element) return;
    entity.element.style.setProperty('--entity-lighting', window.MapObjects.isLit(entity) ? 1 : window.MapData.lightAt(mapDocument, cell.x, cell.y));
  }

  function cacheTorchLight() {
    Object.defineProperty(mapDocument, '_torchCells', { value: window.MapObjects.illuminated(mapDocument), writable: true, configurable: true });
  }

  function renderLighting() {
    cacheTorchLight();
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLUMNS; x++) drawLitCell(x, y);
    for (const entity of [...mobs, ...objects]) lightEntity(entity);
  }

  function refreshLightingControls() {
    ambientInput.value = mapDocument.lighting.ambient;
    ambientValue.value = `${mapDocument.lighting.ambient}%`;
    brushInput.value = lightingBrush;
    brushValue.value = `${lightingBrush}%`;
  }

  function setAmbient(value) {
    if (!ready || loadButton.disabled) return;
    endStroke();
    mapDocument.lighting.ambient = value;
    refreshLightingControls();
    renderLighting();
  }

  ambientInput.addEventListener('input', () => setAmbient(Number(ambientInput.value)));
  function setLightingBrush(value) {
    if (!ready || loadButton.disabled) return;
    endStroke();
    lightingBrush = value;
    refreshLightingControls();
  }
  brushInput.addEventListener('input', () => setLightingBrush(Number(brushInput.value)));
  for (const button of brushPresets) button.addEventListener('click', () => setLightingBrush(Number(button.dataset.brushLight)));
  for (const button of lightingPresets) button.addEventListener('click', () => setAmbient(Number(button.dataset.ambient)));
  resetLightingButton.addEventListener('click', () => {
    if (!ready || loadButton.disabled) return;
    endStroke();
    mapDocument.lighting = window.MapData.createLighting();
    lightingBrush = 100;
    refreshLightingControls();
    renderLighting();
  });

  function renderMap() {
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLUMNS; x++) drawCell(x, y);
  }

  function mobAt(cell, except = null) {
    return mobs.find(mob => mob !== except && mob.x === cell.x && mob.y === cell.y);
  }

  function objectAt(cell, except = null) {
    return objects.find(object => object !== except && object.x === cell.x && object.y === cell.y);
  }

  function isOccupied(cell, except = null) {
    return Boolean(mobAt(cell, except) || objectAt(cell, except));
  }

  function objectDraft(cell, type, except = null) {
    const draft = { type, x: cell.x, y: cell.y };
    if (window.MapObjects.isWallTorch(draft)) {
      const mounts = window.MapObjects.floorMounts(mapDocument, cell.x, cell.y);
      const point = lastPointerPoint ?? { x: (cell.x + .5) * TILE_SIZE, y: (cell.y + .5) * TILE_SIZE };
      // Shared mount geometry uses artwork units; pointer distances use screen pixels.
      const distance = mount => Math.hypot((mount.wallX + .5) * TILE_SIZE + display.pixels(mount.offsetX) - point.x,
        (mount.wallY + .5) * TILE_SIZE + display.pixels(mount.offsetY) - point.y);
      mounts.sort((a, b) => distance(a) - distance(b));
      const mount = (except && mounts.find(item => item.facing === except.facing)) || mounts[0];
      if (mount) Object.assign(draft, { wallX: mount.wallX, wallY: mount.wallY, facing: mount.facing });
    }
    return draft;
  }

  function canPlace(cell, except = null) {
    const type = except ? (objects.includes(except) ? except.type : null) : (objectMode() ? selectedObject : null);
    if (type) return window.MapObjects.canPlace(mapDocument, objectDraft(cell, type, except), mobs, except);
    return map[cell.y][cell.x] !== TERRAIN.void && !mobAt(cell, except)
      && !objects.some(object => object !== except && OBJECT_TYPES[object.type].blocking && object.x === cell.x && object.y === cell.y);
  }

  function renderObjects() {
    // Placing or dragging a massive object clears only the covered overlay cell.
    let overlayChanged = false;
    for (const o of objects) {
      if (OBJECT_TYPES[o.type].blocking && mapDocument.surfaces.delete(`${o.x},${o.y}`)) overlayChanged = true;
      if (OBJECT_TYPES[o.type].blocking && mapDocument.webs.delete(`${o.x},${o.y}`)) overlayChanged = true;
    }
    if (overlayChanged) refreshOverlayCanvas();
    const elements = objects.map(object => {
      if (!object.element) {
        const image = document.createElement('img');
        image.className = 'map-object';
        image.src = `assets/objects/${window.MapObjects.spriteName(object)}.png`;
        image.alt = OBJECT_TYPES[object.type].name;
        image.draggable = false;
        object.element = image;
      }
      const mount = window.MapObjects.isWallTorch(object) ? window.MapObjects.wallMount(mapDocument, object) : null;
      const geometry = display.object(object, mount);
      object.element.style.width = `${geometry.displaySize.width}px`;
      object.element.style.height = `${geometry.displaySize.height}px`;
      object.element.style.left = `${geometry.left}px`;
      object.element.style.top = `${geometry.top}px`;
      object.element.dataset.mountKind = mount?.kind ?? '';
      object.element.dataset.mountFacing = mount?.facing ?? '';
      object.element.dataset.type = object.type;
      object.element.dataset.facing = object.facing ?? '';
      setEntitySelected(object, object === selectedEntity);
      object.element.classList.toggle('small-object', OBJECT_TYPES[object.type].category === 'small');
      object.element.dataset.x = object.x;
      object.element.dataset.y = object.y;
      lightEntity(object);
      return object.element;
    });
    objectLayer.replaceChildren(...elements);
    renderLighting();
  }

  function placeObject(cell) {
    if (!canPlace(cell)) return null;
    const object = objectDraft(cell, selectedObject);
    objects.push(object);
    renderObjects();
    return object;
  }

  const facingNames = { up: 'Вверх', down: 'Вниз', right: 'Вправо', left: 'Влево' };
  function mobAppearance(mob) {
    return display.creature(mob.type, MOB_TYPES[mob.type].displaySize, window.CreatureDirectionArt[mob.type][mob.facing ?? 'right']);
  }
  function setMobFacing(mob, direction) {
    if (!ready || loadButton.disabled || !mobs.includes(mob) || !Object.hasOwn(facingNames, direction)) return;
    mob.facing = direction;
    renderMobs();
  }

  function renderMobs() {
    const elements = [...mobs].sort((a, b) => a.y - b.y || a.x - b.x).map(mob => {
      const template = MOB_TYPES[mob.type];
      const art = mobAppearance(mob);
      const { width, height } = art.frameSize;
      if (!mob.element) {
        const image = document.createElement('img');
        image.className = 'map-mob';
        image.src = art.src;
        image.alt = template.name;
        image.title = template.name;
        image.draggable = false;
        mob.element = image;
      }
      if (mob.element.getAttribute('src') !== art.src) mob.element.src = art.src;
      mob.element.dataset.facing = mob.facing ?? 'right';
      mob.element.title = `${template.name} · ${facingNames[mob.facing ?? 'right']}`;
      mob.element.style.width = `${width}px`;
      mob.element.style.height = `${height}px`;
      setEntitySelected(mob, mob === selectedEntity);
      // Use the same anchor in every cell; the mob layer clips the map edges.
      mob.element.style.left = `${(mob.x + .5) * TILE_SIZE - art.displaySize.width / 2 + art.offset.x}px`;
      mob.element.style.top = `${(mob.y + 1) * TILE_SIZE - art.displaySize.height + art.offset.y}px`;
      mob.element.style.zIndex = mob.y + 1;
      mob.element.dataset.x = mob.x;
      mob.element.dataset.y = mob.y;
      mob.element.dataset.team = mob.team;
      lightEntity(mob);
      return mob.element;
    });
    mobLayer.replaceChildren(...elements);
  }

  function placeMob(cell) {
    if (!canPlace(cell)) return null;
    const type = editorMode === 'allies' ? selectedAlly : selectedMob;
    const mob = { type, team: MOB_TYPES[type].team, x: cell.x, y: cell.y, facing: 'right' };
    if (window.MapEquipment.HEROES.includes(type)) mob.progression = window.HeroProgression.create();
    mobs.push(mob);
    renderMobs();
    return mob;
  }

  function setEntitySelected(entity, selected) {
    entity.element.classList.toggle('selected', selected);
    if (window.MapObjects.isWallTorch(entity)) {
      const scale = display.object(entity).clipScale;
      entity.element.style.clipPath = `inset(${(selected ? 14 : 15) * scale}px)`;
    }
    const template = MOB_TYPES[entity.type];
    if (template) {
      const { padding, frameSize, src } = mobAppearance(entity);
      const image = images[src] ?? images[entity.type];
      const scaleX = frameSize.width / image.naturalWidth;
      const scaleY = frameSize.height / image.naturalHeight;
      const inset = selected ? 2 : 0;
      // Leave room for the contour without making transparent margins clickable.
      entity.element.style.clipPath = `inset(${padding.top * scaleY - inset}px ${padding.right * scaleX - inset}px ${padding.bottom * scaleY - inset}px ${padding.left * scaleX - inset}px)`;
    }
  }

  function selectEntity(entity) {
    closeMobMenu();
    if (selectedEntity) setEntitySelected(selectedEntity, false);
    selectedEntity = entity;
    if (selectedEntity) {
      setEntitySelected(selectedEntity, true);
      keyboardCell = { x: selectedEntity.x, y: selectedEntity.y };
      updateKeyboardCursor();
    }
    deleteButton.disabled = !selectedEntity || !ready || loadButton.disabled;
  }

  function deleteSelection() {
    if (deleteButton.disabled || !selectedEntity) return false;
    endStroke();
    const entries = mobs.includes(selectedEntity) ? mobs : objects;
    const index = entries.indexOf(selectedEntity);
    selectEntity(null);
    if (index < 0) return false;
    entries.splice(index, 1);
    if (entries === mobs) renderMobs();
    else renderObjects();
    return true;
  }

  function endStroke() {
    const pointer = activePointer;
    activePointer = null;
    lastCell = null;
    if (entityDrag) {
      const { entity, render } = entityDrag;
      keyboardCell = { x: entity.x, y: entity.y };
      updateKeyboardCursor();
      entity.element.classList.remove('dragging');
      entity.element.style.transform = '';
      entity.element.style.zIndex = '';
      entityDrag = null;
      render();
    }
    dropTarget.hidden = true;
    showBrushPreview(null);
    surface.classList.remove('dragging');
    objectLayer.classList.remove('dragging');
    if (pointer !== null && surface.hasPointerCapture(pointer)) surface.releasePointerCapture(pointer);
  }

  function pointFromPointer(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * COLUMNS * TILE_SIZE / rect.width,
      y: (event.clientY - rect.top) * ROWS * TILE_SIZE / rect.height
    };
  }

  function cellFromPoint(point) {
    const x = Math.floor(point.x / TILE_SIZE), y = Math.floor(point.y / TILE_SIZE);
    return x >= 0 && x < COLUMNS && y >= 0 && y < ROWS ? { x, y } : null;
  }

  function cellFromPointer(event) {
    lastPointerPoint = pointFromPointer(event);
    return cellFromPoint(lastPointerPoint);
  }

  function showPlacementTarget(cell, except = null) {
    dropTarget.hidden = !cell;
    if (!cell) return;
    dropTarget.style.left = `${cell.x * TILE_SIZE}px`;
    dropTarget.style.top = `${cell.y * TILE_SIZE}px`;
    dropTarget.dataset.valid = String(canPlace(cell, except));
  }

  function updatePlacementHover(event) {
    if (!ready || loadButton.disabled || !event.isPrimary || event.pointerType === 'touch') return;
    const cell = cellFromPointer(event);
    const hovered = mobs.find(mob => mob.element === event.target) ?? objects.find(object => object.element === event.target) ??
      (cell ? mobAt(cell) ?? objectAt(cell) : null);
    showBrushPreview(paintingMode() && (!hovered || paintingOverlay()) ? cell : null);
    if (paintingMode()) return;
    showPlacementTarget(hovered && hovered === selectedEntity ? null : hovered ? { x: hovered.x, y: hovered.y } : cell);
  }

  function brushBounds(cell) {
    return window.TerrainBrush.bounds(cell.x, cell.y, brushSizes[editorMode] ?? 1, COLUMNS, ROWS);
  }

  function showBrushPreview(cell) {
    brushHoverCell = cell;
    brushPreview.hidden = !cell || !paintingMode() || !ready || loadButton.disabled;
    if (brushPreview.hidden) return;
    const bounds = brushBounds(cell);
    brushPreview.style.left = `${bounds.x * TILE_SIZE}px`;
    brushPreview.style.top = `${bounds.y * TILE_SIZE}px`;
    brushPreview.style.width = `${bounds.width * TILE_SIZE}px`;
    brushPreview.style.height = `${bounds.height * TILE_SIZE}px`;
  }

  function updateEntityDrag(event) {
    const point = pointFromPointer(event);
    const dx = point.x - entityDrag.start.x, dy = point.y - entityDrag.start.y;
    entityDrag.entity.element.style.transform = `translate(${dx}px, ${dy}px)`;
    const target = cellFromPoint({
      x: (entityDrag.entity.x + .5) * TILE_SIZE + dx,
      y: (entityDrag.entity.y + .5) * TILE_SIZE + dy
    });
    const inside = cellFromPoint(point) !== null && target !== null;
    if (inside) lightEntity(entityDrag.entity, target);
    showPlacementTarget(inside ? target : null, entityDrag.entity);
    return inside ? target : null;
  }

  function setTerrain(x, y, terrain, changes) {
    if (map[y][x] === terrain) return;
    if (terrain === TERRAIN.void && isOccupied({ x, y })) {
      status.textContent = 'Сначала уберите существо или объект с этой клетки.';
      return;
    }
    const previous = map[y][x];
    map[y][x] = terrain;
    const invalidObject = objects.some(object => !window.MapObjects.canPlace(mapDocument, object, mobs, object));
    map[y][x] = previous;
    if (invalidObject) { status.textContent = 'Сначала перенесите объект, которому мешает изменение поверхности.'; return; }
    const level = mapDocument;
    if (level.wallStyles && terrain !== TERRAIN.void) {
      level.wallStyles[y][x] = selectedWall;
      for (const [dx, dy] of neighbors) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < COLUMNS && ny >= 0 && ny < ROWS &&
            map[ny][nx] === TERRAIN.void && !window.MapData.wallInfo(level, nx, ny)) level.wallStyles[ny][nx] = selectedWall;
      }
    }
    map[y][x] = terrain;
    if ((isWater(terrain) || terrain === TERRAIN.void) && mapDocument.surfaces.delete(`${x},${y}`)) changes.overlayChanged = true;
    if ((isWater(terrain) || terrain === TERRAIN.void) && mapDocument.webs.delete(`${x},${y}`)) changes.overlayChanged = true;
    if ((previous === TERRAIN.void) !== (terrain === TERRAIN.void)) changes.topologyChanged = true;
    for (let yy = Math.max(0, y - 1); yy <= Math.min(ROWS - 1, y + 1); yy++) {
      for (let xx = Math.max(0, x - 1); xx <= Math.min(COLUMNS - 1, x + 1); xx++) changes.dirty.add(yy * COLUMNS + xx);
    }
  }

  function paintCell(x, y, changes) {
    const { dirty } = changes;
    if (editorMode === 'lighting') {
      if (mapDocument._torchCells?.has(`${x},${y}`)) return;
      if (mapDocument.lighting.cells[y][x] !== lightingBrush) {
        mapDocument.lighting.cells[y][x] = lightingBrush;
        dirty.add(y * COLUMNS + x);
      }
      return;
    }
    if (paintingOverlay()) {
      const key = `${x},${y}`;
      const webs = mapDocument.webs;
      if (terrainBrush === 'erase-surface') {
        if (!mapDocument.surfaces.delete(key)) return;
      } else if (terrainBrush === 'erase') {
        if (!webs.delete(key)) return;
      } else {
        if (isWater(map[y][x]) || map[y][x] === TERRAIN.void ||
            objects.some(o => o.x === x && o.y === y && OBJECT_TYPES[o.type].blocking)) return;
        if (terrainBrush === 'web') {
          if (webs.has(key)) return;
          webs.add(key);
        } else {
          if (mapDocument.surfaces.get(key) === terrainBrush) return;
          mapDocument.surfaces.set(key, terrainBrush);
        }
      }
      changes.overlayChanged = true;
      return;
    }
    if (terrainBrush === 'wall' && mapDocument.mapType === 'underground') {
      const level = mapDocument;
      if (window.MapData.wallInfo(level, x, y) && level.wallStyles[y][x] !== selectedWall) {
        level.wallStyles[y][x] = selectedWall;
        dirty.add(y * COLUMNS + x);
      }
      return;
    }
    if (map[y][x] === selectedTerrain) return;
    if (!isWater(selectedTerrain)) {
      setTerrain(x, y, selectedTerrain, changes);
      return;
    }
    // Convert the whole water component, including any bodies joined by this cell.
    // Only shared sides connect water; touching corners do not.
    const queue = [[x, y]];
    const visited = new Set([y * COLUMNS + x]);
    for (let i = 0; i < queue.length; i++) {
      const [xx, yy] = queue[i];
      setTerrain(xx, yy, selectedTerrain, changes);
      for (const [dx, dy] of waterNeighbors) {
        const nx = xx + dx, ny = yy + dy;
        if (nx < 0 || nx >= COLUMNS || ny < 0 || ny >= ROWS || !isWater(map[ny][nx])) continue;
        const index = ny * COLUMNS + nx;
        if (visited.has(index)) continue;
        visited.add(index);
        queue.push([nx, ny]);
      }
    }
  }

  function newPaint() {
    return { dirty: new Set(), topologyChanged: false };
  }

  function renderPaint({ dirty, topologyChanged, overlayChanged }) {
    if (overlayChanged) refreshOverlayCanvas();
    for (const index of dirty) {
      const x = index % COLUMNS, y = Math.floor(index / COLUMNS);
      if (editorMode === 'lighting') drawLitCell(x, y);
      else if (topologyChanged) drawUnlitCell(x, y);
      else drawCell(x, y);
    }
    // Only floor/void transitions can change torch mounts or light visibility.
    // Material and wall-style edits do not need an object rebuild or a full lighting pass.
    if (topologyChanged) renderObjects();
    else if (overlayChanged) renderLighting();
    if (editorMode === 'lighting') for (const entity of [...mobs, ...objects]) {
      if (dirty.has(entity.y * COLUMNS + entity.x)) lightEntity(entity);
    }
  }

  function paintLine(from, to, changes = null) {
    const batch = changes ?? newPaint();
    let x = from.x, y = from.y;
    const dx = Math.abs(to.x - x), dy = -Math.abs(to.y - y);
    const sx = x < to.x ? 1 : -1, sy = y < to.y ? 1 : -1;
    let error = dx + dy;
    // Connect pointer samples so fast strokes cannot leave unpainted gaps.
    while (true) {
      const bounds = brushBounds({ x, y });
      for (let yy = bounds.y; yy < bounds.y + bounds.height; yy++) {
        for (let xx = bounds.x; xx < bounds.x + bounds.width; xx++) paintCell(xx, yy, batch);
      }
      if (x === to.x && y === to.y) break;
      const doubled = 2 * error;
      if (doubled >= dy) { error += dy; x += sx; }
      if (doubled <= dx) { error += dx; y += sy; }
    }
    if (!changes) renderPaint(batch);
  }

  function paintPointer(event, changes = null) {
    const cell = cellFromPointer(event);
    showBrushPreview(cell);
    if (!cell) { lastCell = null; return; }
    if (!lastCell || lastCell.x !== cell.x || lastCell.y !== cell.y) paintLine(lastCell ?? cell, cell, changes);
    lastCell = cell;
    keyboardCell = cell;
    updateKeyboardCursor();
  }

  function updateKeyboardCursor() {
    const bounds = brushBounds(keyboardCell);
    cursor.style.setProperty('--cursor-x', bounds.x);
    cursor.style.setProperty('--cursor-y', bounds.y);
    cursor.style.width = `${bounds.width * TILE_SIZE}px`;
    cursor.style.height = `${bounds.height * TILE_SIZE}px`;
  }

  function refreshPalette() {
    const underground = mapDocument.mapType === 'underground';
    surface.dataset.mode = editorMode;
    surface.dataset.level = mapDocument.mapType;
    terrainPalette.hidden = overlayPalette.hidden = editorMode !== 'terrain';
    for (const button of overlayButtons) button.setAttribute('aria-pressed', String(terrainBrush === button.dataset.overlay));
    terrainBrushPalette.hidden = editorMode !== 'terrain';
    for (const group of brushSizeGroups) for (const button of group.buttons) {
      button.setAttribute('aria-pressed', String(Number(button.dataset[group.attribute]) === brushSizes[group.mode]));
    }
    updateKeyboardCursor();
    showBrushPreview(brushHoverCell);
    wallPalette.hidden = !underground || editorMode !== 'terrain';
    mobPalette.hidden = editorMode !== 'mobs';
    allyPalette.hidden = editorMode !== 'allies';
    objectPalette.hidden = editorMode !== 'objects';
    smallObjectPalette.hidden = editorMode !== 'small-objects';
    lightingPalette.hidden = editorMode !== 'lighting';
    for (const button of buttons) {
      button.hidden = button.dataset.terrain === 'void' && !underground;
      button.setAttribute('aria-pressed', String(terrainBrush === 'floor' && TERRAIN[button.dataset.terrain] === selectedTerrain));
    }
    for (const button of objectButtons) button.setAttribute('aria-pressed', String(button.dataset.object === selectedObject));
    for (const button of wallButtons) button.setAttribute('aria-pressed', String(terrainBrush === 'wall' && button.dataset.wall === selectedWall));
    const title = { terrain: 'Террейн', mobs: 'Враги', allies: 'Союзники', objects: 'Массивные объекты', 'small-objects': 'Небольшие объекты', lighting: 'Освещение' }[editorMode];
    paletteTitle.textContent = underground ? `${title} — под землёй` : title;
    levelButton.setAttribute('aria-pressed', String(underground));
    levelButton.setAttribute('aria-label', underground ? 'Под землёй' : 'На земле');
    levelButton.title = underground ? 'Создать карту на земле — очистить текущую' : 'Создать карту под землёй — очистить текущую';
    canvas.setAttribute('aria-label', `Карта 12 на 12 клеток — ${underground ? 'под землёй' : 'на земле'}`);
  }

  function activateMap(nextMap) {
    window.EquipmentEditor.close();
    window.HeroStatsEditor.close();
    window.HeroSkillsEditor.close();
    window.ManeuverEditor.close();
    window.SpellBookEditor.close();
    endStroke();
    selectEntity(null);
    currentFileHandle = null;
    currentFileName = `map-${COLUMNS}x${ROWS}.json`;
    mapDocument = nextMap;
    refreshOverlayCanvas();
    map = nextMap.tiles;
    mobs = nextMap.mobs;
    objects = nextMap.objects;
    cacheTorchLight();
    selectedTerrain = nextMap.mapType === 'underground' ? TERRAIN['monastery-floor'] : TERRAIN.grass;
    terrainBrush = 'floor';
    lightingBrush = 100;
    refreshLightingControls();
    refreshPalette();
    renderMap();
    renderObjects();
    renderMobs();
  }

  levelButton.addEventListener('click', () => {
    if (!ready || loadButton.disabled) return;
    activateMap(window.MapData.createMap(mapDocument.mapType === 'surface' ? 'underground' : 'surface'));
    status.textContent = '';
  });

  function setFileBusy(busy) {
    saveButton.disabled = loadButton.disabled = chooseMapButton.disabled = busy;
    deleteButton.disabled = busy || !selectedEntity;
  }

  function downloadMap(text, name) {
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    currentFileName = name;
    status.textContent = '';
  }

  saveButton.addEventListener('click', async () => {
    if (!ready || saveButton.disabled || loadButton.disabled) return;
    endStroke();
    setFileBusy(true);
    let stream;
    try {
      const text = JSON.stringify(window.MapData.serialize(mapDocument, OBJECT_TYPES), null, 2) + '\n';
      await mapFiles.ready;
      let handle;
      if (typeof window.showSaveFilePicker === 'function') {
        try {
          handle = await window.showSaveFilePicker(mapFiles.saveOptions(currentFileName, currentFileHandle));
        } catch (error) {
          if (!['SecurityError', 'NotSupportedError'].includes(error.name)) throw error;
        }
      }
      if (!handle) {
        const name = await mapFiles.downloadName(currentFileName);
        if (name) downloadMap(text, name);
        return;
      }
      stream = await handle.createWritable();
      await stream.write(text);
      await stream.close();
      stream = null;
      currentFileHandle = handle;
      currentFileName = handle.name;
      await mapFiles.rememberSavedFile(handle);
      status.textContent = '';
    } catch (error) {
      if (stream) { try { await stream.abort(); } catch {} }
      if (error.name !== 'AbortError') status.textContent = `Не удалось сохранить карту: ${error.message}`;
    } finally {
      setFileBusy(false);
    }
  });

  loadButton.addEventListener('click', async () => {
    if (!ready || loadButton.disabled) return;
    endStroke();
    await mapFiles.ready;
    if (loadButton.disabled) return;
    if (!mapFiles.hasSelection()) { mapFiles.open(); return; }
    setFileBusy(true);
    try {
      const selected = await mapFiles.readSelected();
      setFileBusy(false);
      if (selected) await loadMapFile(selected.file, selected.handle);
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = error.name === 'NotFoundError'
        ? 'Выбранная карта не найдена. Откройте выбор карты и укажите другой файл.'
        : `Не удалось открыть карту: ${error.message}`;
    } finally {
      setFileBusy(false);
    }
  });
  chooseMapButton.addEventListener('click', () => mapFiles.open());

  async function loadMapFile(file, handle = null) {
    if (!ready || !file || loadButton.disabled) return;
    endStroke();
    setFileBusy(true);
    for (const control of [ambientInput, brushInput, resetLightingButton, ...lightingPresets, ...brushPresets]) control.disabled = true;
    try {
      const data = JSON.parse(await file.text());
      const loaded = window.MapData.readDocument(data, MOB_TYPES, OBJECT_TYPES);
      // Validate the entire file before replacing the current map.
      endStroke();
      selectEntity(null);
      activateMap(loaded);
      currentFileHandle = handle;
      currentFileName = file.name;
      status.textContent = '';
    } catch (error) {
      status.textContent = error instanceof SyntaxError
        ? 'Не удалось загрузить карту: файл не содержит корректный JSON.'
        : `Не удалось загрузить карту: ${error.message}`;
    } finally {
      fileInput.value = '';
      setFileBusy(false);
      for (const control of [ambientInput, brushInput, resetLightingButton, ...lightingPresets, ...brushPresets]) control.disabled = false;
    }
  }
  fileInput.addEventListener('change', () => loadMapFile(fileInput.files[0]));

  const grid = document.getElementById('map-grid');
  const gridButton = document.getElementById('toggle-grid');
  gridButton.addEventListener('click', () => {
    grid.hidden = !grid.hidden;
    gridButton.setAttribute('aria-pressed', String(!grid.hidden));
  });

  for (const button of modeButtons) {
    button.addEventListener('click', () => {
      endStroke();
      editorMode = button.dataset.mode;
      if (editorMode === 'objects') selectedObject = 'crate';
      if (editorMode === 'small-objects' && OBJECT_TYPES[selectedObject].category !== 'small') selectedObject = 'torch';
      if (editorMode === 'terrain' || editorMode === 'lighting') selectEntity(null);
      refreshPalette();
      for (const item of modeButtons) item.setAttribute('aria-pressed', String(item === button));
    });
  }

  for (const button of mobButtons) {
    button.addEventListener('click', () => {
      endStroke();
      selectedMob = button.dataset.mob;
      for (const item of mobButtons) item.setAttribute('aria-pressed', String(item === button));
    });
  }

  for (const button of allyButtons) {
    button.addEventListener('click', () => {
      endStroke();
      selectedAlly = button.dataset.ally;
      for (const item of allyButtons) item.setAttribute('aria-pressed', String(item === button));
    });
  }

  for (const button of objectButtons) {
    button.addEventListener('click', () => {
      endStroke();
      selectedObject = button.dataset.object;
      for (const item of objectButtons) item.setAttribute('aria-pressed', String(item === button));
    });
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      endStroke();
      selectedTerrain = TERRAIN[button.dataset.terrain];
      terrainBrush = 'floor';
      refreshPalette();
    });
  }

  for (const button of overlayButtons) {
    button.addEventListener('click', () => {
      endStroke();
      terrainBrush = button.dataset.overlay;
      refreshPalette();
    });
  }

  for (const button of wallButtons) {
    button.addEventListener('click', () => {
      endStroke();
      selectedWall = button.dataset.wall;
      terrainBrush = 'wall';
      refreshPalette();
    });
  }

  for (const group of brushSizeGroups) for (const button of group.buttons) {
    button.addEventListener('click', () => {
      if (!ready || loadButton.disabled) return;
      endStroke();
      brushSizes[group.mode] = Number(button.dataset[group.attribute]);
      refreshPalette();
    });
  }

  surface.addEventListener('pointerdown', event => {
    if (!ready || loadButton.disabled || !event.isPrimary || event.button !== 0 || activePointer !== null) return;
    const cell = cellFromPointer(event);
    if (!cell) return;
    activePointer = event.pointerId;
    lastCell = null;
    surface.setPointerCapture(event.pointerId);
    const placingTorchOnMob = editorMode === 'small-objects' && window.MapObjects.isTorch({ type: selectedObject }) && !objectAt(cell)
      && !objects.some(item => item.element === event.target);
    const placingMobOnTorch = (editorMode === 'mobs' || editorMode === 'allies') && !mobAt(cell)
      && objectAt(cell) && !OBJECT_TYPES[objectAt(cell).type].blocking;
    const clicked = placingTorchOnMob || placingMobOnTorch ? null
      : mobs.find(item => item.element === event.target) ?? objects.find(item => item.element === event.target) ?? mobAt(cell) ?? objectAt(cell);
    if (paintingMode() && (!clicked || paintingOverlay())) {
      paintPointer(event);
    } else {
      const entity = clicked ?? (objectMode() ? placeObject(cell) : placeMob(cell));
      selectEntity(entity);
      if (!entity) {
        endStroke();
        showPlacementTarget(entity ? null : cell);
        event.preventDefault();
        return;
      }
      const editingObjects = objects.includes(entity);
      entityDrag = { entity, start: pointFromPointer(event), render: editingObjects ? renderObjects : renderMobs };
      entity.element.classList.add('dragging');
      entity.element.style.zIndex = ROWS + 1;
      objectLayer.classList.toggle('dragging', editingObjects);
      surface.classList.add('dragging');
      updateEntityDrag(event);
    }
    event.preventDefault();
  });
  surface.addEventListener('pointermove', event => {
    if (activePointer === null) { updatePlacementHover(event); return; }
    if (event.pointerId !== activePointer) return;
    if (!(event.buttons & 1)) { endStroke(); return; }
    if (entityDrag) { updateEntityDrag(event); return; }
    if (!paintingMode()) { updatePlacementHover(event); return; }
    const samples = event.getCoalescedEvents?.() ?? [];
    const changes = newPaint();
    for (const sample of samples.length ? samples : [event]) paintPointer(sample, changes);
    renderPaint(changes);
  });
  surface.addEventListener('pointerenter', event => {
    if (activePointer === null) updatePlacementHover(event);
  });
  surface.addEventListener('pointerleave', () => {
    if (!entityDrag) dropTarget.hidden = true;
    showBrushPreview(null);
  });
  surface.addEventListener('lostpointercapture', event => {
    if (event.pointerId === activePointer) endStroke();
  });
  surface.addEventListener('pointercancel', endStroke);
  window.addEventListener('pointerup', event => {
    if (event.pointerId !== activePointer) return;
    if (entityDrag) {
      const target = updateEntityDrag(event);
      if (target && canPlace(target, entityDrag.entity)) {
        if (objects.includes(entityDrag.entity)) Object.assign(entityDrag.entity, objectDraft(target, entityDrag.entity.type, entityDrag.entity));
        else { entityDrag.entity.x = target.x; entityDrag.entity.y = target.y; }
      }
    }
    endStroke();
    updatePlacementHover(event);
  });
  window.addEventListener('blur', endStroke);
  document.addEventListener('visibilitychange', () => { if (document.hidden) endStroke(); });
  const mobMenu = document.createElement('div');
  mobMenu.className = 'mob-context-menu';
  mobMenu.hidden = true;
  mobMenu.setAttribute('role', 'menu');
  const teamOption = document.createElement('button');
  teamOption.type = 'button';
  teamOption.setAttribute('role', 'menuitem');
  const equipmentOption = document.createElement('button');
  equipmentOption.type = 'button';
  equipmentOption.textContent = 'Экипировка';
  equipmentOption.setAttribute('role', 'menuitem');
  const statsOption = document.createElement('button');
  statsOption.type = 'button';
  statsOption.textContent = 'Характеристики';
  statsOption.setAttribute('role', 'menuitem');
  const skillsOption = document.createElement('button');
  skillsOption.type = 'button';
  skillsOption.textContent = 'Навыки';
  skillsOption.setAttribute('role', 'menuitem');
  const maneuverOption = skillsOption.cloneNode(false);
  maneuverOption.textContent = 'Маневры';
  maneuverOption.addEventListener('click', () => {
    if (contextMob && mobs.includes(contextMob)) window.ManeuverEditor.open(contextMob, MOB_TYPES[contextMob.type].name);
    closeMobMenu();
  });
  const bookOption = skillsOption.cloneNode(false);
  bookOption.textContent = 'Книга заклинаний';
  bookOption.addEventListener('click', () => {
    if (contextMob && mobs.includes(contextMob)) window.SpellBookEditor.open(contextMob, MOB_TYPES[contextMob.type].name);
    closeMobMenu();
  });
  const facingOption = document.createElement('button');
  facingOption.type = 'button'; facingOption.textContent = 'Задать направление ▸';
  facingOption.setAttribute('role', 'menuitem'); facingOption.setAttribute('aria-haspopup', 'menu');
  facingOption.setAttribute('aria-expanded', 'false');
  const facingMenu = document.createElement('div');
  facingMenu.className = 'mob-context-menu mob-direction-menu'; facingMenu.hidden = true;
  facingMenu.setAttribute('role', 'menu'); facingMenu.setAttribute('aria-label', 'Задать направление');
  const facingButtons = Object.entries(facingNames).map(([direction, name]) => {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = name;
    button.dataset.facing = direction; button.setAttribute('role', 'menuitemradio');
    button.addEventListener('click', () => { setMobFacing(contextMob, direction); closeMobMenu(); canvas.focus({ preventScroll: true }); });
    facingMenu.appendChild(button); return button;
  });
  document.body.appendChild(facingMenu);
  function closeFacingMenu() { facingMenu.hidden = true; facingOption.setAttribute('aria-expanded', 'false'); }
  function openFacingMenu(focus = false) {
    if (!contextMob || !mobs.includes(contextMob)) return;
    for (const button of facingButtons) button.setAttribute('aria-checked', String(button.dataset.facing === (contextMob.facing ?? 'right')));
    facingMenu.hidden = false; facingOption.setAttribute('aria-expanded', 'true');
    const parent = mobMenu.getBoundingClientRect(), option = facingOption.getBoundingClientRect();
    const left = parent.right + facingMenu.offsetWidth + 2 <= innerWidth ? parent.right + 2 : parent.left - facingMenu.offsetWidth - 2;
    facingMenu.style.left = `${Math.max(0, left)}px`;
    facingMenu.style.top = `${Math.max(0, Math.min(option.top, innerHeight - facingMenu.offsetHeight))}px`;
    if (focus) facingButtons.find(button => button.getAttribute('aria-checked') === 'true').focus();
  }
  facingOption.addEventListener('click', () => openFacingMenu(true));
  facingOption.addEventListener('mouseenter', () => openFacingMenu());
  facingOption.addEventListener('keydown', event => { if (event.key === 'ArrowRight') { event.preventDefault(); event.stopPropagation(); openFacingMenu(true); } });
  facingMenu.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); event.stopPropagation(); closeFacingMenu(); facingOption.focus(); }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault(); event.stopPropagation();
      const index = facingButtons.indexOf(document.activeElement), delta = event.key === 'ArrowUp' ? -1 : 1;
      facingButtons[(index + delta + facingButtons.length) % facingButtons.length].focus();
    }
  });
  for (const option of [teamOption, equipmentOption, statsOption, skillsOption, maneuverOption, bookOption]) option.addEventListener('mouseenter', closeFacingMenu);
  mobMenu.append(teamOption, equipmentOption, statsOption, skillsOption, maneuverOption, bookOption, facingOption);
  document.body.appendChild(mobMenu);
  let contextMob = null;
  function closeMobMenu() { mobMenu.hidden = true; closeFacingMenu(); contextMob = null; }
  equipmentOption.addEventListener('click', () => {
    if (contextMob && mobs.includes(contextMob)) window.EquipmentEditor.open(contextMob, MOB_TYPES[contextMob.type].name);
    closeMobMenu();
  });
  statsOption.addEventListener('click', () => {
    if (contextMob && mobs.includes(contextMob)) window.HeroStatsEditor.open(contextMob, MOB_TYPES[contextMob.type].name);
    closeMobMenu();
  });
  skillsOption.addEventListener('click', () => {
    if (contextMob && mobs.includes(contextMob)) window.HeroSkillsEditor.open(contextMob, MOB_TYPES[contextMob.type].name);
    closeMobMenu();
  });
  teamOption.addEventListener('click', () => {
    if (contextMob && mobs.includes(contextMob) && !['wizard', 'monk', 'warrior', 'archer', 'halfling', 'druid'].includes(contextMob.type)) {
      contextMob.team = contextMob.team === 'ally' ? 'enemy' : 'ally';
      renderMobs();
    }
    closeMobMenu();
  });
  surface.addEventListener('contextmenu', event => {
    event.preventDefault();
    closeMobMenu();
    if (!ready || loadButton.disabled) return;
    const cell = cellFromPointer(event);
    const mob = mobs.find(item => item.element === event.target) ?? (cell && mobAt(cell));
    if (!mob) return;
    const hero = window.MapEquipment.HEROES.includes(mob.type) && mob.team === 'ally';
    endStroke();
    selectEntity(mob);
    contextMob = mob;
    teamOption.textContent = `Поменять сторону: ${mob.team === 'ally' ? 'враги' : 'союзники'}`;
    teamOption.hidden = hero;
    equipmentOption.hidden = !hero;
    statsOption.hidden = !hero;
    skillsOption.hidden = maneuverOption.hidden = bookOption.hidden = !hero;
    mobMenu.hidden = false;
    mobMenu.style.left = `${Math.max(0, Math.min(event.clientX, innerWidth - mobMenu.offsetWidth))}px`;
    mobMenu.style.top = `${Math.max(0, Math.min(event.clientY, innerHeight - mobMenu.offsetHeight))}px`;
    (hero ? equipmentOption : teamOption).focus();
  });
  document.addEventListener('pointerdown', event => { if (!mobMenu.contains(event.target) && !facingMenu.contains(event.target)) closeMobMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMobMenu(); });
  window.addEventListener('blur', closeMobMenu);
  window.addEventListener('resize', closeMobMenu);
  window.addEventListener('scroll', closeMobMenu, true);
  deleteButton.addEventListener('click', deleteSelection);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Delete') return;
    if (window.EquipmentEditor.isOpen() || window.HeroStatsEditor.isOpen() || window.HeroSkillsEditor.isOpen() || window.ManeuverEditor.isOpen() || window.SpellBookEditor.isOpen()) return;
    if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return;
    if (deleteSelection()) event.preventDefault();
  });
  document.addEventListener('keydown', event => {
    const direction = { ArrowUp: 'up', ArrowDown: 'down', ArrowRight: 'right', ArrowLeft: 'left' }[event.key];
    if (!direction || !ready || loadButton.disabled || !selectedEntity || !mobs.includes(selectedEntity) || !mobMenu.hidden) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (window.EquipmentEditor.isOpen() || window.HeroStatsEditor.isOpen() || window.HeroSkillsEditor.isOpen() || window.ManeuverEditor.isOpen() || window.SpellBookEditor.isOpen()) return;
    event.preventDefault(); setMobFacing(selectedEntity, direction);
  });
  canvas.addEventListener('keydown', event => {
    if (!ready || loadButton.disabled) return;
    showBrushPreview(null);
    const movement = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (movement && selectedEntity && mobs.includes(selectedEntity)) return;
    if (movement) {
      keyboardCell.x = Math.max(0, Math.min(COLUMNS - 1, keyboardCell.x + movement[0]));
      keyboardCell.y = Math.max(0, Math.min(ROWS - 1, keyboardCell.y + movement[1]));
      updateKeyboardCursor();
    } else if (event.key === ' ' || event.key === 'Enter') {
      if (paintingMode()) paintLine(keyboardCell, keyboardCell);
      else if (editorMode === 'mobs' || editorMode === 'allies') placeMob(keyboardCell);
      else placeObject(keyboardCell);
    }
    else return;
    event.preventDefault();
  });

  async function loadTiles() {
    const assets = [
      ...['base', 'sand', 'water', 'dirt', 'swamp', 'shallow-water'].map(name => [name, `assets/terrain/${name}.png`]),
      ...['monastery-floor', 'cave-earth', 'wooden-floor', 'monastery-floor-edges', 'cave-earth-edges', 'wall-monastery', 'wall-dungeon']
        .map(name => [name, `assets/terrain/${name}.png`]),
      ...Object.entries(MOB_TYPES).map(([name, template]) => [name, template.src]),
      ...[...new Set(Object.values(window.CreatureDirectionArt).flatMap(directions => Object.values(directions).map(pose => pose.src)))].map(src => [src, src]),
      ...Object.entries(OBJECT_TYPES).map(([name, template]) => [name, template.src]),
      ['wall-torch-top', 'assets/objects/wall-torch-top.png'],
      ['unlit-wall-torch-top', 'assets/objects/unlit-wall-torch-top.png']
    ];
    await Promise.all(assets.map(([name, src]) => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => { images[name] = image; resolve(); };
      image.onerror = () => reject(new Error(`Cannot load ${name} tiles`));
      image.src = src;
    })));
    context.imageSmoothingEnabled = false;
    displayContext.imageSmoothingEnabled = false;
    // The base atlas has three variants per material. Its source pixels stay
    // fixed while the destination tile follows the editor's screen size.
    terrainSourceSize = images.base.naturalWidth / 3;
    activateMap(mapDocument);
    ready = true;
    surface.setAttribute('aria-busy', 'false');
    for (const button of [...buttons, ...overlayButtons]) button.disabled = false;
    for (const button of [...modeButtons, ...mobButtons, ...allyButtons, ...objectButtons]) button.disabled = false;
    for (const button of wallButtons) button.disabled = false;
    for (const group of brushSizeGroups) for (const button of group.buttons) button.disabled = false;
    levelButton.disabled = false;
    for (const control of [ambientInput, brushInput, resetLightingButton, ...lightingPresets, ...brushPresets]) control.disabled = false;
    setFileBusy(false);
    status.textContent = '';
  }

  const mapFiles = window.EditorMapFiles.create({
    loadButton, isBusy: () => !ready || loadButton.disabled,
    beforeOpen: () => { endStroke(); closeMobMenu(); }
  });

  loadTiles().catch(error => {
    console.error(error);
    status.textContent = 'Не удалось загрузить ресурсы карты. Обновите страницу.';
  });
})();
