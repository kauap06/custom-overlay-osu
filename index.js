/* =============================================================
   aether-minimal - flat performance plate for tosu
   -------------------------------------------------------------
   Data: tosu advanced websocket v2 -> ws://<host>/websocket/v2
   Demo: open index.html?demo (or ?demo=ss|s|a|b|c|d|idle)
   ============================================================= */
'use strict';

const HOST = window.location.host;
const QUERY = new URLSearchParams(window.location.search);
const DEMO = QUERY.has("demo") || window.location.protocol === "file:";

const $ = (id) => document.getElementById(id);

const ui = {
  overlay: $("overlay"),
  total: $("totalPp"),
  maxPp: $("maxPp"),
  hero: $("currentPp"),
  mods: $("mods"),
  rankWrap: $("rankWrap"),
  rank: $("rank"),
  progress: $("progress"),
  wash: $("wash"),
  judges: {}
};

/* ---------- miss feedback ----------
   every miss is one red. nothing is counted here -- every miss and every slider break is written
   to the judgement row on the update that carries it, pulsed or not -- and the fade is only read
   off the miss total the game reports.

   no cooldown and no queue: one fade at a time, and a miss that lands while the red is still on
   screen restarts the curve from zero. nothing waits, nothing stacks, nothing is dropped. */

const MISS_FADE_MS = 370;  /* a fallback only: the stylesheet owns the real length */

const miss = {
  run: 0,            /* which fade is on screen, so a late callback cannot finish a newer one */
  active: false,
  start: 0,
  endAt: 0,
  cancel: null,      /* cancels this fade's frame loop and its backstop at once */
  prevHits: null,
  duration: MISS_FADE_MS,
  inMs: 70,
  holdMs: 60
};

/* whether a red is on screen, read off the clock and never off a callback: the wash is cleared
   even if frames stop arriving (a hidden or occluded tosu window stops the frame callback, and the
   plate must not stay stuck mid-fade because of it) */
function missBusy() {
  return performance.now() < miss.endAt;
}

/* 0 -> 1 over the rise, held flat, then back to 0 in the longer fall, all in wall time */
function missCurve(elapsed) {
  const rise = miss.inMs;
  const apex = rise + miss.holdMs;
  const fall = Math.max(1, miss.duration - apex);
  if (elapsed <= rise) return rise > 0 ? Math.min(1, elapsed / rise) : 1;
  if (elapsed <= apex) return 1;
  return Math.max(0, 1 - (elapsed - apex) / fall);
}

function missPaint(value) {
  const v = value <= 0 ? 0 : value >= 1 ? 1 : value;
  const text = v === 0 ? "0" : v === 1 ? "1" : v.toFixed(3);
  if (ui.wash.style.opacity !== text) ui.wash.style.opacity = text;
  ui.overlay.style.setProperty("--miss-ink-mix", text);
}

const dropFrame = typeof window.cancelAnimationFrame === "function"
  ? window.cancelAnimationFrame.bind(window)
  : (id) => window.clearTimeout(id);

function missStopFade() {
  if (miss.cancel) miss.cancel();
  miss.cancel = null;
}

/* the only animation on the plate: one instance at a time, driven by the clock. a new miss takes
   the screen from a fade still running; a timer backstops the frame loop, so the red always leaves
   the screen even when no frame ever comes */
function missStartFade() {
  missStopFade();
  const run = (miss.run += 1);
  miss.active = true;
  miss.start = performance.now();
  miss.endAt = miss.start + miss.duration;
  missPaint(0);

  let frame = 0;
  const timer = window.setTimeout(() => missFinish(run), miss.duration + 24);
  miss.cancel = () => {
    if (frame) dropFrame(frame);
    window.clearTimeout(timer);
  };

  const step = () => {
    frame = 0;
    if (run !== miss.run) return;
    const elapsed = performance.now() - miss.start;
    if (elapsed >= miss.duration) {
      missFinish(run);
      return;
    }
    missPaint(missCurve(elapsed));
    if (typeof window.requestAnimationFrame === "function") frame = window.requestAnimationFrame(step);
  };

  if (typeof window.requestAnimationFrame === "function") frame = window.requestAnimationFrame(step);
}

