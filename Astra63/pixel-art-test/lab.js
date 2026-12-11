"use strict";

const actors = {
  rowan: { name: "숲의 궁수", backdrop: "valley", floor: 80.5, size: 61, pixels: 64 },
  bloom: { name: "금발 궁수", backdrop: "ruins", floor: 79.6, size: 69, pixels: 512 },
  petal: { name: "금발 궁수 SD", backdrop: "twilight", floor: 78, size: 60, pixels: 64 },
};
const counts = [4, 6, 8, 12];
const byId = id => document.getElementById(id);
const stage = byId("stage");
const landscape = stage.querySelector(".landscape");
const strip = stage.querySelector(".strip");
const solo = document.body.classList.contains("solo");
const sheets = byId("sheets");
const scrub = byId("scrub");
const keys = byId("shortcuts");
const prefersStill = window.matchMedia("(prefers-reduced-motion: reduce)");

function readLocation() {
  const url = new URL(location.href);
  const slug = url.hash.slice(1);
  const id = { preview: "rowan", anime: "bloom", "blonde-pixel": "petal" }[slug] || slug;
  const frames = Number(url.searchParams.get("frames"));
  return {
    hero: Object.hasOwn(actors, id) ? id : "rowan",
    count: counts.includes(frames) ? frames : 12,
  };
}

let { hero, count } = readLocation();
let playing = solo || !prefersStill.matches;
let speed = 1;
let comparing = false;
let grid = false;
let phase = 0;
let tickTime = null;
let animationId = 0;
let currentIndex = -1;
let reels = [];

const twoDigits = n => String(n).padStart(2, "0");
const spriteFile = n => "./assets/" + hero + "-" + twoDigits(n) + ".png";
const cellPosition = (index, n) => (100 * index / (n - 1)) + "% 50%";

function markSelected(attribute, value) {
  for (const button of document.querySelectorAll("button[data-" + attribute + "]")) {
    button.setAttribute("aria-pressed", button.dataset[attribute] === String(value));
  }
}

function paint() {
  const index = Math.min(count - 1, Math.floor(phase * count));
  if (index !== currentIndex) {
    currentIndex = index;
    strip.style.transform = "translateX(" + (-100 * index / count) + "%)";
    if (!solo) {
      scrub.value = index + 1;
      scrub.style.setProperty("--played", (100 * index / (count - 1)) + "%");
      scrub.setAttribute("aria-valuetext", count + "프레임 중 " + (index + 1) + "번째");
      byId("current").textContent = twoDigits(index + 1);
    }
  }
  for (const reel of reels) {
    const selected = Math.floor(phase * reel.count);
    if (selected === reel.index) continue;
    reel.cells[reel.index]?.removeAttribute("aria-current");
    reel.cells[selected].setAttribute("aria-current", "true");
    if (reel.preview) reel.preview.style.objectPosition = cellPosition(selected, reel.count);
    reel.index = selected;
  }
}

function animate(time) {
  if (tickTime !== null) phase = (phase + (time - tickTime) * speed / 1000) % 1;
  tickTime = time;
  paint();
  animationId = requestAnimationFrame(animate);
}

function schedule() {
  cancelAnimationFrame(animationId);
  tickTime = null;
  if (playing && !document.hidden && !keys?.open) animationId = requestAnimationFrame(animate);
  stage.classList.toggle("paused", !playing || keys?.open);
}

function setPlaying(next) {
  playing = next;
  schedule();
  if (solo) return;
  const label = playing ? "일시정지" : "재생";
  byId("play").setAttribute("aria-label", label);
  byId("play").title = label + " (Space)";
  byId("play").firstElementChild.className = playing ? "icon pause" : "icon triangle";
}

function seek(index) {
  setPlaying(false);
  phase = ((index + count) % count) / count;
  paint();
}

function tileImage(n, index) {
  const image = new Image();
  image.alt = "";
  image.draggable = false;
  image.src = spriteFile(n);
  image.style.objectPosition = cellPosition(index, n);
  return image;
}

