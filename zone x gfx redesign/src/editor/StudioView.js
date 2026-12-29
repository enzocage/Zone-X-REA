import { STRIDE } from "./Puzzle.js";

// Compact symbols keep the map readable at 62 columns. Palette and board use the same atlas.
const ICONS = {
  0: ["Boden", "#688096", "M6 6h12v12H6z"],
  1: ["Wand", "#afc3d9", "M3 5h18v14H3z M3 12h18 M9 5v7 M15 12v7"],
  2: ["Warp L", "#c69bff", "M15 3H7v18h8"],
  3: ["Warp R", "#c69bff", "M9 3h8v18H9"],
  4: ["Key", "#ffd468", "M11 13a5 5 0 1 1 2-2l8 8-2 2-3-3-2 2-2-2 2-2z"],
  5: ["Kapsel", "#65dcf4", "M5 11l6-6a6 6 0 0 1 8 8l-6 6a6 6 0 0 1-8-8 M8 8l8 8"],
  6: ["Kern", "#baff5a", "M12 2l9 10-9 10-9-10z M12 9l2 3-2 3-2-3z"],
  7: ["Tür", "#ffbe68", "M6 21V4h12v17 M9 12h2"],
  8: ["Warp", "#c79bff", "M12 2a10 10 0 1 1-9 6 M8 8a6 6 0 1 1 0 8 M12 11v2"],
  9: ["Schloss", "#ffd468", "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3"],
  10: ["L1 A", "#ff7478", "M4 3v18 M20 3v18 M4 12h16"],
  11: ["Start", "#5ef1dd", "M5 3l16 9-16 9z"],
  13: ["L1 B", "#ff7478", "M4 3v18 M20 3v18 M4 12h4 M16 12h4"],
  14: ["L2 A", "#ffa284", "M4 3v18 M20 3v18 M4 9h16 M4 15h16"],
  15: ["L2 B", "#ffa284", "M4 3v18 M20 3v18 M4 9h5 M4 15h5 M15 9h5 M15 15h5"],
  16: ["Tank", "#58caff", "M5 5q7-4 14 0v14q-7 4-14 0z M5 6q7 4 14 0 M5 16q7 4 14 0"],
  17: ["Matte", "#f3acff", "M2 12l10-7 10 7-10 7z M8 8l10 7 M6 16l10-7"],
  19: ["Zeit", "#7bdcfa", "M12 4a9 9 0 1 0 .1 0 M12 8v5l4 2 M10 1h4"],
  20: ["Bonus", "#9ad7ff", "M8 8a4.5 4.5 0 1 1 6 4q-2 1-2 4 M12 20v1"],
  21: ["Spaten", "#ff9c5e", "M5 4l4 4-2 2-4-4z M8 9l6 6 M10 17l7-7 4 5v6h-6z"],
  22: ["Ziel", "#ff82c0", "M12 3H4v18h8 M9 12h12 M16 7l5 5-5 5"],
  23: ["Feld", "#f3acff", "M14 2L5 14h6l-1 8 9-13h-6z"],
  24: ["Gefahr", "#ff727e", "M7 17a8 8 0 1 1 10 0v4H7z M9 10v2 M15 10v2 M12 18v3"],
  25: ["Erde", "#ff9c5e", "M3 5h18v14H3z M10 5l4 5-5 3 4 6"],
  26: ["Droid", "#fa767f", "M4 8h16v12H4z M12 3v5 M9 12v3 M15 12v3"],
  27: ["Turbo", "#ff525e", "M7 8h14v12H7z M14 3v5 M11 12v3 M17 12v3 M2 11h2 M1 16h3"],
};

const studioPaths = new Map();
function symbol(ctx, t, x, y, size, highlight = false) {
  const [, color, path] = ICONS[t] || ICONS[20];
  if (!studioPaths.has(path)) studioPaths.set(path, new Path2D(path));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.lineWidth = 2.2;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  if (highlight) {
    ctx.fillStyle = color + "25";
    ctx.fillRect(0, 0, 24, 24);
  }
  if (t === 6 || t === 11) {
    ctx.fillStyle = color;
    ctx.fill(studioPaths.get(path), "evenodd");
    ctx.strokeStyle = "#16222b";
    ctx.lineWidth = 0.7;
  }
  ctx.stroke(studioPaths.get(path));
  ctx.restore();
}

export function paintBoard(canvas, puzzle, state, route = [], mini = false) {
  const { width: w, height: h } = puzzle;
  const u = mini ? 8 : 40;
  if (canvas.width !== w * u) canvas.width = w * u;
  if (canvas.height !== h * u) canvas.height = h * u;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#101823";
  ctx.fillRect(0, 0, w * u, h * u);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * STRIDE + x,
        t = puzzle.tile(state, i);
      const a = x * u,
        b = y * u;
      if (t === 1) {
        ctx.fillStyle = mini ? "#44566c" : "#37485d";
        ctx.fillRect(a + 1, b + 1, u - 2, u - 2);
        if (!mini) {
          ctx.fillStyle = "#50647c";
          ctx.fillRect(a + 1, b + 1, u - 2, 3);
          ctx.fillStyle = "#283748";
          ctx.fillRect(a + 1, b + u - 5, u - 2, 4);
        }
      } else {
        ctx.strokeStyle = "#1d2938";
        ctx.strokeRect(a, b, u, u);
        if (!t) continue;
        if (mini) {
          ctx.fillStyle = ICONS[t]?.[1] || "#fff";
          ctx.fillRect(a, b, u, u);
        } else {
          if (puzzle.timed && [10, 13, 14, 15].includes(t)) {
            ctx.fillStyle = puzzle.open(t, state.phase) ? "#55ef94" : "#ff4455";
            ctx.fillRect(a + 3, b + u - 5, u - 6, 4);
          }
          symbol(ctx, t, a + 2, b + 2, u - 4, true);
        }
      }
    }
  if (route.length) {
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#c1fc6dc4";
    ctx.lineJoin = "round";
    ctx.beginPath();
    let last = -1000;
    for (const { pos } of route) {
      const d = Math.abs(last - pos);
      ctx[d === 1 || d === STRIDE ? "lineTo" : "moveTo"](
        ((pos % STRIDE) + 0.5) * u,
        (Math.floor(pos / STRIDE) + 0.5) * u,
      );
      last = pos;
    }
    ctx.stroke();
  }
  if (!mini) {
    const x = ((state.pos % STRIDE) + 0.5) * u,
      y = (Math.floor(state.pos / STRIDE) + 0.5) * u;
    ctx.strokeStyle = state.load ? "#bcf75e" : "#5ef1dd";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - u / 2 + 1, y - u / 2 + 1, u - 2, u - 2);
    if (state !== puzzle.start) {
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
}

export function paintPalette(element, entries, select) {
  for (const item of entries) {
    const btn = document.createElement("button"),
      icon = document.createElement("canvas");
    icon.width = icon.height = 48;
    symbol(icon.getContext("2d"), item.id, 0, 0, 48);
    btn.title = item.label;
    btn.dataset.tile = item.id;
    btn.append(icon, ICONS[item.id][0]);
    btn.onclick = () => select(item);
    element.append(btn);
  }
}