/* idempotent: the frame loop, the backstop and the telemetry all call it, and only the first one
   counts. a late callback from an older fade is ignored, so it can never finish a newer one */
function missFinish(run) {
  if (!miss.active) return;
  if (run !== undefined && run !== miss.run) return;
  missStopFade();
  miss.run += 1;
  miss.active = false;
  miss.endAt = 0;
  missPaint(0);
}

/* the one place a red starts. no cooldown and no queue: a miss that lands while the red is still
   on screen simply restarts the curve from zero */
function missTrigger() {
  missStartFade();
}

function missReset() {
  missStopFade();
  miss.run += 1;
  miss.active = false;
  miss.endAt = 0;
  missPaint(0);
  miss.prevHits = null;
}

/* the controller's whole input, once per update: whether a play is live and the counters it
   carries. it reads them and never writes them */
function feedMiss(playing, play, readings) {
  if (!playing || !play || !play.hits) {
    missReset();
    return;
  }

  /* the fade is over as soon as the clock says so, update or not: this clears the wash on a window
     that stopped painting, so no rendering callback is ever in the way of the next red */
  if (miss.active && !missBusy()) missFinish();

  const hits = play.hits;
  const now = {
    total: (Number(hits["300"]) || 0) + (Number(hits["100"]) || 0) + (Number(hits["50"]) || 0) + readings.miss,
    miss: readings.miss,
    sb: readings.sb
  };

  const before = miss.prevHits;
  miss.prevHits = now;
  if (!before) return;

  /* a retry or a fresh map wipes the counters. start from the new play instead of carrying the
     old total over, so a restart never reads as misses */
  if (now.total < before.total || now.miss < before.miss || now.sb < before.sb) {
    missReset();
    miss.prevHits = now;
    return;
  }

  /* every miss, one red -- no cadence, no cooldown, nothing to wait for */
  if (now.miss > before.miss) missTrigger();
}

/* the timeline belongs to the stylesheet: read it back once, so the curve here and the numbers
   in main.css cannot drift apart. nothing in this file consults the machine's animation or
   appearance settings -- the fade is drawn by this page and by nothing else */
function missConfigure() {
  const style = getComputedStyle(ui.overlay);
  const read = (name, fallback) => {
    const ms = parseFloat(style.getPropertyValue(name));
    return Number.isFinite(ms) && ms > 0 ? ms : fallback;
  };

  const total = read("--miss-fade", MISS_FADE_MS);
  miss.duration = total;
  miss.inMs = Math.min(read("--miss-in", 70), total);
  miss.holdMs = Math.max(0, Math.min(read("--miss-hold", 60), total - miss.inMs));
  missPaint(0);
}

missConfigure();

document.querySelectorAll(".judge").forEach((node) => {
  const key = node.dataset.judge;
  const value = node.querySelector("[data-value]");
  if (!key || !value) return;
  ui.judges[key] = { node: node, value: value, last: null };
});

/* ---------- mod colour ---------- */

/* osu!'s own mod categories, one hue per category and nothing invented:
   reduction green, increase red, automation cyan, conversion indigo.
   A mod outside those four (key mods, fun mods, unranked experiments) is neutral. */
const MOD_CATEGORY = {
  EZ: "reduce", NF: "reduce", HT: "reduce", DC: "reduce",
  HR: "increase", DT: "increase", NC: "increase", HD: "increase", FL: "increase",
  AT: "auto", CN: "auto", RX: "auto", AP: "auto", SO: "auto",
  TP: "convert", DA: "convert", CL: "convert", RD: "convert", MR: "convert"
};

