(() => {
  const catalog = window.ManeuverCatalog;
  const dialog = document.createElement('dialog');
  dialog.id = 'maneuver-editor';
  dialog.setAttribute('aria-labelledby','maneuver-title');
  dialog.innerHTML = `<header><h2 id="maneuver-title"></h2>
    <output aria-live="polite"></output> · Новый манёвр на каждом чётном уровне
    <input type="search" placeholder="Поиск по названию или описанию" aria-label="Поиск манёвров"></header>
    <div class="maneuver-list"></div>
    <footer><button type="button">Отмена</button><button type="button">Сохранить</button></footer>`;
  document.body.append(dialog);
  const list = dialog.querySelector('.maneuver-list'), search = dialog.querySelector('input');
  let hero, draft, limit;
  const groups = new Map(), buttons = new Map();
  for (const m of catalog.list) {
    if (!groups.has(m.group)) {
      const section = document.createElement('section');
      const heading = document.createElement('h3');
      heading.textContent = m.group;
      section.append(heading);
      groups.set(m.group, section);
      list.append(section);
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = m.svg + '<span><b></b><small></small></span>';
    button.querySelector('b').textContent = m.name;
    button.querySelector('small').textContent = catalog.detail(m);
    button.addEventListener('click', () => {
      if (draft.has(m.id)) draft.delete(m.id);
      else if (limit === 1) draft = new Set([m.id]);
      else if (draft.size < limit) draft.add(m.id);
      render();
    });
    groups.get(m.group).append(button);
    buttons.set(m,button);
  }
  const normalize = value => value.toLowerCase().replaceAll('ё','е');
  function render() {
    dialog.querySelector('output').textContent = `Выбрано ${draft.size} из ${limit}`;
    if (limit > 1 && draft.size === limit) dialog.querySelector('output').textContent += ' · Снимите выбор, чтобы заменить манёвр';
    for (const [m,button] of buttons) {
      button.hidden = !normalize(m.group+' '+button.textContent).includes(normalize(search.value.trim()));
      button.disabled = limit > 1 && !draft.has(m.id) && draft.size >= limit;
      button.setAttribute('aria-pressed',String(draft.has(m.id)));
    }
    for (const section of groups.values()) section.hidden = !section.querySelector('button:not([hidden])');
  }
  search.addEventListener('input',render);
  dialog.querySelector('footer button').onclick = () => dialog.close();
  dialog.querySelector('footer button:last-child').onclick = () => {
    hero.maneuvers = [...draft];
    dialog.close();
  };
  window.ManeuverEditor = {
    open(mob,name) {
      hero = mob;
      draft = new Set(catalog.ids(hero));
      limit = catalog.limit(hero.progression?.level);
      dialog.querySelector('h2').textContent = `Маневры — ${name}`;
      search.value = '';
      render();
      dialog.showModal();
      list.scrollTop = 0;
    },
    close: () => dialog.close(),
    isOpen: () => dialog.open
  };
})();
