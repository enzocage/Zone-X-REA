// SVGs use the same terminals and stroke weight on small screens.
const shapes = {
  gem: `<g stroke="#ffda59" stroke-width="1.15" stroke-linejoin="round">
    <path d="M12 1 4.5 7v9L12 23l7.5-7V7Z" fill="#ffb400"/>
    <path d="M12 1 9 8v7l3 8 3-8V8Z" fill="#ffe767"/>
    <path d="m4.5 7 4.5 1h6l4.5-1M4.5 16 9 15h6l4.5 1"/>
    <path d="M12 1 9 8 4.5 7ZM9 15l3 8-7.5-7Z" fill="#fff49e"/>
    <path d="m12 23 3-8 4.5 1ZM15 8l4.5-1v9L15 15Z" fill="#fc7c09"/></g>`,
  moves: '<path d="M4 20h9M4 14h16M4 8h9M16 4l4 4-4 4" />',
  steps: '<g stroke-width="1.8" transform="rotate(18 12 12)"><path d="M4 14C2 8 4 5 6 5c2.6 0 3 4 2.8 6.7L8.6 14H4ZM4.7 17h4v1.5a2 2 0 0 1-4 0zM15 10c-.6-4 0-8.5 2.6-8.5 2.4 0 4 4 2.3 8.5H15Zm0 3h4.5v1.7a2.25 2.25 0 0 1-4.5 0z"/></g>',
  timer: '<circle cx="12" cy="14" r="8.2"/><path d="M9 2h6m-3 0v3m6 3 2-2m-8 8 3-4"/>',
  sound: '<path d="M11 4 6 8H3v8h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  muted: '<path d="M11 4 6 8H3v8h3l5 4zM16 9l6 6m-6 0 6-6"/>',
  full: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  shrink: '<path d="M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6"/>',
  pause: '<rect x="5.5" y="4" width="4.4" height="16" rx="1" stroke="none" fill="currentColor"/><rect x="14" y="4" width="4.4" height="16" rx="1" stroke="none" fill="currentColor"/>',
  undo: '<path d="M9 5 3 11l6 6M4 11h10c5 0 7 3 7 8"/>',
  reset: '<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
  bulb: '<path d="M9 18h6m-5 3h4M9 15c0-2-3.5-2.7-3.5-7A6.5 6.5 0 0 1 18.5 8C18.5 12 15 13 15 15Z"/><path d="M12 15v-4l-2-2m2 2 2-2"/>',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v8M5 10h14"/><path fill="currentColor" d="M12 3v7H6V7l2-3z"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  left: '<path d="M8 5 3 10l5 5M3 10h11c4 0 7 2 7 5s-3 5-7 5h-3"/>',
  rotate: '<path d="m8 7-5 5 5 4M3 12c.5-4 6-6 11-5s8 4 7 7-6 4-9 3.5"/>',
  right: '<g transform="translate(24 0) scale(-1 1)"><path d="m8 7-5 5 5 4M3 12c.5-4 6-6 11-5s8 4 7 7-6 4-9 3.5"/></g>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  play: '<path fill="currentColor" d="M6 4v16l13-8Z"/>',
  close: '<path d="m5 5 14 14m-14 0L19 5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M10 9a2.5 2.5 0 1 1 4 2c-1.6 1-2 1.5-2 2.5m0 3v.2"/>',
  scan: '<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/><path d="m12 7 5 5-5 5-5-5Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  target: '<path d="m12 2 10 10-10 10L2 12Z"/><path d="m12 8 4 4-4 4-4-4Z" fill="currentColor" stroke="none"/>',
  upload: '<path d="M3 16v4h18v-4M7 9l5-5 5 5M12 4v12"/>',
  help: '<path d="M4 3h16v18H4zM8 8h8M8 12h5M8 16h6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  wait: '<path d="M5 3h14M5 21h14M7 3v4l10 10v4M17 3v4L7 17v4"/>',
  key: '<circle cx="8" cy="9" r="5"/><path d="m12 12 9 9m-3-3 2-2m-5-1 2-2"/>',
  dock: '<ellipse cx="12" cy="12" rx="10" ry="7"/><ellipse cx="12" cy="12" rx="5" ry="3"/>',
  shapes: '<circle cx="7" cy="7" r="4"/><path d="M13 11l4-8 4 8ZM4 14h7v7H4Zm10 0h7a7 7 0 0 1-7 7z"/>',
  ship: '<path d="M10 15 5 14l-2-2 5-2C12 4 17 2 22 2c0 5-2 10-8 14l-2 5-2-2z"/><circle cx="15" cy="9" r="2"/><path d="M7 17l-4 4m3-5-3 1m5 1-1 3"/>',
  soundwave: '<path d="M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4"/>',
  expand: '<path d="M8 16 20 4M10 4h10v10M5 8H3v13h13v-2"/>',
};
export function icon(name, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
}
export function populateIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach(node => {
    node.innerHTML = icon(node.dataset.icon, node.dataset.size || 22);
  });
}