const CATEGORY_COLORS = {
  reduce: "#38b86b",
  increase: "#e05252",
  auto: "#35c5d5",
  convert: "#6861cf"
};

const MOD_NEUTRAL = "#7d7d88";

function modColor(acronym) {
  const category = MOD_CATEGORY[acronym];
  return category ? CATEGORY_COLORS[category] : MOD_NEUTRAL;
}

/* ---------- rank colour ---------- */

const RANKS = {
  XH: { label: "SS", color: "#eac15b" },
  X:  { label: "SS", color: "#eac15b" },
  SS: { label: "SS", color: "#eac15b" },
  SH: { label: "S",  color: "#eac15b" },
  S:  { label: "S",  color: "#eac15b" },
  A:  { label: "A",  color: "#6fd3a0" },
  B:  { label: "B",  color: "#6fa8f5" },
  C:  { label: "C",  color: "#ec86be" },
  D:  { label: "D",  color: "#ec7169" }
};

/* the hidden and fade-in grades lose their gold, as the game's own grade art does */
const RANK_SILVER = "#cfd5de";

let currentRank = null;

function applyRank(code, silver) {
  /* tosu sends XH/X/SH/S, the plate shows SS/S; accept either spelling */
  const key = String(code == null ? "" : code).trim().toUpperCase();
  const info = RANKS[key] || null;
  const label = info ? info.label : "\u2013";
  const metal = Boolean(info && silver && (label === "SS" || label === "S"));
  const color = info ? (metal ? RANK_SILVER : info.color) : "#5f5f68";

  ui.rankWrap.classList.toggle("is-empty", !info);
  if (currentRank === label + color) return;
  currentRank = label + color;
  ui.rank.textContent = label;
  ui.overlay.style.setProperty("--rank", color);
}

function gradeFromHits(hits, accuracy) {
  const h300 = Number(hits && hits["300"]) || 0;
  const h100 = Number(hits && hits["100"]) || 0;
  const h50 = Number(hits && hits["50"]) || 0;
  const miss = Number(hits && hits["0"]) || 0;
  const total = h300 + h100 + h50 + miss;
  if (!total) return null;

  const acc = Number(accuracy) > 0
    ? Number(accuracy)
    : ((h300 * 300 + h100 * 100 + h50 * 50) / (total * 300)) * 100;

  if (acc >= 100 && miss === 0) return "X";
  if (acc >= 90) return "S";
  if (acc >= 80) return "A";
  if (acc >= 70) return "B";
  if (acc >= 60) return "C";
  return "D";
}

/* ---------- numbers ---------- */

function setText(node, value) {
  if (node.textContent === value) return;
  node.textContent = value;
}

/* ---------- mods ---------- */

let modSignature = null;
let lastMods = null;
let lastModsAvailable = false;

function renderMods(mods, available) {
  lastMods = mods;
  lastModsAvailable = available;
  let acronyms = available && mods && Array.isArray(mods.array)
    ? mods.array.map((mod) => String((mod && mod.acronym) || "").toUpperCase()).filter(Boolean)
    : [];

  acronyms = acronyms.filter((acronym) => acronym !== "NM");
  if (acronyms.indexOf("NC") !== -1) acronyms = acronyms.filter((acronym) => acronym !== "DT");
  if (acronyms.indexOf("PF") !== -1) acronyms = acronyms.filter((acronym) => acronym !== "SD");

  const signature = acronyms.join("+");

  if (signature === modSignature) return;
  modSignature = signature;

  const fragment = document.createDocumentFragment();

  acronyms.forEach((acronym) => {
    const color = modColor(acronym);

    /* one puck per mod: the acronym sits inside a disc in its family colour */
    const chip = document.createElement("span");
    chip.className = acronym.length > 2 ? "mod is-wide" : "mod";
    chip.style.setProperty("--m-fg", color);
    chip.textContent = acronym;
    chip.title = acronym;
    fragment.appendChild(chip);
  });

  ui.mods.replaceChildren(fragment);

  /* keep whole chips: drop the tail of the row instead of clipping it */
  let hidden = 0;
  const overflows = () => ui.mods.scrollWidth > ui.mods.clientWidth;

  while (overflows() && ui.mods.children.length > 1) {
    ui.mods.lastElementChild.remove();
    hidden += 1;
  }

  if (hidden > 0) {
    const more = document.createElement("span");
    more.className = "mod mod-more";
    more.textContent = "+" + hidden;
    ui.mods.appendChild(more);

    while (overflows() && ui.mods.children.length > 2) {
      ui.mods.children[ui.mods.children.length - 2].remove();
      hidden += 1;
      more.textContent = "+" + hidden;
    }
  }

}

