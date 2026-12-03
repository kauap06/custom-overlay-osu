/* =============================================================
   aether luminous - minimal 16:9 card (original by cyperdark)
   -------------------------------------------------------------
   Data source: tosu advanced websocket -> ws://<host>/websocket/v2
   Layout preview without osu!: open index.html?demo
   ============================================================= */
'use strict';

const HOST = window.location.host;
const ORIGIN = window.location.origin;
const DEMO = window.__DEMO__ === true || new URLSearchParams(window.location.search).has("demo");

const $ = (id) => document.getElementById(id);

const ui = {
  stage: $('stage'),
  card: $('card'),
  bg: $('bg'),
  pp: $('pp'),
  ppMax: $('ppMax'),
  pill: $('pill'),
  title: $('title'),
  titleInner: $('titleInner'),
  sub: $('sub'),
  artist: $('artist'),
  mapper: $('mapper'),
  subDot: $('subDot'),
  meta: $('meta'),
  mods: $('mods'),
  progress: $('progress'),
  h100: $('h100'),
  h50: $('h50'),
  h0: $('h0'),
  sb: $('sb')
};

/* one colour per mod, bright enough to sit on the dark chip */
const MOD_COLORS = {
  NF: '#7fe0a3', EZ: '#7fe0a3', TD: '#b6a6c9',
  HD: '#b98cff', HR: '#ff7a8a',
  SD: '#ff9a9a', PF: '#ff9a9a',
  DT: '#ffa64d', NC: '#ffa64d',
  HT: '#5fd3f2', DC: '#5fd3f2',
  FL: '#ffd94a',
  AT: '#c58cff', SO: '#c58cff',
  RX: '#b7e765', AP: '#b7e765',
  CL: '#f3a0c0', DA: '#e0a6ff', MR: '#5fe0d6',
  V2: '#8fb0ff', SV2: '#8fb0ff', BL: '#9aa8ff', CO: '#9aa8ff',
  WU: '#5fd3f2', WD: '#5fd3f2', AS: '#5fd3f2', AD: '#5fd3f2',
  TP: '#ffd94a', NS: '#b6a6c9',
  '1K': '#5fe0d6', '2K': '#5fe0d6', '3K': '#5fe0d6', '4K': '#5fe0d6',
  '5K': '#5fe0d6', '6K': '#5fe0d6', '7K': '#5fe0d6', '8K': '#5fe0d6',
  '9K': '#5fe0d6', '10K': '#5fe0d6',
  /* lazer ruleset mods */
  BR: '#8fd190', DF: '#7fc7ff', GR: '#8ce06a', TR: '#9aa8ff', WG: '#f3a0c0',
  RP: '#ff9a7a', SW: '#c58cff', SY: '#8fd190', BM: '#b6a6c9', ST: '#ff9a9a',
  TC: '#9aa8ff', RD: '#ffd94a', SR: '#ff7a8a', HO: '#b6a6c9', AC: '#ffd94a',
  IN: '#c58cff', CS: '#5fd3f2', MG: '#8ce06a', MU: '#b6a6c9', NS: '#b6a6c9'
};

/* stable colour for acronyms this list does not know yet */
function modColor(acronym) {
  if (MOD_COLORS[acronym]) return MOD_COLORS[acronym];
  let hash = 0;
  for (let i = 0; i < acronym.length; i += 1) hash = (hash * 31 + acronym.charCodeAt(i)) % 360;
  return hslToHex(hash, 0.5, 0.72);
}

/* only the fields the overlay actually renders */
const FILTERS = [
  { field: 'state', keys: ['name'] },
  { field: 'beatmap', keys: [
    'id', 'artist', 'artistUnicode', 'title', 'titleUnicode', 'mapper', 'version',
    { field: 'time', keys: ['live', 'mp3Length'] },
    { field: 'stats', keys: [
      'maxCombo',
      { field: 'stars', keys: ['total', 'live'] },
      { field: 'bpm', keys: ['realtime', 'common'] }
    ] }
  ] },
  { field: 'play', keys: [
    { field: 'mods', keys: ['name', 'rate', 'array'] },
    { field: 'hits', keys: ['300', '100', '50', '0', 'sliderBreaks'] },
    { field: 'combo', keys: ['current', 'max'] },
    { field: 'pp', keys: ['current'] }
  ] },
  { field: 'resultsScreen', keys: [
    'maxCombo',
    { field: 'hits', keys: ['300', '100', '50', '0', 'sliderBreaks'] },
    { field: 'pp', keys: ['current'] }
  ] },
  { field: 'performance', keys: [{ field: 'accuracy', keys: ['100'] }] },
  { field: 'directPath', keys: ['beatmapBackground'] },
  { field: 'files', keys: ['background'] },
  { field: 'folders', keys: ['songs'] }
];

