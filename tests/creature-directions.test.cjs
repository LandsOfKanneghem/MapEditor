const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const context = {};
context.window = context;
vm.runInNewContext(fs.readFileSync(path.join(root, 'creatureDirections.js'), 'utf8'), context);
const art = context.CreatureDirectionArt;

test('both bat creatures use static images in every editor facing', () => {
  for (const type of ['bat', 'bat-flock']) for (const [direction, pose] of Object.entries(art[type])) {
    const png = fs.readFileSync(path.join(root, pose.src));
    assert.equal(png.readUInt32BE(16), 144, `${type} ${direction}`);
    assert.equal(png.readUInt32BE(20), 172);
    for (let offset = 8; offset < png.length;) {
      assert.notEqual(png.toString('ascii', offset + 4, offset + 8), 'acTL', 'no APNG idle in the editor');
      offset += png.readUInt32BE(offset) + 12;
    }
    assert.equal(pose.displaySize.width, 72);
    assert.equal(pose.displaySize.height, 86);
  }
});

for (const type of ['dragon-turtle', 'hill-giant']) {
  test(`${type}: double-resolution frames keep the 90x108 battlefield size in every facing`, () => {
    for (const [direction, pose] of Object.entries(art[type])) {
      const png = fs.readFileSync(path.join(root, pose.src));
      assert.equal(png.readUInt32BE(16), 144, direction);
      assert.equal(png.readUInt32BE(20), 172, direction);
      assert.equal(pose.displaySize.width, 90, direction);
      assert.equal(pose.displaySize.height, 108, direction);
      assert.equal(pose.offset.x, 0, direction);
      assert.equal(pose.offset.y, 0, direction);
    }
  });
}

test('ordinary wolf frames and high-resolution front overrides retain their original screen size', () => {
  for (const type of ['wolf']) for (const pose of Object.values(art[type])) {
    assert.equal(pose.displaySize.width, 90);
    assert.equal(pose.displaySize.height, 108);
    assert.equal(pose.offset.x, 0);
    assert.equal(pose.offset.y, 0);
  }
});

test('padded human atlases preserve their overflow and logical body anchor', () => {
  for (const type of ['rogue', 'bandit', 'ghost-monk', 'skeleton']) for (const pose of Object.values(art[type])) {
    assert.equal(pose.displaySize.width, 144);
    assert.equal(pose.displaySize.height, 112);
    assert.equal(pose.offset.x, -36);
    assert.equal(pose.offset.y, -13);
  }
});

test('Black Wolf keeps its 90x108 logical body while padded frames expose the authored leap', () => {
  for (const pose of Object.values(art['black-wolf'])) {
    const png = fs.readFileSync(path.join(root, pose.src));
    assert.equal(png.readUInt32BE(16), 288);
    assert.equal(png.readUInt32BE(20), 224);
    assert.equal(pose.displaySize.width, 180);
    assert(Math.abs(pose.displaySize.height - 224 * 108 / 172) < 1e-8);
    assert.equal(pose.offset.x, -45);
    assert(Math.abs(pose.offset.y + 26 * 108 / 172) < 1e-8);
  }
});
