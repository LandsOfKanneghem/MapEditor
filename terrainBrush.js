(function (root) {
  'use strict';

  // Clip at the map edge without moving the brush's anchor to another tile.
  function bounds(x, y, size, columns, rows) {
    const offset = size === 3 ? 1 : 0;
    const left = Math.max(0, x - offset), top = Math.max(0, y - offset);
    const right = Math.min(columns, x - offset + size), bottom = Math.min(rows, y - offset + size);
    return { x: left, y: top, width: right - left, height: bottom - top };
  }

  const api = Object.freeze({ bounds });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TerrainBrush = api;
})(typeof window === 'undefined' ? globalThis : window);
