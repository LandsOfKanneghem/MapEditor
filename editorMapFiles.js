// Editor-only map selection. Native handles stay in this browser's IndexedDB.
(() => {
  'use strict';
  const READ = { mode: 'read' };

  async function storage(value) {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('kanneghem-map-folders', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('folders');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('folders', value === undefined ? 'readonly' : 'readwrite');
        const store = tx.objectStore('folders');
        const selected = value === undefined ? store.get('editor-selection') : store.put(value, 'editor-selection');
        const legacy = value === undefined ? store.get('editor') : store.put(value.folder ?? null, 'editor');
        tx.oncomplete = () => resolve(value === undefined ? selected.result ?? { folder: legacy.result } : true);
        tx.onerror = tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  }

  async function scan(folder, prefix = '') {
    const files = [];
    for await (const [name, entry] of folder.entries()) {
      if (entry.kind === 'directory') files.push(...await scan(entry, `${prefix}${name}/`));
      else if (/\.json$/i.test(name)) files.push({ path: prefix + name, name, file: entry, directory: folder });
    }
    return files.sort((a, b) => a.path.localeCompare(b.path, 'ru', { numeric: true, sensitivity: 'base' }));
  }

  function makeDialog(id, title, contents) {
    const dialog = document.createElement('dialog');
    dialog.id = id;
    dialog.className = 'editor-file-dialog';
    dialog.setAttribute('aria-labelledby', `${id}-title`);
    dialog.innerHTML = `<header><h2 id="${id}-title">${title}</h2><button type="button" class="file-dialog-close" aria-label="Закрыть">×</button></header>${contents}`;
    dialog.querySelector('.file-dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      const box = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
    });
    // Keep map shortcuts (Delete, facing arrows) away from modal controls.
    dialog.addEventListener('keydown', event => event.stopPropagation());
    document.body.appendChild(dialog);
    return dialog;
  }

  window.EditorMapFiles = {
    create({ loadButton, isBusy, beforeOpen = () => {}, notify = () => {} }) {
      const dialog = makeDialog('map-selection-dialog', 'Выбор карты',
        '<form><div class="file-dialog-row">'
        + '<button type="button" id="choose-map-folder">Выбрать папку</button>'
        + '<select id="map-library-select" aria-label="Выбрать карту" disabled><option value="">Выбрать карту</option></select>'
        + '<button type="submit" id="remember-map-selection" disabled>Сохранить</button></div>'
        + '<p id="map-selection-status" role="status" aria-live="polite"></p></form>'
        + '<input type="file" id="map-folder-input" webkitdirectory multiple hidden>');
      const choose = dialog.querySelector('#choose-map-folder'), select = dialog.querySelector('select');
      const commit = dialog.querySelector('#remember-map-selection'), input = dialog.querySelector('input');
      const status = dialog.querySelector('[role="status"]');
      let native = typeof window.showDirectoryPicker === 'function';
      let selected = {}, draft = {}, files = [], busy = false, generation = 0;
      const updateTitle = () => {
        loadButton.title = selected.path ? `Загрузить карту: ${selected.path}` : 'Загрузить карту — сначала выберите файл';
        loadButton.setAttribute('aria-description', selected.path ?? 'Карта пока не выбрана');
      };
      const controls = () => {
        choose.disabled = busy;
        select.disabled = busy || !files.length;
        commit.disabled = busy || (!files.some(file => file.path === select.value) && !(draft.folder && !files.length));
      };
      const list = (items, path) => {
        files = items;
        select.replaceChildren(new Option(files.length ? 'Выбрать карту' : 'Нет JSON-карт', ''));
        for (const file of files) select.add(new Option(file.path, file.path));
        if (files.some(file => file.path === path)) select.value = path;
        controls();
      };
      const message = error => error.name === 'NotAllowedError'
        ? 'Нужен доступ к папке с картами. Выберите папку повторно.'
        : error.name === 'NotFoundError' ? 'Файл или папка не найдены. Выберите другую карту.'
          : `Не удалось открыть папку: ${error.message}`;
      const persist = () => storage({ folder: selected.folder ?? null, file: selected.file ?? null,
        directory: selected.directory ?? null, path: selected.path ?? '', name: selected.name ?? '', folderName: selected.folderName ?? '' });
      const ready = (async () => {
        try { selected = await storage() ?? {}; } catch { /* Session selection still works without IndexedDB. */ }
        updateTitle();
      })();

      async function open() {
        if (isBusy() || dialog.open) return;
        beforeOpen();
        dialog.showModal();
        const version = ++generation;
        busy = true; controls(); status.textContent = 'Загрузка списка карт…';
        await ready;
        if (version !== generation || !dialog.open) return;
        draft = { ...selected };
        let items = selected.path && (selected.file || selected.snapshot) ? [selected] : [];
        try {
          if (draft.folder && await draft.folder.queryPermission(READ) === 'granted') {
            items = await scan(draft.folder);
          }
          if (version !== generation || !dialog.open) return;
          list(items, selected.path);
          status.textContent = draft.folder?.name ?? draft.folderName ?? 'Выберите папку с JSON-картами.';
          if (!items.length && selected.path) status.textContent = `Выберите папку повторно. Запомнена карта: ${selected.path}`;
        } catch (error) {
          if (version === generation) { list(items, selected.path); status.textContent = message(error); }
        } finally {
          if (version === generation) { busy = false; controls(); (files.length ? select : choose).focus(); }
        }
      }

      choose.addEventListener('click', async () => {
        if (busy) return;
        if (!native) { input.value = ''; input.click(); return; }
        const version = ++generation;
        busy = true; controls();
        try {
          const startIn = draft.folder ?? draft.file;
          const folder = await window.showDirectoryPicker({ id: 'kanneghem-maps', ...READ, ...(startIn ? { startIn } : {}) });
          status.textContent = `Поиск карт: ${folder.name}…`;
          const items = await scan(folder);
          if (version !== generation || !dialog.open) return;
          draft = { folder, folderName: folder.name };
          list(items, selected.path);
          status.textContent = folder.name;
        } catch (error) {
          if (version !== generation) return;
          if (['SecurityError', 'NotSupportedError'].includes(error.name)) {
            native = false;
            status.textContent = 'Выберите папку ещё раз с помощью обычного диалога браузера.';
          } else if (error.name !== 'AbortError') status.textContent = message(error);
        } finally {
          if (version === generation) { busy = false; controls(); (files.length ? select : choose).focus(); }
        }
      });
      input.addEventListener('change', () => {
        if (!input.files.length || !dialog.open) return;
        const entries = Array.from(input.files);
        draft = { folderName: entries[0].webkitRelativePath.split('/')[0] };
        list(entries.filter(file => /\.json$/i.test(file.name)).map(file => ({
          path: file.webkitRelativePath.split('/').slice(1).join('/') || file.name, name: file.name, snapshot: file
        })).sort((a, b) => a.path.localeCompare(b.path, 'ru', { numeric: true })), selected.path);
        status.textContent = `${draft.folderName} · Доступ к файлам действует в этой вкладке.`;
        input.value = '';
        if (files.length) select.focus();
      });
      select.addEventListener('change', controls);
      dialog.querySelector('form').addEventListener('submit', async event => {
        event.preventDefault();
        if (busy) return;
        const file = files.find(file => file.path === select.value);
        if (!file && !(draft.folder && !files.length)) return;
        selected = file ? { ...draft, ...file } : { folder: draft.folder, folderName: draft.folder.name,
          directory: draft.folder, path: '', name: '' };
        busy = true; controls(); updateTitle();
        let persisted = true;
        try { await persist(); } catch { persisted = false; }
        busy = false;
        dialog.close();
        const chosen = selected.path ? `Выбрана карта: ${selected.path}. Нажмите «Загрузить карту».`
          : `Выбрана папка: ${selected.folder.name}. Новую карту можно сохранить в неё.`;
        notify(`${chosen}${!persisted || selected.snapshot ? ' После обновления страницы выберите папку повторно.' : ''}`);
      });
      dialog.addEventListener('close', () => { generation++; busy = false; });

      const saveDialog = makeDialog('map-save-dialog', 'Сохранить карту',
        '<form><label for="map-save-name">Имя файла</label><div class="file-dialog-row">'
        + '<input id="map-save-name" type="text" autocomplete="off" required maxlength="255">'
        + '<button type="submit">Сохранить</button></div>'
        + '<p role="status">Браузер скачает файл. Папка сохранения зависит от настроек браузера.</p></form>');
      const nameInput = saveDialog.querySelector('input'), nameStatus = saveDialog.querySelector('[role="status"]');
      saveDialog.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        let name = nameInput.value.trim();
        if (!name || /^[.]+$/.test(name) || /[/\\\x00-\x1f]/.test(name)) {
          nameStatus.textContent = 'Введите имя файла без пути к папке.';
          nameInput.focus(); return;
        }
        if (!/\.json$/i.test(name)) name += '.json';
        nameInput.value = name;
        saveDialog.close('save');
      });

      return {
        ready, open,
        hasSelection: () => Boolean(selected.file || selected.snapshot),
        async readSelected() {
          await ready;
          if (selected.file) {
            if (await selected.file.queryPermission(READ) !== 'granted' && await selected.file.requestPermission(READ) !== 'granted') {
              throw new DOMException('Нужен доступ к выбранной карте. Откройте выбор карты и разрешите доступ к папке.', 'NotAllowedError');
            }
            return { file: await selected.file.getFile(), handle: selected.file };
          }
          return selected.snapshot ? { file: selected.snapshot, handle: null } : null;
        },
        saveOptions(name, currentFile) {
          const directory = selected.directory ?? selected.folder ?? currentFile ?? selected.file;
          return { id: 'kanneghem-maps', suggestedName: name, ...(directory ? { startIn: directory } : {}),
            types: [{ description: 'Карта JSON', accept: { 'application/json': ['.json'] } }] };
        },
        async rememberSavedFile(file) {
          let path = file.name, directory = null, folder = selected.folder;
          try {
            const parts = folder && await folder.resolve(file);
            if (parts) {
              path = parts.join('/'); directory = folder;
              for (const part of parts.slice(0, -1)) directory = await directory.getDirectoryHandle(part);
            } else folder = null;
          } catch { folder = null; }
          // A Save As outside the chosen folder must not collide with a same-named
          // file inside it. The native file handle remains the exact selected file.
          selected = { folder, folderName: folder?.name ?? '', file, directory, path, name: file.name };
          updateTitle();
          try { await persist(); } catch { /* Saving the map does not depend on browser storage. */ }
        },
        downloadName(suggested) {
          nameInput.value = suggested;
          nameStatus.textContent = 'Браузер скачает файл. Папка сохранения зависит от настроек браузера.';
          saveDialog.returnValue = '';
          saveDialog.showModal(); nameInput.select();
          return new Promise(resolve => saveDialog.addEventListener('close', () => resolve(saveDialog.returnValue === 'save' ? nameInput.value : null), { once: true }));
        }
      };
    }
  };
})();