function makeReel(n) {
  const row = document.createElement("div");
  row.className = "reel";
  let preview = null;
  if (comparing) {
    const pick = document.createElement("button");
    pick.type = "button";
    pick.className = "reel-select";
    pick.dataset.variant = n;
    pick.setAttribute("aria-pressed", n === count);
    const loop = document.createElement("span");
    loop.className = "loop";
    preview = tileImage(n, 0);
    loop.append(preview);
    pick.append(loop, n + " 프레임");
    pick.addEventListener("click", () => selectActor(hero, n));
    row.append(pick);
  }

  const frames = document.createElement("div");
  frames.className = "frames";
  frames.dataset.count = n;
  frames.style.setProperty("--columns", n);
  frames.setAttribute("role", "group");
  frames.setAttribute("aria-label", n + "프레임 시트");
  const cells = [];
  for (let index = 0; index < n; index++) {
    const cell = document.createElement("button");
    cell.className = "cell";
    cell.type = "button";
    cell.setAttribute("aria-label", n + "프레임 시트의 " + (index + 1) + "번째 자세");
    const still = document.createElement("span");
    still.className = "still";
    still.append(tileImage(n, index));
    cell.append(still, twoDigits(index + 1));
    cell.addEventListener("click", () => {
      if (n !== count) selectActor(hero, n);
      seek(index);
    });
    cells.push(cell);
    frames.append(cell);
  }
  row.append(frames);
  return { row, cells, count: n, preview, index: -1 };
}

function rebuildSheets() {
  reels = (comparing ? counts : [count]).map(makeReel);
  sheets.classList.toggle("comparing", comparing);
  sheets.replaceChildren(...reels.map(reel => reel.row));
  paint();
}

function setSheet() {
  const a = actors[hero];
  document.body.dataset.style = hero;
  stage.style.setProperty("--floor", a.floor + "%");
  stage.style.setProperty("--actor-size", a.size + "%");
  stage.setAttribute("aria-label", a.name + "의 " + count + "프레임 오른쪽 걷기");
  stage.querySelector(".load-error").hidden = true;
  const backdrop = "./assets/" + a.backdrop + ".webp";
  if (landscape.getAttribute("src") !== backdrop) landscape.src = backdrop;
  strip.src = spriteFile(count);
  currentIndex = -1;
  if (solo) {
    document.title = a.name + " · " + count + "프레임 걷기";
  } else {
    markSelected("hero", hero);
    markSelected("count", count);
    markSelected("variant", count);
    byId("solo").href = "./scene.html?frames=" + count + "#" + hero;
    byId("total").textContent = twoDigits(count);
    scrub.max = count;
    byId("cell-info").textContent = a.pixels + " × " + a.pixels + " px";
    byId("download").href = spriteFile(count);
    byId("download").title = count * a.pixels + " × " + a.pixels + " px 시트 저장";
    byId("low-res").hidden = hero !== "bloom";
    byId("low-res").href = "./assets/bloom-" + twoDigits(count) + "-64.png";
    byId("gif").hidden = hero !== "petal" || count !== 12;
  }
}

function selectActor(nextHero, nextCount, writeLocation = true) {
  const newStrip = nextHero !== hero || !comparing;
  hero = nextHero;
  count = nextCount;
  if (writeLocation) {
    const url = new URL(location.href);
    url.hash = hero;
    url.searchParams.set("frames", count);
    history.replaceState(null, "", url);
  }
  setSheet();
  if (!solo && newStrip) rebuildSheets();
  paint();
}

function setGrid(next) {
  grid = next;
  stage.classList.toggle("grid", grid);
  markSelected("bg", grid ? "grid" : "scene");
}

function setRatesOpen(open) {
  byId("rates").hidden = !open;
  byId("speed").setAttribute("aria-expanded", open);
}

