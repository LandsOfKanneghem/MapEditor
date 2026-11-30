const {test}=require('node:test'),assert=require('node:assert/strict');
const R=require('../data/heroSkillRules.js'),S=require('../heroSkills.js'),P=require('../heroProgression.js');
const M=require('../mapData.js'),C=require('../equipmentCatalog.js');
test('fencing ranks require one-handed melee and an empty other hand, including after an editor map round-trip',()=>{
  const map=M.createMap();
  const hero={type:'warrior',team:'ally',x:2,y:2,progression:P.create(4),skills:['fencing-1','fencing-2','sword-1'],
    equipment:{rightHand:'warrior-weapon'},consumables:Array(6).fill(null)};
  map.mobs.push(hero);
  const loaded=M.readDocument(M.serialize(map),{warrior:{team:'ally'}}).mobs[0];
  assert.deepEqual(loaded.skills,hero.skills);
  const runtime={...loaded,Equipment:{rightHand:C.items['warrior-weapon'],leftHand:null}};
  assert.equal(R.fencingRank(runtime),2);
  runtime.Equipment.leftHand=C.items.shield;assert.equal(R.fencingRank(runtime),0);
  runtime.Equipment.leftHand=null;runtime.Equipment.rightHand=C.items.shortbow;assert.equal(R.fencingRank(runtime),0);
  runtime.Equipment.rightHand=C.items['iron-greatsword'];assert.equal(R.fencingRank(runtime),0);
  assert.match(S.BY_ID['fencing-1'].description,/0.5.*ATT/);
  assert.match(S.BY_ID['fencing-2'].description,/Обезоруживание/);
});
