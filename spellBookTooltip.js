(() => {
  'use strict';
  function spellTurnLabel(n) {
    if (n === Infinity) return 'Неограниченно';
    // Для нулевого кулдауна используем принятый в книге вариант «0 хода».
    const word = n === 0 ? 'хода' : n % 10 === 1 && n % 100 !== 11 ? 'ход'
      : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'хода' : 'ходов';
    return `${n} ${word}`;
  }

  function formula(base, coefficient, stat) {
    return coefficient ? `${base} + ${coefficient} × ${stat}` : String(base);
  }

  window.createSpellBookTooltip = function(spell, caster) {
    const rules = window.HeroSkillRules;
    const catalog = window.SpellCatalog;
    const stat = key => Object.values(caster.Equipment).reduce(
      (total, item) => total + (item.modifiers?.[key] ?? 0), caster.attributes[key] ?? 0);
    const duration = spell.durationPerInt
      ? formula(spell.durationBase, spell.durationPerInt, 'INT')
      : spellTurnLabel(spell.durationBase ?? 0);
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
    if (spell.placeholder) return tooltip;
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
    if (spell.costsChill) addLine('Стоимость', '1 стак Охлаждения');
    if (spell.requiresShield) addLine('Требуется', window.shieldActionRequirement(spell, caster),
      (spell.isRaiseShield ? rules.canBlock({...caster, attributes: {str: stat('str')}}) : rules.canShieldBash(caster)) ? undefined : '#ff4d4d');
    if (spell.requiresFencing) addLine('Требуется', 'Фехтование [Эксперт], одноручное оружие ближнего боя и свободная вторая рука',
      rules.fencingRank(caster) >= 2 ? undefined : '#ff4d4d');
    const elements = { fire: 'огонь', water: 'вода', earth: 'земля', air: 'воздух', light: 'свет', dark: 'тьма', will: 'воля', physical: 'физический' };
    if (spell.damageBase !== undefined) {
      const amount = spell.isShieldBash ? 'AC щита'
        : spell.fixedDamage ? String(spell.damageBase)
        : spell.damagePerCha ? formula(spell.damageBase, spell.damagePerCha, 'CHA')
        : spell.damagePerStr ? formula(spell.damageBase, spell.damagePerStr, 'STR')
        : formula(spell.damageBase, spell.damagePerInt, 'INT');
      const damage = spell.id === 'slashing-strike' ? `125% × (${amount})` : amount;
      const types = [spell.damageType, spell.pairedDamageType].filter(Boolean);
      const text = types.map(type => `${damage} (${elements[type] ?? type})`).join(' + ');
      addLine(spell.willTransfer ? 'Урон / восстановление ОВ' : spell.charges ? 'Урон за заряд' : 'Урон', spell.willTransfer ? damage : text || damage);
    }
    if (spell.fearWPThreshold !== undefined) addLine('Эффект', `Страх на ${spell.durationBase} ход, если пройден порог после урона`);
    if (spell.threshold || spell.fearWPThreshold) addLine('Порог ОВ',
      `≤ ${spell.threshold ?? spell.fearWPThreshold}% от максимума, поправка за разницу CHA по 2 п.п. (до ±20 п.п.)`);
    if (spell.baseAccuracy !== undefined && (spell.abilityType === 'weapon-strike' || spell.isShot)) {
      addLine('Точность', `${spell.baseAccuracy}%`);
    }
    if ((spell.abilityType === 'weapon-strike' || spell.isShot) && (spell.baseCritChance ?? 0) > 0) {
      addLine('Крит шанс', `${spell.id === 'backstab' ? 100 : spell.baseCritChance}%`);
    }
    for (const part of spell.bonusDamage??[]) addLine('Дополнительный урон', `${part.damage} ${elements[part.damageType]??part.damageType}`, '#4ade80');
    if (spell.isHealHarm) addLine('Лечение', spell.healAmount);
    if (spell.isSummon) {
      addLine('Призыв', catalog.summons[spell.summonType ?? 'lake-spirit']);
      addLine('Длительность', spell.permanentSummon ? 'Неограниченно' : duration);
    }
    const effects = [];
    if (spell.isHealHarm) effects.push('Кровотечение [враг] / Снимает 1 стак кровотечения [союз]');
    else if (spell.effectDescription) effects.push(spell.effectDescription);
    else if (spell.stateId) effects.push(catalog.states[spell.stateId] ?? spell.stateId);
    if (spell.appliesBurning) effects.push(catalog.states.burning);
    if (spell.id === 'fire-weapon') {
      effects.push(`Дополнительный урон огнём при попадании — ${formula(spell.weaponFireBase, spell.effectValuePerLvl, 'LVL')}`);
    }
    if (spell.isElementalShield || spell.id === 'ice-armor') {
      const shieldText = formula(spell.shieldAmount, spell.effectValuePerLvl, 'LVL');
      if (spell.id === 'ice-armor') {
        effects.push(`+${shieldText} к физическому сопротивлению`, `+${shieldText} к сопротивлению воде`);
      } else effects.push(spell.damageType === 'physical' ? `Блокирует ${shieldText} ед. физического урона` : `Блокирует ${shieldText} ед. урона ${{ fire: 'огнём', water: 'водой', earth: 'землёй', air: 'воздухом' }[spell.damageType]}`);
    }
    if (spell.isMembrane) {
      const esText = formula(spell.esAmount, spell.effectValuePerLvl, 'LVL');
      effects.push(`+${esText} ES, +${spell.evaAmount}% уклонения`);
    }
    if (spell.isMpBuff) effects.push(`+${spell.mpAmount} MP`);
    if (effects.length) {
      effects.forEach((effect, index) => {
        if (index === 0) addLine('Эффекты', effect);
        else { const line = document.createElement('p'); line.textContent = effect; tooltip.appendChild(line); }
      });
    }
    const surface = window.SurfaceLayer?.describe(spell);
    if (surface) addLine('Поверхность', surface);
    if (effects.length || spell.isStoneWall) {
      if (spell.isHealHarm) addLine('Длительность', `${spell.bleedDuration} [враг]`);
      else if (spell.isSkyShot) addLine('Длительность', '1 ход или до первого применения');
      else if (spell.durationBase !== undefined) {
        addLine(surface ? 'Длительность эффекта' : 'Длительность', duration);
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
    const range = spell.minRange === undefined || spell.minRange === spell.range
      ? spell.range : `${spell.minRange}–${spell.range}`;
    addLine('Дальность', `${range} [${spell.modifiable ? 'изменяемая' : 'неизменяемая'}]${spell.rangeShape === 'square' ? ' [включая диагональ]' : ''}${spell.isCharge || spell.isWaveStep || spell.isFireWall ? ' [прямая линия]' : ''}`);
    const areaLabel = spell.id === 'phantom' ? 'клетка суши' : spell.isStoneWall ? 'пустая проходимая клетка' : spell.isFireWall ? `перпендикулярная линия D${spell.aoeSize}` : spell.isCyclone || ['gelatinous-cube', 'ifrit'].includes(spell.summonType) ? 'пустая клетка' : spell.isRune ? 'проходимая клетка' : spell.isRing ? `кольцо D${spell.aoeSize}` : spell.isWaveStep ? 'пустая клетка'
    : spell.isGlobal ? 'вся карта' : spell.isCone ? `конус D${spell.aoeSize}` : spell.isDiamond ? `ромб D${spell.aoeSize}` : spell.aoeSize === 1 ? '1 клетка' : `квадрат D${spell.aoeSize}`;
    addLine('АОЕ', areaLabel);
    addLine('Цель', spell.id === 'cauterize' ? 'заклинатель' : spell.isWaveStep ? 'враги' : spell.id === 'lake-spirit' ? 'незанятая клетка суши'
      : { any: 'любая', ally: 'союзник', enemy: 'враг', none: 'нет' }[spell.target] ?? 'нет');
    addLine('LOS', spell.noLOS ? 'не требует' : 'требует');
    if (spell.restriction) addLine('Ограничение', spell.restriction);
    return tooltip;
  };
})();