/* ---------- render ---------- */

function render(data) {
  const state = (data && data.state && data.state.name) || "";
  const beatmap = (data && data.beatmap) || {};
  const play = (data && data.play) || {};
  const results = (data && data.resultsScreen) || {};

  const playing = state === "play" || state === "gameplay";
  const atResults = state === "resultScreen" || state === "rankingVs" || state === "rankingTagCoop" || state === "rankingTeam";
  const active = playing || atResults;

  ui.overlay.classList.toggle("is-idle", !active);

  const hits = playing ? play && play.hits : atResults ? results && results.hits : null;
  const mods = playing ? play.mods : atResults ? results.mods : null;

  /* maximum pp for the map, at 100% accuracy: the ceiling shown outside play */
  const accuracyPp = Number(data && data.performance && data.performance.accuracy && data.performance.accuracy["100"]) || 0;
  const fallbackMax = Number(play.pp && play.pp.maxAchievable) || 0;
  const maxPp = accuracyPp || fallbackMax;
  setText(ui.total, maxPp > 0 ? String(Math.round(maxPp)) : "\u2013");
  setText(ui.maxPp, maxPp > 0 ? String(Math.round(maxPp)) : "\u2013");

  /* current pp */
  let currentPp = 0;
  if (playing) currentPp = Number(play.pp && play.pp.current) || 0;
  else if (atResults) currentPp = Number(results.pp && results.pp.current) || 0;
  setText(ui.hero, String(Math.max(0, Math.round(currentPp))));

  /* judgements: 100 / 50 / miss / slider breaks */
  const readings = {
    "100": Number(hits && hits["100"]) || 0,
    "50": Number(hits && hits["50"]) || 0,
    miss: Number(hits && hits["0"]) || 0,
    sb: Number(hits && hits.sliderBreaks) || 0
  };

  /* the miss controller: fed on every update, so it sees the stillness as well as the events.
     it reads the counts, never writes them -- the row below is filled in no matter what */
  feedMiss(playing, play, readings);

  Object.keys(ui.judges).forEach((key) => {
    const entry = ui.judges[key];
    if (entry.last === readings[key]) return;
    entry.last = readings[key];
    entry.value.textContent = String(readings[key]);
  });

  /* rank */
  let rankCode = null;
  if (playing) {
    rankCode = play.rank && play.rank.current;
    if (!rankCode) rankCode = gradeFromHits(hits, play.accuracy);
  } else if (atResults) {
    rankCode = results.rank;
    if (!rankCode) rankCode = gradeFromHits(hits, results.accuracy);
  } else {
    /* nothing is being played: the plate shows the top grade, held back in ink */
    rankCode = "SS";
  }

  /* HD and FL take the gold off a top grade */
  const acronyms = active && mods && Array.isArray(mods.array)
    ? mods.array.map((mod) => String((mod && mod.acronym) || "").toUpperCase())
    : [];
  applyRank(rankCode, acronyms.indexOf("HD") !== -1 || acronyms.indexOf("FL") !== -1);

  /* mods */
  renderMods(mods, active);

  /* progress */
  let percent = 0;
  if (playing) {
    const live = Number(beatmap.time && beatmap.time.live) || 0;
    const length = Number(beatmap.time && beatmap.time.mp3Length) || 0;
    percent = length > 0 ? (live / length) * 100 : 0;
  } else if (atResults) {
    percent = 100;
  }
  percent = Math.max(0, Math.min(100, percent));
  ui.progress.style.width = percent.toFixed(1) + "%";
}

