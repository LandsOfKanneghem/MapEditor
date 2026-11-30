const {test}=require('node:test'),assert=require('node:assert/strict');
const R=require('../data/heroSkillRules.js'),C=require('../equipmentCatalog.js'),S=require('../heroSkills.js');
test('shield block tiers are 5, 10 or 15 and require expert rank, while novices may equip',()=>{
  for(const [id,chance] of [['wood-buckler',5],['wicker-shield',5],['plank-shield',5],['hide-shield',10],['iron-rim-shield',10],['shield',10],['lion-shield',15]]){
    const item=C.items[id],hero={type:'warrior',skills:[]};
    assert.equal(item.modifiers.blo,chance,id);assert(!R.canEquip(hero,item));
    hero.skills=['shield-1'];assert(R.canEquip(hero,item));assert(!R.equipmentModifierActive(hero,item,'blo'));assert.equal(R.equipmentSpellFailure(item,hero),10);
    hero.skills.push('shield-2');assert(R.equipmentModifierActive(hero,item,'blo'));assert.equal(R.equipmentSpellFailure(item,hero),0);
  }
  assert.match(S.BY_ID['shield-2'].description,/Удар щитом/);
  assert(R.equipmentModifierActive({skills:[]},{modifiers:{blo:15}},'blo'),'non-shield block sources do not need this skill');
});