const BLANK_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const STAR_PATH = "M10 1.7l2.42 5.3 5.75.66-4.28 3.9 1.17 5.68L10 14.4l-5.06 2.84 1.17-5.68L1.83 7.66l5.75-.66z";

const cache = {};

/* ---------- helpers ---------- */

function pick() {
  for (let i = 0; i < arguments.length; i += 1) {
    const value = arguments[i];
    if (value !== undefined && value !== null && String(value).trim() !== "") return String(value);
  }
  return "";
}

function setText(node, value) {
  const key = "text:" + node.id;
  if (cache[key] === value) return false;
  cache[key] = value;
  node.textContent = value;
  return true;
}

function show(node, visible) {
  node.classList.toggle("off", !visible);
}

function formatRate(rate) {
  return Math.abs(rate - 1) <= 0.001 ? "" : rate.toFixed(2).replace(/0+$/, "").replace(/\.$/, "") + "x";
}

/* ---------- colour ---------- */

function rgbToHex(r, g, b) {
  return "#" + [r, g, b]
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
    .join("");
}

function hslToHex(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

/* keep the sampled hue, but lift it to a bar-safe saturation and lightness */
function vivid(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d > 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return hslToHex(h, Math.min(0.82, Math.max(0.55, s)), Math.min(0.7, Math.max(0.56, l)));
}

/* dominant saturated colour of a 24x24 thumbnail, null when the canvas is tainted */
function accentFromImage(img) {
  try {
    const size = 24;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    let r = 0;
    let g = 0;
    let b = 0;
    let weight = 0;
    for (let i = 0; i < data.length; i += 4) {
      const R = data[i];
      const G = data[i + 1];
      const B = data[i + 2];
      const hi = Math.max(R, G, B);
      const lo = Math.min(R, G, B);
      const sat = hi === 0 ? 0 : (hi - lo) / hi;
      const lum = (hi + lo) / 510;
      const w = 0.06 + sat * 1.8 - Math.abs(lum - 0.62) * 1.2;
      if (w <= 0) continue;
      r += R * w;
      g += G * w;
      b += B * w;
      weight += w;
    }
    if (weight < 1) return null;
    return vivid(r / weight, g / weight, b / weight);
  } catch (error) {
    return null;
  }
}

/* stable pseudo-random hue per map, used when the artwork cannot be read */
function accentForId(mapId) {
  return hslToHex(((Number(mapId) || 7) * 137.508) % 360, 0.62, 0.64);
}

function applyAccent(color) {
  if (!color || cache.accent === color) return;
  cache.accent = color;
  ui.card.style.setProperty("--accent", color);
}

/* ---------- wallpaper ---------- */

function wallpaperUrl(path, folders) {
  if (!path) return "";
  if (/^(data:|https?:|file:)/i.test(path)) return path;
  const songs = (folders && folders.songs) || "";
  let relative = String(path);
  if (songs && relative.indexOf(songs) === 0) {
    relative = relative.slice(songs.length);
  }
  relative = relative.replace(/^[\\/]+/, "").replace(/\\/g, "/");
  const segments = relative.split("/").filter(Boolean).map(encodeURIComponent);
  if (!segments.length) return "";
  return ORIGIN + "/files/beatmap/" + segments.join("/");
}

function setWallpaper(url, fallback) {
  applyAccent(fallback);

  if (cache.wallpaper === url) return;
  cache.wallpaper = url;

  const img = ui.bg;
  const card = ui.card;

  img.onload = null;
  img.onerror = null;

  if (!url) {
    img.src = BLANK_PIXEL;
    card.classList.add("no-bg");
    return;
  }

  card.classList.remove("no-bg");

  img.onload = () => {
    const sampled = accentFromImage(img);
    if (sampled) applyAccent(sampled);
  };
  img.onerror = () => {
    img.onerror = null;
    img.src = BLANK_PIXEL;
    card.classList.add("no-bg");
  };

  img.src = url;
}

/* ---------- mods ---------- */

let modsSignature = "";

function renderMods(mods) {
  const list = (mods && Array.isArray(mods.array) ? mods.array : [])
    .map((mod) => (mod && mod.acronym ? String(mod.acronym).toUpperCase() : ""))
    .filter(Boolean);

  let acronyms = list.filter((acronym) => acronym !== "NM");

  if (acronyms.indexOf("NC") !== -1) {
    acronyms = acronyms.filter((acronym) => acronym !== "DT");
  }
  if (acronyms.indexOf("PF") !== -1) {
    acronyms = acronyms.filter((acronym) => acronym !== "SD");
  }

  const rate = mods && typeof mods.rate === "number" ? mods.rate : 1;
  const rateLabel = formatRate(rate);
  const signature = acronyms.join("+") + "|" + rateLabel;

  if (signature === modsSignature) return;
  modsSignature = signature;

  ui.mods.textContent = "";

  acronyms.forEach((acronym) => {
    const color = modColor(acronym);
    const chip = document.createElement("span");
    chip.className = "mod";
    chip.textContent = acronym;
    if (acronym.length > 2) chip.classList.add("long");
    chip.style.setProperty("--m", color);
    ui.mods.appendChild(chip);
  });

  if (rateLabel) {
    const chip = document.createElement("span");
    chip.className = "mod rate";
    chip.textContent = rateLabel;
    ui.mods.appendChild(chip);
  }
}

/* ---------- title auto-fit ---------- */

/* short names get big letters; long ones scroll like a sign instead of shrinking away */
const TITLE_MAX = 46;
const TITLE_MIN = 28.7;
const TITLE_MARQUEE = 36;
const TITLE_GAP = 65;
const TITLE_SPEED = 61;
const TITLE_REF = 100;

let titleCtx = null;
let titleFit = { text: null, width: 0, size: TITLE_MAX, marquee: false, css: "" };

function fitTitle(text) {
  const node = ui.title;
  if (!node) return TITLE_MAX;

  /* .card-info is the real column: the title itself shrinks to its text */
  const width = (node.parentElement || node).clientWidth;
  if (!width) return TITLE_MAX;

  if (text === titleFit.text && width === titleFit.width) {
    if (node.style.fontSize !== titleFit.css) applyTitle(titleFit);
    return titleFit.size;
  }

  if (!titleCtx) titleCtx = document.createElement("canvas").getContext("2d");
  titleCtx.font = "700 " + TITLE_REF + "px Poppins, sans-serif";

  const wide = titleCtx.measureText(text || "").width || 1;
  /* 0.99: canvas ignores the negative letter-spacing, so stay slightly conservative */
  let size = Math.min(TITLE_MAX, (TITLE_REF * (width - 2) * 0.99) / wide);
  /* below this the name gets too small to read on stream: scroll it instead */
  const marquee = size < TITLE_MIN;

  if (marquee) {
    size = TITLE_MARQUEE;
    const travel = (wide * size) / TITLE_REF + TITLE_GAP;
    node.style.setProperty("--dur", Math.max(9, travel / TITLE_SPEED).toFixed(1) + "s");
  }

  titleFit = { text: text, width: width, size: size, marquee: marquee, css: size.toFixed(2) + "px" };
  applyTitle(titleFit);
  return size;
}

function applyTitle(fit) {
  const node = ui.title;
  const inner = ui.titleInner;
  if (!node || !inner) return;

  node.style.fontSize = fit.css;
  node.classList.toggle("is-marquee", fit.marquee);

  /* drop the placeholder text node that ships in the markup */
  for (let i = inner.childNodes.length - 1; i >= 0; i--) {
    if (inner.childNodes[i].nodeType !== 1) inner.removeChild(inner.childNodes[i]);
  }

  /* the marquee needs two copies of the name so the loop has no visible jump */
  const copies = fit.marquee ? 2 : 1;
  while (inner.children.length > copies) inner.lastElementChild.remove();
  while (inner.children.length < copies) inner.appendChild(document.createElement("span"));

  const text = fit.text || "osu!";
  for (let i = 0; i < inner.children.length; i++) {
    if (inner.children[i].textContent !== text) inner.children[i].textContent = text;
  }
}

/* the first websocket frame can land before Poppins is ready: re-measure once it is */
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    titleFit.text = null;
  });
}
/* shrink a text row until it fits the card column */
function fitLine(node, minPx, maxPx) {
  if (!node) return;

  const avail = (node.parentElement || node).clientWidth;
  if (!avail) return;

  let size = maxPx;
  node.style.fontSize = size + "px";

  for (let pass = 0; pass < 6; pass++) {
    const wide = node.scrollWidth;
    if (wide <= avail || size <= minPx) break;
    size = Math.max(minPx, size * (avail / wide));
    node.style.fontSize = size.toFixed(2) + "px";
  }
}