async function fullscreen() {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return;
  }
  if (!stage.classList.contains("expanded") && document.fullscreenEnabled) {
    try {
      await stage.requestFullscreen();
      return;
    } catch {
      // Embedded views can limit native fullscreen to the current panel.
    }
  }
  stage.classList.toggle("expanded");
}

function attachControls() {
  for (const button of document.querySelectorAll(".cast button")) {
    button.addEventListener("click", () => selectActor(button.dataset.hero, count));
  }
  for (const button of document.querySelectorAll(".steps button")) {
    button.addEventListener("click", () => selectActor(hero, Number(button.dataset.count)));
  }
  for (const button of document.querySelectorAll(".backgrounds button")) {
    button.addEventListener("click", () => setGrid(button.dataset.bg === "grid"));
  }
  byId("play").addEventListener("click", () => setPlaying(!playing));
  byId("previous").addEventListener("click", () => seek(currentIndex - 1));
  byId("next").addEventListener("click", () => seek(currentIndex + 1));
  byId("fullscreen").addEventListener("click", fullscreen);
  scrub.addEventListener("pointerdown", () => setPlaying(false));
  scrub.addEventListener("input", () => seek(Number(scrub.value) - 1));
  byId("compare").addEventListener("click", () => {
    comparing = !comparing;
    byId("compare").setAttribute("aria-pressed", comparing);
    rebuildSheets();
  });
  byId("speed").addEventListener("click", () => setRatesOpen(byId("rates").hidden));
  for (const button of document.querySelectorAll("[data-speed]")) {
    button.addEventListener("click", () => {
      speed = Number(button.dataset.speed);
      byId("speed-value").textContent = speed + "×";
      markSelected("speed", button.dataset.speed);
      setRatesOpen(false);
      byId("speed").focus({ preventScroll: true });
    });
  }
  document.addEventListener("click", event => {
    if (!event.target.closest(".popup-control")) setRatesOpen(false);
  });
  byId("keys").addEventListener("click", () => {
    keys.showModal();
    schedule();
  });
  keys.addEventListener("close", schedule);
  keys.addEventListener("click", event => {
    if (event.target !== keys) return;
    const rect = keys.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) keys.close();
  });
}

document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.altKey || event.metaKey || keys?.open) return;
  if (event.key === "Escape") {
    stage.classList.remove("expanded");
    if (!solo) setRatesOpen(false);
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    seek(currentIndex + (event.key === "ArrowRight" ? 1 : -1));
  } else if (event.key === " " && !event.target.closest("a, .utilities, .popup-control")) {
    event.preventDefault();
    if (!event.repeat) setPlaying(!playing);
  } else if (event.key.toLowerCase() === "f") {
    fullscreen();
  } else if (!solo && event.key.toLowerCase() === "b") {
    setGrid(!grid);
  } else if (!solo && event.key === "?") {
    byId("keys").click();
  } else if (!solo && ["1", "2", "3"].includes(event.key)) {
    selectActor(Object.keys(actors)[Number(event.key) - 1], count);
  }
});

function applyLocation() {
  const target = readLocation();
  selectActor(target.hero, target.count, false);
}

for (const image of [landscape, strip]) {
  image.addEventListener("error", () => { stage.querySelector(".load-error").hidden = false; });
}
byId("retry").addEventListener("click", () => location.reload());
stage.addEventListener("dblclick", fullscreen);
stage.addEventListener("click", () => {
  if (stage.classList.contains("expanded")) stage.classList.remove("expanded");
});
window.addEventListener("hashchange", applyLocation);
window.addEventListener("pageshow", schedule);
document.addEventListener("visibilitychange", schedule);

for (let i = 0; i < 18; i++) {
  const mote = document.createElement("i");
  mote.style.left = ((i * 43 + 7) % 97) + "%";
  mote.style.top = ((i * 29 + 11) % 67 + 12) + "%";
  mote.style.animationDuration = 4 + (i % 5) + "s";
  mote.style.animationDelay = -i * .79 + "s";
  byId("motes").append(mote);
}
if (!solo) attachControls();
applyLocation();
setPlaying(playing);
