const {test}=require('node:test');
const assert=require('node:assert/strict');
const R=require('../data/heroSkillRules.js'),C=require('../equipmentCatalog.js'),S=require('../heroSkills.js');

test('all listed weapon proficiency penalties apply only to untrained heroes and higher ranks restore them',()=>{
  const cases=[['axe','axe',-25,0],['sword','sword',-25,0],['spear','spear',-25,0],['club','blunt',0,0],
    ['dagger','dagger',-30,-20],['bow','shooting',-30,-10],['crossbow','shooting',-30,-10],
    ['sling','throwing',-30,0],['dart','throwing',-30,0]];
  for(const [weaponType,branch,accuracy,crit] of cases){
    assert.deepEqual(R.proficiency({type:'warrior',skills:[]},weaponType),{trained:false,strength:false,accuracy,crit});
    for(const rank of [1,4])assert.deepEqual(R.proficiency({type:'warrior',skills:[branch+'-'+rank]},weaponType),
      {trained:true,strength:true,accuracy:0,crit:0});
    assert.deepEqual(R.proficiency({type:'wolf'},weaponType),{trained:true,strength:true,accuracy:0,crit:0});
  }
});

test('magic items and shield retain requirements; scrolls I–II need Magic Items without renaming the skill',()=>{
  const hero={type:'wizard',skills:[]};
  for(const item of [{weaponType:'staff'},{weaponType:'wand'},{weaponType:'orb'},C.items.shield])assert(!R.canEquip(hero,item));
  const spell={scrollCast:true,magicSchool:'fire',level:1};
  assert(!R.canUseSpell(hero,spell));
  hero.skills=['magic-items-1'];
  assert(R.canUseSpell(hero,spell));assert(R.canUseSpell(hero,{...spell,level:2}));
  assert(!R.canUseSpell(hero,{...spell,level:3}));assert(!R.canUseSpell(hero,{...spell,level:undefined}));
  assert(R.canEquip(hero,{weaponType:'staff'}));assert(!R.canEquip(hero,C.items.shield));
  hero.skills.push('shield-1');assert(R.canEquip(hero,C.items.shield));
  assert.equal(S.BY_ID['magic-items-1'].name,'Магические предметы [Ученик]');
  assert(R.isScroll({itemType:'Свиток'}));assert(R.isScroll({equipmentType:'scroll'}));
  assert(!R.isScroll(C.items['volatile-mixture']));
});

test('catalog armor and shield categories supply the requested casting failure penalties',()=>{
  for(const item of Object.values(C.items).filter(i=>i.equipmentType==='shield'))assert.equal(R.equipmentSpellFailure(item),10,item.id);
  for(const id of ['quilted-gambeson','leather-vest','lightweight-chest-protector'])assert.equal(R.equipmentSpellFailure(C.items[id]),10,id);
  for(const id of ['short-chainmail','body-armor'])assert.equal(R.equipmentSpellFailure(C.items[id]),20,id);
  assert.equal(R.equipmentSpellFailure(C.items['dragon-scale-armor']),35);
  for(const id of ['apprentice-robe','star-robe','patched-tunic','patched-cap'])assert.equal(R.equipmentSpellFailure(C.items[id]),0,id);
});