/* ---------- meta line ---------- */

function metaPart(text, className) {
  const span = document.createElement("span");
  if (className) span.className = className;
  span.textContent = text;
  return span;
}

function starPart(value) {
  const span = document.createElement("span");
  span.className = "star";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "icon-star");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", STAR_PATH);
  svg.appendChild(path);

  span.appendChild(svg);
  span.appendChild(document.createTextNode(value));
  return span;
}

function renderMeta(parts) {
  const key = parts.map((part) => part.key).join("|");
  if (cache.meta === key) return;
  cache.meta = key;

  ui.meta.textContent = "";

  parts.forEach((part, index) => {
    if (index > 0) {
      const sep = document.createElement("span");
      sep.className = "sep";
      sep.textContent = "\u00b7";
      ui.meta.appendChild(sep);
    }
    ui.meta.appendChild(part.node);
  });
}

/* ---------- render ---------- */

function render(data) {
  const state = (data && data.state && data.state.name) || "";
  const map = (data && data.beatmap) || {};
  const play = data && data.play;
  const results = data && data.resultsScreen;

  const playing = state === "play" || state === "gameplay";
  const atResults =
    state === "resultScreen" ||
    state === "rankingVs" ||
    state === "rankingTagCoop" ||
    state === "rankingTeam";

  ui.stage.classList.toggle("is-playing", playing);
  ui.stage.classList.toggle("is-results", atResults);
  ui.stage.classList.toggle("is-idle", !map.id);

  /* wallpaper + progress colour */
  const background =
    wallpaperUrl((data && data.directPath && data.directPath.beatmapBackground) || "", data && data.folders) ||
    wallpaperUrl((data && data.files && data.files.background) || "", data && data.folders);
  setWallpaper(background, DEMO ? "#a06bff" : accentForId(map.id));

  /* song info: the normal (romanised) metadata first, the original only as fallback */
  const title = pick(map.title, map.titleUnicode);
  const artist = pick(map.artist, map.artistUnicode);
  const mapper = pick(map.mapper);

  const titleSize = fitTitle(title || "osu!");
  setText(ui.artist, artist);
  setText(ui.mapper, mapper ? "mapped by " + mapper : "");
  show(ui.sub, Boolean(artist || mapper));
  show(ui.subDot, Boolean(artist && mapper));
  /* long titles shrink the whole block so the hierarchy never flips */
  const subMax = titleSize < 28.7 ? Math.max(16.7, titleSize - 1) : 25.7;
  fitLine(ui.sub, 15.4, subMax);

  /* difficulty / stars / bpm / id */
  const version = pick(map.version);
  const stars = Number(
    (map.stats && map.stats.stars && (map.stats.stars.total || map.stats.stars.live)) || 0
  );
  const bpm = Number(
    (map.stats && map.stats.bpm && (map.stats.bpm.realtime || map.stats.bpm.common)) || 0
  );
  const mapId = Number(map.id || 0);

  const parts = [];
  if (version) parts.push({ key: "v" + version, node: metaPart("[" + version + "]") });
  if (stars > 0) parts.push({ key: "s" + stars, node: starPart(stars.toFixed(2)) });
  if (bpm > 0) parts.push({ key: "b" + Math.round(bpm), node: metaPart(Math.round(bpm) + " BPM") });
  if (mapId > 0) parts.push({ key: "i" + mapId, node: metaPart("#" + mapId) });

  renderMeta(parts);
  show(ui.meta, parts.length > 0);
  if (parts.length > 0) fitLine(ui.meta, 12.9, Math.min(18.7, subMax - 1.75));

  /* pp: current / maximum */
  const maxPp = Number(data && data.performance && data.performance.accuracy && data.performance.accuracy["100"]) || 0;
  let currentPp = 0;

  if (playing) {
    currentPp = Number(play && play.pp && play.pp.current) || 0;
  } else if (atResults) {
    currentPp = Number(results && results.pp && results.pp.current) || 0;
  }

  setText(ui.pp, currentPp > 0 ? String(Math.round(currentPp)) : "--");
  setText(ui.ppMax, maxPp > 0 ? String(Math.round(maxPp)) : "--");
  /* outside gameplay there is no current pp: show the map maximum alone */
  if (ui.pill) {
    const hasPp = maxPp > 0 || currentPp > 0;
    ui.pill.classList.toggle("off", !hasPp);
    ui.pill.classList.toggle("is-max", hasPp && currentPp <= 0);
  }

  /* progress */
  const live = Number(map.time && map.time.live) || 0;
  const length = Number(map.time && map.time.mp3Length) || 0;
  const percent = length > 0 ? Math.max(0, Math.min(100, (live / length) * 100)) : 0;
  ui.progress.style.width = percent.toFixed(1) + "%";

  /* hit results */
  const hits = playing ? (play && play.hits) : atResults ? (results && results.hits) : null;

  if (hits) {
    [["100", ui.h100], ["50", ui.h50], ["0", ui.h0], ["sliderBreaks", ui.sb]].forEach(([key, node]) => {
      setText(node, String(Number(hits[key]) || 0));
    });
  }

  /* mods */
  renderMods(play && play.mods);
}

