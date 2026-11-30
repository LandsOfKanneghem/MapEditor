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

test('broken shields disable both block types, while indestructible items and other modifiers stay active',()=>{
  const hero={skills:['shield-1','shield-2']},shield={...C.items['lion-shield'],durability:0};
  for(const stat of ['blo','guaranteedBlocks'])assert(!R.equipmentModifierActive(hero,shield,stat));
  assert(R.equipmentModifierActive(hero,shield,'physical'));
  assert(R.equipmentModifierActive(hero,{...shield,indestructible:true},'blo'));
  assert(R.equipmentModifierActive(hero,{...shield,durability:1},'blo'));
  assert(R.equipmentModifierActive(hero,C.items['lion-shield'],'blo'),'editor catalog items have full durability by default');
});
