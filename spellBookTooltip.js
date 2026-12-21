(() => {
  'use strict';
  function spellTurnLabel(n) {
    if (n === Infinity) return 'Неограниченно';
    // Для нулевого кулдауна используем принятый в книге вариант «0 хода».
    const word = n === 0 ? 'хода' : n % 10 === 1 && n % 100 !== 11 ? 'ход'
      : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'хода' : 'ходов';
    return `${n} ${word}`;
  }

  // Battle's spell book values before the first turn, without temporary combat effects.
  window.createSpellBookTooltip = function(spell, caster, shiftHeld) {
    const rules = window.HeroSkillRules;
    const catalog = window.SpellCatalog;
    const stat = key => Object.values(caster.Equipment).reduce(
      (total, item) => total + (item.modifiers?.[key] ?? 0), caster.attributes[key] ?? 0);
    const training = rules.proficiency(caster, spell.weaponType);
    const fencing = spell.abilityType === 'weapon-strike' && !spell.isShot
      && (spell.fromEquipment || spell.requiresWeapon) && rules.fencingRank(caster) >= 1;
    const duration = Math.floor((spell.durationBase ?? 0) + (spell.durationPerInt ?? 0) * stat('int'));
    const tooltip = document.createElement('div');
    tooltip.id = 'book-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    const title = document.createElement('strong');
    title.className = 'spell-title';
    title.textContent = rules.spellName(spell);
    tooltip.appendChild(title);
    if (spell.description) {
      const description = document.createElement('p');
      description.className = 'spell-description';
      description.textContent = spell.description;
      tooltip.appendChild(description);
    }
    const addLine = (label, value, color) => {
      const line = document.createElement('p');
      const caption = document.createElement('strong');
      caption.textContent = `${label}:`;
      if (color === undefined) line.append(caption, ` ${value}`);
      else {
        const span = document.createElement('span');
        span.textContent = value;
        span.style.color = color;
        line.append(caption, ' ', span);
      }
      tooltip.appendChild(line);
    };
    const typeName = spell.abilityType === 'weapon-strike' ? 'Атака оружием'
      : spell.abilityType === 'ability' ? 'Способность' : 'Заклинание';
    addLine('Тип', `${typeName}${spell.isShot ? ' [Выстрел]' : ''}`);
    const skillRequirement = rules.spellRequirement(spell);
    if (skillRequirement && rules.isHero(caster)) addLine('Требуется', skillRequirement.name,
      rules.canUseSpell(caster, spell) ? undefined : '#ff4d4d');
    addLine('ОД', spell.apCost);
    if (spell.id === 'icing') addLine('Стоимость', '1 стак Охлаждения у цели с наименьшей длительностью');
    if (spell.requiresShield) addLine('Требуется', window.shieldActionRequirement(spell, caster),
      (spell.isRaiseShield ? rules.canBlock({...caster, attributes: {str: stat('str')}}) : rules.canShieldBash(caster)) ? undefined : '#ff4d4d');
    if (spell.requiresFencing) addLine('Требуется', 'Фехтование [Эксперт], одноручное оружие ближнего боя и свободная вторая рука',
      rules.fencingRank(caster) >= 2 ? undefined : '#ff4d4d');
    const elements = { fire: 'огонь', water: 'вода', earth: 'земля', air: 'воздух', light: 'свет', dark: 'тьма', will: 'воля', physical: 'физический' };
    if (spell.damageBase !== undefined) {
      const isNonSpell = spell.abilityType === 'ability' || spell.abilityType === 'weapon-strike';
      const strCoefficient = spell.damagePerStr ?? 0;
      const bonus = isNonSpell ? (training.strength ? strCoefficient * stat('str') : 0)
        : (spell.damagePerInt ?? 0) * stat('int');
      const damage = spell.isShieldBash ? caster.Equipment.leftHand.ac
        : Math.floor(spell.damageBase + bonus + (spell.damagePerCha ?? 0) * stat('cha') + (fencing ? stat('att') * .5 : 0));
      const finalDamage = spell.id === 'slashing-strike' ? Math.floor(damage * 1.25) : damage;
      if (finalDamage >= 0) {
        const showFormula = shiftHeld;
        const fencingFormula = fencing ? ' + 0.5*ATT' : '';
        const damageText = showFormula && spell.isShieldBash ? 'AC щита'
          : showFormula && spell.id === 'slashing-strike' ? `125% × (${spell.damageBase} + ${strCoefficient}*STR${fencingFormula})`
          : showFormula && !spell.fixedDamage && !spell.isRune && !spell.isCyclone ? (isNonSpell ? `${spell.damageBase} + ${strCoefficient}*STR${fencingFormula}`
          : spell.damagePerCha !== undefined ? `${spell.damageBase} + ${spell.damagePerCha}*CHA` : `${spell.damageBase} + ${spell.damagePerInt ?? 0}*INT`)
          : `${finalDamage} ${elements[spell.damageType] ?? spell.damageType}`;
        const damageColor = showFormula || spell.fixedDamage ? '' : isNonSpell && !training.strength ? '#ff4d4d' : '#4ade80';
        if (spell.pairedDamageType) {
          const amount = showFormula ? `(${damageText})` : finalDamage;
          addLine('Урон', [spell.damageType, spell.pairedDamageType].map(type => `${amount} ${elements[type]}`).join(' + '), damageColor);
        } else addLine(spell.charges ? 'Урон за заряд' : 'Урон', damageText, damageColor);
      }
    }
    if (spell.fearWPThreshold !== undefined) addLine('Эффект', `Страх на ${spell.durationBase} ход, если после урона WP < ${spell.fearWPThreshold}`);
    if (spell.baseAccuracy !== undefined && (spell.abilityType === 'weapon-strike' || spell.isShot)) {
      const accuracy = shiftHeld ? spell.baseAccuracy : Math.max(0, spell.baseAccuracy + training.accuracy
        + stat('att') + stat('accuracyBonus') - 5 * Math.max(0, -stat('luc')));
      const color = shiftHeld || accuracy === spell.baseAccuracy ? ''
        : accuracy > spell.baseAccuracy ? '#4ade80' : '#ff4d4d';
      addLine('Точность', `${accuracy}%`, color);
    }
    if ((spell.abilityType === 'weapon-strike' || spell.isShot) && (spell.baseCritChance ?? 0) > 0) {
      const baseCritChance = spell.id === 'backstab' ? 100 : spell.baseCritChance;
      // В книге нет конкретной цели: избыток точности против её уклонения не учитываем.
      const critChance = shiftHeld || !caster ? baseCritChance
        : Math.max(0, Math.min(100, baseCritChance + training.crit + stat('cri') + 2 * stat('luc')));
      const color = shiftHeld || critChance === baseCritChance ? ''
        : critChance > baseCritChance ? '#4ade80' : '#ff4d4d';
      addLine('Крит шанс', `${critChance}%`, color);
    }
    for (const part of spell.bonusDamage??[]) addLine('Дополнительный урон', `${part.damage} ${elements[part.damageType]??part.damageType}`, '#4ade80');
    if (spell.isHealHarm) addLine('Лечение', spell.healAmount);
    if (spell.isSummon) {
      addLine('Призыв', catalog.summons[spell.summonType ?? 'lake-spirit']);
      addLine('Длительность', spell.permanentSummon ? 'Неограниченно' : spellTurnLabel(duration));
    }
    const effects = [];
    let effectColor;
    if (spell.isHealHarm) effects.push('Кровотечение [враг] / Снимает 1 стак кровотечения [союз]');
    else if (spell.effectDescription) effects.push(spell.effectDescription);
    else if (spell.stateId) effects.push(catalog.states[spell.stateId] ?? spell.stateId);
    if (spell.appliesBurning) effects.push(catalog.states.burning);
    if (spell.isElementalShield || spell.id === 'ice-armor') {
      const shieldAmount = Math.floor(spell.shieldAmount + (spell.effectValuePerLvl ?? 0) * (caster?.level ?? 1));
      const shieldText = shiftHeld ? `${spell.shieldAmount} + ${spell.effectValuePerLvl ?? 0}*LVL` : shieldAmount;
      if (spell.id === 'ice-armor') {
        effects.push(`+${shieldText} к физическому сопротивлению`, `+${shieldText} к сопротивлению воде`);
      } else effects.push(spell.damageType === 'physical' ? `Блокирует ${shieldText} ед. физического урона` : `Блокирует ${shieldText} ед. урона ${{ fire: 'огнём', water: 'водой', earth: 'землёй', air: 'воздухом' }[spell.damageType]}`);
      if (!shiftHeld && shieldAmount > spell.shieldAmount) effectColor = '#4ade80';
    }
    if (spell.isMembrane) {
      const esAmount = Math.floor(spell.esAmount + (spell.effectValuePerLvl ?? 0) * (caster?.level ?? 1));
      const esText = shiftHeld ? `${spell.esAmount} + ${spell.effectValuePerLvl ?? 0}*LVL` : esAmount;
      effects.push(`+${esText} ES, +${spell.evaAmount}% уклонения`);
      if (!shiftHeld && esAmount > spell.esAmount) effectColor = '#4ade80';
    }
    if (spell.isMpBuff) effects.push(`+${spell.mpAmount} MP`);
    if (effects.length) {
      effects.forEach((effect, index) => {
        if (index === 0) addLine('Эффекты', effect, effectColor);
        else { const line = document.createElement('p'); line.textContent = effect; tooltip.appendChild(line); }
      });
    }
    const surface = window.SurfaceLayer?.describe(spell);
    if (surface) addLine('Поверхность', surface);
    if (effects.length) {
      if (spell.isHealHarm) addLine('Длительность', `${spell.bleedDuration} [враг]`);
      else if (spell.isSkyShot) addLine('Длительность', '1 ход или до первого применения');
      else if (spell.durationBase !== undefined) {
        const showFormula = shiftHeld && (spell.durationPerInt ?? 0) !== 0;
        const durationText = showFormula ? `${spell.durationBase} + ${spell.durationPerInt ?? 0}*INT`
          : spellTurnLabel(duration);
        const baseDuration = spell.durationBase;
        const durationColor = shiftHeld ? '' : duration > baseDuration ? '#4ade80' : duration < baseDuration ? '#ff4d4d' : '';
        addLine(surface ? 'Длительность эффекта' : 'Длительность', durationText, durationColor);
      } else if (spell.bleedDuration !== undefined) addLine('Длительность', spellTurnLabel(spell.bleedDuration));
    }
    if (spell.charges) addLine('Количество зарядов', spell.charges);
    if (spell.cleanseCount) addLine('Количество снимаемых эффектов', spell.cleanseCount);
    addLine('КД', spell.maxCooldown === 0 ? 'отсутствует' : spellTurnLabel(spell.maxCooldown));
    if (spell.isRune) {
      addLine('Раз в ход', spell.maxUsesPerTurn);
      addLine('Запас', `${spell.maxUsesPerBattle} руны`);
    } else if (spell.maxUsesPerBattle !== undefined) {
      addLine('Раз за бой', spell.maxUsesPerBattle);
    } else if (spell.maxUsesPerTurn > 1) {
      addLine('Раз в ход', spell.maxUsesPerTurn);
    }
    const finalRange = spell.modifiable ? Math.max(spell.minRange ?? 0, spell.range + stat('ra') + Math.floor(stat('att') / 10)) : spell.range;
    // Минимальную границу сохраняем в обоих режимах; Shift использует базовый максимум.
    const baseRangeText = spell.minRange === undefined || spell.minRange === spell.range
      ? spell.range : `${spell.minRange}–${spell.range}`;
    const range = shiftHeld ? baseRangeText
      : spell.minRange === undefined || spell.minRange === finalRange ? finalRange : `${spell.minRange}–${finalRange}`;
    const rangeColor = shiftHeld || !spell.modifiable ? ''
      : finalRange > spell.range ? '#4ade80' : finalRange < spell.range ? '#ff4d4d' : '';
    addLine('Дальность', `${range} [${spell.modifiable ? 'изменяемая' : 'неизменяемая'}]${spell.rangeShape === 'square' ? ' [включая диагональ]' : ''}${spell.isCharge || spell.isWaveStep || spell.isFireWall ? ' [прямая линия]' : ''}`, rangeColor);
    const areaLabel = spell.isFireWall ? `перпендикулярная линия D${spell.aoeSize}` : spell.isCyclone || ['gelatinous-cube', 'ifrit'].includes(spell.summonType) ? 'пустая клетка' : spell.isRune ? 'проходимая клетка' : spell.isRing ? `кольцо D${spell.aoeSize}` : spell.isWaveStep ? 'пустая клетка'
    : spell.isGlobal ? 'вся карта' : spell.isCone ? `конус D${spell.aoeSize}` : spell.isDiamond ? `ромб D${spell.aoeSize}` : spell.aoeSize === 1 ? '1 клетка' : `квадрат D${spell.aoeSize}`;
    addLine('АОЕ', areaLabel);
    addLine('Цель', spell.id === 'cauterize' ? 'заклинатель' : spell.isWaveStep ? 'враги' : spell.id === 'lake-spirit' ? 'незанятая клетка суши'
      : { any: 'любая', ally: 'союзник', enemy: 'враг', none: 'нет' }[spell.target] ?? 'нет');
    addLine('LOS', spell.noLOS ? 'не требует' : 'требует');
    return tooltip;
  };
})();