/* ---------- connection ---------- */

function connect() {
  const protocol = window.location.protocol === "https:" ? "wss://" : "ws://";
  const socket = new ReconnectingWebSocket(protocol + HOST + "/websocket/v2");

  socket.onopen = () => {
    try {
      socket.send("applyFilters:" + JSON.stringify(FILTERS));
    } catch (error) {
      /* keep the full payload if the server rejects the filter */
    }
  };

  socket.onmessage = (event) => {
    let data;
    try {
      data = JSON.parse(event.data);
    } catch (error) {
      return;
    }
    if (!data || data.error) return;
    render(data);
  };
}

/* ---------- demo ---------- */

/* painted on a canvas so the demo artwork can be colour-sampled too */
function demoWallpaper() {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");

  const base = ctx.createLinearGradient(0, 0, 640, 360);
  base.addColorStop(0, "#2a1550");
  base.addColorStop(0.55, "#55307f");
  base.addColorStop(1, "#1b2a5e");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 640, 360);

  const warm = ctx.createRadialGradient(470, 110, 8, 470, 110, 250);
  warm.addColorStop(0, "rgba(198, 150, 255, 0.55)");
  warm.addColorStop(1, "rgba(198, 150, 255, 0)");
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, 640, 360);

  const cool = ctx.createRadialGradient(110, 310, 8, 110, 310, 230);
  cool.addColorStop(0, "rgba(70, 130, 225, 0.45)");
  cool.addColorStop(1, "rgba(70, 130, 225, 0)");
  ctx.fillStyle = cool;
  ctx.fillRect(0, 0, 640, 360);

  return canvas.toDataURL("image/jpeg", 0.9);
}

