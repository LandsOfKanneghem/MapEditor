(() => {
  'use strict';
  const book = window.MapSpellBook;
  const catalog = window.SpellCatalog;
  const rules = window.HeroSkillRules;
  const dialog = document.createElement('dialog');
  dialog.id = 'spellbook-editor';
  dialog.setAttribute('aria-labelledby', 'spellbook-heading');
  dialog.innerHTML = `
    <header><h2 id="spellbook-heading"></h2><button type="button" data-action="reset">По умолчанию</button></header>
    <div class="book-workspace">
      <section class="book-library" aria-label="Доступные заклинания и умения">
        <nav aria-label="Школы"></nav>
        <div class="book-levels"></div>
      </section>
      <section class="book-page" aria-label="Раскладка в бою">
        <div class="book-counts" aria-live="polite"></div>
        <div class="book-pagination">
          <button type="button" data-action="prev" aria-label="Предыдущая страница">←</button>
          <strong aria-live="polite"></strong>
          <button type="button" data-action="next" aria-label="Следующая страница">→</button>
        </div>
        <div class="book-grid"></div>
        <div class="book-tools">
          <button type="button" data-action="add">+ Страница</button>
          <button type="button" data-action="remove">Удалить страницу</button>
        </div>
      </section>
    </div>
    <footer>
      <button type="button" data-action="clear">Очистить ячейку</button>
      <button type="button" data-action="cancel">Отмена</button>
      <button type="button" data-action="save">Сохранить</button>
    </footer>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const action = name => find(`[data-action="${name}"]`);
  const grid = find('.book-grid'), nav = find('nav'), library = find('.book-levels');
  const schoolNames = new Map();
  for (const spell of catalog.list) {
    if (!spell.magicSchool) continue;
    const requirement = rules.spellRequirement(spell);
    schoolNames.set(spell.magicSchool, requirement?.name.split(' [')[0] ?? spell.magicSchool);
  }
  const other = 'other';
  schoolNames.set(other, 'Прочее');
  const groupOf = spell => spell.magicSchool ?? other;
  const names = new Map(catalog.list.map(s => [s.id, s.name]));
  for (const strike of Object.values(expertStrikes)) names.set(strike.id, strike.name);
  names.set('weapon-attack', 'Атака оружием');
  names.set('disarming-strike', 'Обезоруживание');
  names.set('shield-bash', 'Удар щитом');
  names.set('raise-shield', 'Поднять щит');

  let caster, hero, entries, groups, defaults, pages, page, school, selected, dragging;
  function choices(mob) {
    const loadout = mob.equipment ?? window.EquipmentCatalog.defaults[mob.type];
    const gear = {};
    for (const [slot, id] of Object.entries(loadout)) {
      const item = window.EquipmentCatalog.items[id];
      if (item && rules.canEquip(mob, item)) gear[slot] = slot === 'rightHand' ? window.MapEquipment.enchanted(item, mob.weaponEnchantment) : item;
    }
    caster = {...mob, level: mob.progression?.level ?? 1, Equipment: gear,
      attributes: mob.progression ? window.HeroProgression.attributes(mob.progression) : {}};

    const weapon = window.equipmentAttack(gear);
    const actions = window.equipmentSpellDefinitions({}, gear, catalog.list, caster)
      .filter(spell => book.available(caster, spell));
    entries = new Map();
    for (const spell of actions) {
      const id = spell.id === weapon?.id ? 'weapon-attack' : spell.id;
      const expert = spell.expert && rules.hasRank(caster, `${spell.magicSchool}-magic`, 2);
      entries.set(id, {...spell, ...(expert ? spell.expert : {}),
        fromEquipment: id === 'weapon-attack', requiresWeapon: spell.requiresWeapon || spell.isCharge || spell.isMaimingStrike});
    }
    const availableGroups = new Set([...entries.values()].map(groupOf));
    groups = [...schoolNames.keys()].filter(key => availableGroups.has(key));
    defaults = book.defaults(catalog.pages[mob.type], actions, weapon)
      .map(row => row.map(id => entries.has(id) ? id : null));
    defaults = allocation(defaults).prepared;
    while (defaults.length > 1 && !defaults.at(-1).some(Boolean)) defaults.pop();
  }
  function allocation(layout) {
    return book.allocate(caster, layout, entries);
  }
  function position(id) {
    const p = pages.findIndex(row => row.includes(id));
    return p < 0 ? null : {page:p, index:pages[p].indexOf(id)};
  }
  function clearSlot(index) {
    pages[page][index] = null;
    selected = null;
    render();
  }
  function place(id, index) {
    const source = position(id);
    const next = pages.map(row => [...row]);
    if (source) next[source.page][source.index] = pages[page][index];
    next[page][index] = id;
    if (allocation(next).overflow.size) {
      const level = entries.get(id)?.level;
      for (const cell of dialog.querySelectorAll('.book-counts span')) {
        cell.classList.toggle('book-limit', Number(cell.dataset.level) === level);
      }
      return;
    }
    pages = next;
    selected = null;
    render();
    grid.children[index].focus({preventScroll:true});
  }
  function select(id) {
    selected = selected === id ? null : id;
    for (const node of dialog.querySelectorAll('[data-entry]')) {
      node.setAttribute('aria-pressed', String(node.dataset.entry === selected));
    }
    action('clear').disabled = !selected || !position(selected);
  }
  let tooltip, anchor;
  function hideTooltip() {
    anchor?.removeAttribute('aria-describedby');
    tooltip?.remove();
    anchor = tooltip = null;
  }
  function showTooltip(button) {
    hideTooltip();
    const id = button.dataset.entry;
    if (dragging || !entries.has(id)) return;
    anchor = button;
    tooltip = window.createSpellBookTooltip(entries.get(id), caster);
    const pos = position(id);
    if (pos && library.contains(button)) {
      const location = document.createElement('p');
      location.textContent = `Стр. ${pos.page + 1}, ячейка ${pos.index + 1}`;
      tooltip.append(location);
    }
    dialog.append(tooltip);
    button.setAttribute('aria-describedby', tooltip.id);
    const r = button.getBoundingClientRect();
    const width = tooltip.offsetWidth;
    let left = r.left - width - 8, top = r.top;
    if (left < 8) left = r.right + 8;
    if (left + width > innerWidth - 8) {
      left = Math.max(8, Math.min(r.left, innerWidth - width - 8));
      const above = r.top - 16, below = innerHeight - r.bottom - 16;
      tooltip.style.maxHeight = `${Math.max(above, below, 0)}px`;
      top = above > below ? r.top - tooltip.offsetHeight - 8 : r.bottom + 8;
    }
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${Math.max(8, Math.min(top, innerHeight - tooltip.offsetHeight - 8))}px`;
  }
  dialog.addEventListener('close', hideTooltip);
  dialog.addEventListener('scroll', hideTooltip);
  window.addEventListener('resize', hideTooltip);
  window.addEventListener('blur', hideTooltip);
  function icon(id, index) {
    const slot = index !== undefined;
    const spell = entries.get(id);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'book-icon';
    const name = spell?.name ?? names.get(id) ?? 'Пустая ячейка';
    button.setAttribute('aria-label', (slot ? `${index + 1}. ` : '') + name);
    if (id) {
      const pos = position(id);
      if (spell) {
        button.onmouseenter = () => showTooltip(button);
        button.onfocus = () => { if (button.matches(':focus-visible') && anchor !== button) showTooltip(button); };
        button.onmouseleave = button.onblur = () => { if (anchor === button) hideTooltip(); };
      } else {
        button.title = name + '\nНедоступно с текущими навыками или экипировкой. В бою ячейка останется пустой.';
      }
      button.dataset.entry = id;
      button.setAttribute('aria-pressed', String(selected === id));
      if (spell) {
        button.dataset.school = groupOf(spell);
        if (spell.svg) button.innerHTML = spell.svg;
        else {
          const image = document.createElement('img');
          image.alt = '';
          image.src = spell.iconPath;
          image.draggable = false;
          button.append(image);
        }
      } else {
        button.textContent = '×';
        button.classList.add('book-unavailable');
      }
      if (!slot && pos) button.classList.add('book-placed');
      button.draggable = true;
      button.ondragstart = event => {
        hideTooltip();
        dragging = id;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', name);
      };
      button.ondragend = () => { dragging = null; };
    }
    button.onclick = () => {
      if (slot && selected) place(selected, index);
      else if (id) select(id);
    };
    if (slot) {
      button.ondragover = event => {
        if (!dragging) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        button.classList.add('book-drop');
      };
      button.ondragleave = () => button.classList.remove('book-drop');
      button.ondrop = event => {
        event.preventDefault();
        button.classList.remove('book-drop');
        if (dragging) place(dragging, index);
        dragging = null;
      };
      button.oncontextmenu = event => { event.preventDefault(); clearSlot(index); };
      button.onkeydown = event => {
        if (event.key === 'Delete' || event.key === 'Backspace') {
          event.preventDefault();
          clearSlot(index);
          grid.children[index].focus();
        }
      };
    }
    return button;
  }
  const tiers = ['I', 'II', 'III', 'IV'];
  function renderCounts() {
    const {shared, schools} = allocation(pages);
    const counts = find('.book-counts');
    counts.replaceChildren();
    function addRow(name, slots) {
      const label = document.createElement('strong');
      label.textContent = name;
      counts.append(label);
      slots.forEach(({used, capacity}, i) => {
        const cell = document.createElement('span');
        cell.dataset.level = i + 1;
        cell.textContent = tiers[i] + ' ' + used + '/' + capacity;
        cell.classList.toggle('book-full', used === capacity && capacity > 0);
        counts.append(cell);
      });
    }
    addRow('Общие', shared);
    if (school && school !== other) {
      addRow(schoolNames.get(school), schools.get(school) ?? book.schoolSlots(caster, school));
    }
  }
  function renderLibrary() {
    renderCounts();
    hideTooltip();
    for (const tab of nav.children) tab.setAttribute('aria-pressed', String(tab.dataset.school === school));
    library.replaceChildren();
    const available = [...entries].filter(([,spell]) => groupOf(spell) === school);
    if (!available.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Нет доступных заклинаний и умений. Выберите навыки или экипируйте героя.';
      library.append(empty);
      return;
    }
    for (const level of school === other ? [0] : [1,2,3,4]) {
      const spells = available.filter(([,s]) => !level || s.level === level);
      if (!spells.length) continue;
      const row = document.createElement('div');
      row.className = 'book-level';
      const label = document.createElement('h3');
      label.textContent = level ? `${tiers[level - 1]} уровень` : 'Удары и умения';
      row.append(label);
      for (const [id] of spells) row.append(icon(id));
      library.append(row);
    }
    if (groups.length === 1 && school === other) {
      const hint = document.createElement('p');
      hint.textContent = 'Чтобы добавить заклинания, выберите школу магии в меню «Навыки».';
      library.append(hint);
    }
  }
  function render() {
    renderLibrary();
    find('.book-pagination strong').textContent = `Страница ${page + 1} из ${pages.length}`;
    grid.replaceChildren(...pages[page].map((id,i) => icon(id,i)));
    action('prev').disabled = action('next').disabled = action('remove').disabled = pages.length === 1;
    action('clear').disabled = !selected || !position(selected);
  }
  function turn(delta) {
    page = (page + delta + pages.length) % pages.length;
    render();
  }
  action('prev').onclick = () => turn(-1);
  action('next').onclick = () => turn(1);
  action('add').onclick = () => { pages.push(book.blank()); page = pages.length - 1; render(); };
  action('remove').onclick = () => {
    if (pages.length === 1) return;
    if (pages[page].some(Boolean) && !window.confirm(`Удалить страницу ${page + 1} вместе с её раскладкой?`)) return;
    pages.splice(page, 1);
    page = Math.min(page, pages.length - 1);
    selected = null;
    render();
  };
  action('clear').onclick = () => {
    const pos = selected && position(selected);
    if (pos) { page = pos.page; clearSlot(pos.index); }
  };
  action('reset').onclick = () => {
    pages = defaults.map(row => [...row]);
    page = 0;
    selected = null;
    render();
  };
  action('cancel').onclick = () => dialog.close();
  action('save').onclick = () => {
    hero.spellPages = book.read({...hero, spellPages:pages}, catalog.list).spellPages;
    dialog.close();
  };
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      turn(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  window.SpellBookEditor = {
    open(mob, name) {
      hero = mob;
      choices(mob);
      pages = allocation(mob.spellPages ?? defaults).prepared;
      page = 0;
      selected = dragging = null;
      school = groups[0];
      find('h2').textContent = `Книга заклинаний · ${name}`;
      nav.replaceChildren();
      for (const key of groups) {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.dataset.school = key;
        tab.textContent = schoolNames.get(key);
        tab.onclick = () => { school = key; renderLibrary(); };
        nav.append(tab);
      }
      render();
      dialog.showModal();
    },
    close: () => dialog.close(),
    isOpen: () => dialog.open
  };
})();
