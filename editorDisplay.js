/* Editor-only display settings. These do not change map files or Battle. */
((root) => {
  'use strict';

  // Fixed units of the original artwork/anchors, not the screen tile size.
  const REFERENCE_TILE_SIZE = 48;

  // Change these settings, then reload the editor. All scales are multipliers.
  const SETTINGS = {
    tileSize: REFERENCE_TILE_SIZE, // Screen pixels per tile, e.g. 64 or 72.
    creatureScale: 1, // All creatures, in addition to scaling with the tile.
    creatureScales: {
      bat: 1,
      'bat-flock': 1,
      ifrit: 1,
      'gelatinous-cube': 1,
      wolf: 1,
      'black-wolf': 1,
      bear: 1,
      werewolf: 1,
      hound: 1,
      'dragon-turtle': 1,
      'hill-giant': 1,
      'giant-toad': 1,
      shadow: 1,
      rogue: 1,
      bandit: 1,
      skeleton: 1,
      assassin: 1,
      'poison-ooze': 1,
      'dwarf-mage': 1,
      'dwarf-soldier': 1,
      thorvald: 1,
      'ghost-monk': 1,
      'lake-spirit': 1,
      nymph: 1,
      wizard: 1,
      monk: 1,
      warrior: 1,
      archer: 1,
      halfling: 1,
      druid: 1
    },
    objectScale: 1,
    objectScales: {
      crate: 1,
      torch: 1,
      'unlit-torch': 1,
      'wall-torch': 1,
      'unlit-wall-torch': 1
    }
  };

  function positive(value, name) {
    if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be a positive number.`);
    return value;
  }

  function create(overrides = {}) {
    const settings = { ...SETTINGS, ...overrides,
      creatureScales: Object.freeze({ ...SETTINGS.creatureScales, ...overrides.creatureScales }),
      objectScales: Object.freeze({ ...SETTINGS.objectScales, ...overrides.objectScales }) };
    positive(settings.tileSize, 'tileSize');
    if (!Number.isInteger(settings.tileSize)) throw new RangeError('tileSize must be a whole number of pixels.');
    for (const key of ['creatureScale', 'objectScale']) positive(settings[key], key);
    for (const key of ['creatureScales', 'objectScales']) {
      for (const [type, value] of Object.entries(settings[key])) positive(value, `${key}.${type}`);
    }
    Object.freeze(settings);
    const tileScale = settings.tileSize / REFERENCE_TILE_SIZE;
    const pixels = value => value * tileScale;
    const size = (base, scale) => ({
      width: Math.max(1, Math.round(base.width * scale)),
      height: Math.max(1, Math.round(base.height * scale))
    });

    function creature(type, baseSize, pose) {
      const factor = tileScale * settings.creatureScale * (settings.creatureScales[type] ?? 1);
      const displaySize = size(baseSize, factor);
      const sx = displaySize.width / baseSize.width, sy = displaySize.height / baseSize.height;
      // Round the logical body size once. Keep the padded frame and its offsets
      // proportional to it, so facings and double-resolution art share one anchor.
      return { ...pose, displaySize,
        frameSize: { width: pose.displaySize.width * sx, height: pose.displaySize.height * sy },
        offset: { x: pose.offset.x * sx, y: pose.offset.y * sy } };
    }

    function object(model, mount = null) {
      const factor = settings.objectScale * (settings.objectScales[model.type] ?? 1);
      const displaySize = size({ width: settings.tileSize, height: settings.tileSize }, factor);
      const centerX = ((mount ? model.wallX : model.x) + .5) * settings.tileSize + pixels(mount?.offsetX ?? 0);
      const anchorY = ((mount ? model.wallY : model.y) + (mount ? .5 : 1)) * settings.tileSize + pixels(mount?.offsetY ?? 0);
      return { displaySize, left: centerX - displaySize.width / 2,
        top: anchorY - displaySize.height * (mount ? .5 : 1),
        // Wall-torch hit areas are measured in original image pixels.
        clipScale: displaySize.width / REFERENCE_TILE_SIZE };
    }

    return Object.freeze({ settings, referenceTileSize: REFERENCE_TILE_SIZE, tileScale, pixels, creature, object, create });
  }

  const api = create();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.EditorDisplay = api;
})(typeof window === 'undefined' ? globalThis : window);