function runDemo() {
  const demo = {
    state: { name: "play" },
    play: {
      hits: { "300": 561, "100": 2, "50": 0, "0": 0, sliderBreaks: 1 },
      combo: { current: 187, max: 187 },
      mods: { name: "HDDT", rate: 1.45, array: [{ acronym: "HD" }, { acronym: "DT" }] },
      pp: { current: 470 }
    },
    beatmap: {
      id: 806325,
      artist: "Fycho",
      title: "Yotsuya-san ni Yoroshiku",
      mapper: "Kowari",
      version: "Despair",
      time: { live: 52000, mp3Length: 214000 },
      stats: { maxCombo: 412, stars: { total: 6.42 }, bpm: { realtime: 180, common: 180 } }
    },
    performance: { accuracy: { "100": 612 } },
    directPath: { beatmapBackground: demoWallpaper() },
    folders: { songs: "" }
  };

  let tick = 0;

  const step = () => {
    tick += 1;
    demo.beatmap.time.live = (demo.beatmap.time.live + 900) % demo.beatmap.time.mp3Length;
    demo.play.pp.current = 470 + Math.sin(tick / 12) * 26;
    if (tick % 4 === 0) {
      demo.play.hits["300"] += 1;
      demo.play.combo.current += 1;
      demo.play.combo.max = Math.max(demo.play.combo.max, demo.play.combo.current);
    }
    if (tick % 53 === 0) demo.play.hits["100"] += 1;
    if (tick % 197 === 0) demo.play.hits.sliderBreaks += 1;
    if (tick % 131 === 0) {
      demo.play.hits["0"] += 1;
      demo.play.combo.current = 0;
    }
    render(demo);
  };

  step();
  setInterval(step, 120);
}

if (DEMO) {
  runDemo();
} else {
  connect();
}