/* ---------- tosu socket ---------- */

const FILTERS = [
  { field: "state", keys: ["name"] },
  { field: "beatmap", keys: [{ field: "time", keys: ["live", "mp3Length"] }] },
  { field: "play", keys: [
    { field: "hits", keys: ["100", "50", "0", "sliderBreaks"] },
    { field: "mods", keys: ["array", "rate"] },
    { field: "pp", keys: ["current", "maxAchievable"] },
    { field: "rank", keys: ["current"] },
    "accuracy"
  ] },
  { field: "resultsScreen", keys: [
    { field: "hits", keys: ["100", "50", "0", "sliderBreaks"] },
    { field: "mods", keys: ["array", "rate"] },
    { field: "pp", keys: ["current"] },
    "rank",
    "accuracy"
  ] },
  { field: "performance", keys: [{ field: "accuracy", keys: ["100"] }] }
];

function connect() {
  const protocol = window.location.protocol === "https:" ? "wss://" : "ws://";
  const Socket = window.ReconnectingWebSocket || window.WebSocket;
  const socket = new Socket(protocol + HOST + "/websocket/v2");

  socket.onopen = () => {
    try {
      socket.send("applyFilters:" + JSON.stringify(FILTERS));
    } catch (error) {
      /* the server keeps sending the full payload if it rejects the filter */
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

const DEMO_SCENES = {
  ss: { pp: 812, hits: { "300": 742, "100": 0, "50": 0, "0": 0, sliderBreaks: 0 } },
  s:  { pp: 768, hits: { "300": 735, "100": 7, "50": 0, "0": 0, sliderBreaks: 1 } },
  a:  { pp: 641, hits: { "300": 712, "100": 26, "50": 2, "0": 1, sliderBreaks: 2 } },
  b:  { pp: 552, hits: { "300": 648, "100": 74, "50": 9, "0": 6, sliderBreaks: 4 } },
  c:  { pp: 463, hits: { "300": 590, "100": 108, "50": 22, "0": 15, sliderBreaks: 7 } },
  d:  { pp: 372, hits: { "300": 508, "100": 143, "50": 41, "0": 43, sliderBreaks: 11 } }
};

function demoData(key) {
  if (key === "idle") {
    return {
      state: { name: "menu" },
      play: { hits: {}, mods: { array: [], rate: 1 }, pp: { current: 0 } },
      beatmap: { time: { live: 0, mp3Length: 0 } },
      performance: { accuracy: { "100": 0 } }
    };
  }

  const scene = DEMO_SCENES[key] || DEMO_SCENES.a;
  const rank = key === "ss" ? "X" : key === "a" ? "A" : key === "idle" ? null : String(key).toUpperCase();

  return {
    state: { name: "play" },
    play: {
      hits: {
        "300": scene.hits["300"],
        "100": scene.hits["100"],
        "50": scene.hits["50"],
        "0": scene.hits["0"],
        sliderBreaks: scene.hits.sliderBreaks
      },
      mods: { array: [{ acronym: "HD" }, { acronym: "DT" }], rate: 1.46 },
      pp: { current: scene.pp },
      rank: { current: rank },
      accuracy: 97.3
    },
    beatmap: { time: { live: 62000, mp3Length: 100000 } },
    performance: { accuracy: { "100": 812 } }
  };
}

/* the first frame can land before Plex is ready: re-fit the mod row afterwards */
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    modSignature = null;
    renderMods(lastMods, lastModsAvailable);
  });
}

if (DEMO) {
  render(demoData(QUERY.get("demo") || "a"));
} else {
  connect();
}