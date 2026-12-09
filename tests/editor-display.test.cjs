const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const Display = require('../editorDisplay.js');
const M = require('../mapData.js');
const O = require('../mapObjects.js');

const context = {};
context.window = context;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../creatureDirections.js'), 'utf8'), context);
const baseSizes = {
  bat: [72, 86],
  'bat-flock': [72, 86],
  wolf: [90, 108], 'black-wolf': [90, 108], bear: [90, 108], werewolf: [90, 108], hound: [72, 86],
  'dragon-turtle': [90, 108], 'hill-giant': [90, 108], 'giant-toad': [90, 108],
  shadow: [100, 86], specter: [100, 86], rogue: [72, 86], bandit: [72, 86], skeleton: [72, 86], zombie: [72, 86], vision: [72, 86], vampire: [72, 86], 'ghost-monk': [72, 86],
  'lake-spirit': [60, 72], nymph: [72, 86], wizard: [72, 86], monk: [72, 86], warrior: [72, 86],
  archer: [72, 86], halfling: [72, 86], druid: [72, 86]
};

test('default settings preserve every original frame, viewport and anchor in all directions', () => {
  for (const [type, poses] of Object.entries(context.CreatureDirectionArt)) {
    const [width, height] = baseSizes[type];
    for (const pose of Object.values(poses)) {
      const result = Display.creature(type, { width, height }, pose);
      assert.deepEqual(result.displaySize, { width, height });
      assert.equal(result.frameSize.width, pose.displaySize.width);
      assert.equal(result.frameSize.height, pose.displaySize.height);
      assert.equal(result.offset.x, pose.offset.x);
      assert.equal(result.offset.y, pose.offset.y);
      assert.equal(result.padding, pose.padding);
      assert.equal(result.src, pose.src);
    }
  }
});

test('tile, global and per-creature scales compose, with one rounding of the logical size', () => {
  const scaled = Display.create({ tileSize: 64, creatureScale: .75, creatureScales: { rogue: 1.25 } });
  for (const pose of Object.values(context.CreatureDirectionArt.rogue)) {
    const result = scaled.creature('rogue', { width: 72, height: 86 }, pose);
    assert.deepEqual(result.displaySize, { width: 90, height: 108 });
    assert(Math.abs(result.offset.x / result.displaySize.width - pose.offset.x / 72) < 1e-12);
    assert(Math.abs(result.offset.y / result.displaySize.height - pose.offset.y / 86) < 1e-12);
    assert(Math.abs(result.frameSize.width / result.displaySize.width - pose.displaySize.width / 72) < 1e-12);
    assert(Math.abs(result.frameSize.height / result.displaySize.height - pose.displaySize.height / 86) < 1e-12);
  }
  assert.deepEqual(scaled.creature('wizard', { width: 72, height: 86 }, context.CreatureDirectionArt.wizard.right).displaySize,
    { width: 72, height: 86 }, 'a per-type override does not resize other types');
});

test('double-resolution and padded assets retain the same scale as their logical bodies', () => {
  for (const tileSize of [32, 63, 96]) {
    const scaled = Display.create({ tileSize, creatureScale: 1.1 });
    for (const type of ['wolf', 'hill-giant', 'dragon-turtle', 'giant-toad', 'shadow', 'ghost-monk']) {
      const [width, height] = baseSizes[type];
      for (const pose of Object.values(context.CreatureDirectionArt[type])) {
        const art = scaled.creature(type, { width, height }, pose);
        assert(Number.isInteger(art.displaySize.width) && Number.isInteger(art.displaySize.height));
        assert(Math.abs(art.displaySize.height - height * tileSize / 48 * 1.1) <= .5);
        assert(Math.abs((art.displaySize.width / 2 - art.offset.x) / art.frameSize.width -
          (width / 2 - pose.offset.x) / pose.displaySize.width) < 1e-12);
        assert(Math.abs((art.displaySize.height - art.offset.y) / art.frameSize.height -
          (height - pose.offset.y) / pose.displaySize.height) < 1e-12);
      }
    }
  }
});

test('ground objects grow about their bottom center without changing their tile', () => {
  const model = { type: 'crate', x: 4, y: 5 };
  assert.deepEqual(Display.object(model), { displaySize: { width: 48, height: 48 }, left: 192, top: 240, clipScale: 1 });
  const scaled = Display.create({ tileSize: 64, objectScale: .75, objectScales: { crate: 1.5 } });
  const result = scaled.object(model);
  assert.deepEqual(result.displaySize, { width: 72, height: 72 });
  assert.equal(result.left + result.displaySize.width / 2, 4.5 * 64);
  assert.equal(result.top + result.displaySize.height, 6 * 64);
  assert.equal(model.x, 4);
  assert.deepEqual(scaled.object({ type: 'torch', x: 4, y: 5 }).displaySize, { width: 48, height: 48 });
});

test('wall-torch mounts and hit areas follow tile scale while object scale stays centered on the mount', () => {
  const map = M.createMap('underground');
  for (let y = 4; y <= 8; y++) for (let x = 4; x <= 8; x++) map.tiles[y][x] = M.TERRAIN['cave-earth'];
  const torch = { type: 'wall-torch', x: 4, y: 4, wallX: 3, wallY: 4, facing: 'east' };
  const mount = O.wallMount(map, torch);
  assert.equal(mount.kind, 'concave');
  for (const tileSize of [32, 64, 96]) for (const objectScale of [.5, 1, 1.5]) {
    const scaled = Display.create({ tileSize, objectScale });
    const result = scaled.object(torch, mount);
    assert.equal(result.left + result.displaySize.width / 2, 4 * tileSize);
    assert.equal(result.top + result.displaySize.height / 2, 4 * tileSize);
    assert.equal(result.clipScale * 48, result.displaySize.width);
  }
  assert.equal(Display.object(torch, mount).left, torch.wallX * 48 + mount.offsetX);
  assert.equal(Display.object(torch, mount).top, torch.wallY * 48 + mount.offsetY);
});

test('invalid sizes fail early instead of corrupting coordinates or creating invisible entities', () => {
  for (const tileSize of [0, -1, NaN, Infinity, 48.5]) assert.throws(() => Display.create({ tileSize }), RangeError);
  for (const value of [0, -2, NaN, Infinity]) {
    assert.throws(() => Display.create({ creatureScale: value }), RangeError);
    assert.throws(() => Display.create({ objectScales: { torch: value } }), RangeError);
  }
  assert(Object.isFrozen(Display.settings));
  assert.equal(Display.settings.tileSize, 48, 'experiments do not mutate the defaults');
});
