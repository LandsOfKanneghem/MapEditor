const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../equipmentCatalog.js'),E=require('../equipmentModel.js'),P=require('../heroProgression.js'),M=require('../mapData.js');
const ids=['wooden-club','thunder-club','iron-greatsword','dawn-greatsword','iron-greataxe','ember-greataxe','iron-spear','frost-spear','throwing-darts','venom-darts'];
test('new weapons equip with their own skills and survive editor map round-trips',()=>{
  const map=M.createMap(),skills=['sword-1','axe-1','spear-1','blunt-1','throwing-1'];
  ids.forEach((id,x)=>{
    assert(C.items[id]);
    const hero={type:'warrior',team:'ally',x,y:4,skills:[...skills],progression:P.create(4)};
    assert(E.equip(hero,id));assert.equal(hero.equipment.rightHand,id);
    map.mobs.push(hero);
  });
  const saved=M.serialize(map),loaded=M.readDocument(saved,{warrior:{team:'ally'}});
  assert.deepEqual(M.serialize(loaded),saved);
  assert.deepEqual(loaded.mobs.map(m=>m.equipment.rightHand),ids);
});
test('clubs, spears and darts remain usable without training and recognize their proper skills',()=>{
  const R=require('../data/heroSkillRules.js'),hero={type:'warrior',team:'ally',skills:[]};
  for(const [id,branch] of [['wooden-club','blunt'],['iron-spear','spear'],['throwing-darts','throwing']]) {
    hero.skills=[];assert(E.equip(hero,id));assert.equal(R.proficiency(hero,C.items[id].weaponType).trained,false);
    hero.skills=[branch+'-1'];assert.equal(R.proficiency(hero,C.items[id].weaponType).trained,true);
  }
});
