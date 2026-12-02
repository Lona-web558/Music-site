const playlists = [
  { title: "2016 Vibes (2)", starts: [0, 287, 521, 742, 977, 1182, 1405, 1715, 1955], tracks: ["Beyoncé – Formation", "Rihanna ft. Drake – Work", "Rihanna ft. Drake – Work", "Drake – One Dance", "Beyoncé – Sorry", "Bryson Tiller – Don't", "Tory Lanez – Say It", "Ella Mai – Trip", "Kendrick Lamar ft. Zacari – LOVE"], sub: "R&B / Pop", file: "audio/2016_Vibes.mp3", label: "’16",
    art: "linear-gradient(135deg,#ff5c8a,#7b2ff7)" },
  { title: "Throwback Hits (2) ", starts: [0, 236, 503, 679, 910, 1103, 1314, 1572, 1861, 2167, 2376], tracks: ["Calvin Harris – Summer", "Clean Bandit – Rather Be ft. Jess Glynne", "Charli XCX – Boom Clap", "Mr. Probz – Waves (Robin Schulz Remix)", "Lilly Wood & The Prick and Robin Schulz – Prayer in C", "Calvin Harris – Blame ft. John Newman", "Disclosure – Latch ft. Sam Smith", "Ed Sheeran – Thinking Out Loud", "John Legend – All of Me", "Maroon 5 – Maps", "Ariana Grande & The Weeknd – Love Me Harder"], sub: "R&B / Pop", file: "audio/Throwback_Hits_New6.mp3", label: "TB",
    art: "linear-gradient(135deg,#ffb48a,#ff5c8a)" },
  { title: "Playlist Mix 2 (2)", starts: [0, 251, 633, 905, 1167, 1376, 1616, 2115, 2339, 2585], tracks: ["Rihanna – Only Girl (In The World)", "Beyoncé ft. JAY-Z – Drunk in Love", "Nicki Minaj – Pills N Potions", "Rihanna – Man Down", "Justin Bieber – Company", "Case – Missing You", "Justin Timberlake – Mirrors", "Flo Rida – I Cry", "Clean Bandit ft. Zara Larsson – Symphony", "ZAYN ft. Sia – Dusk Till Dawn"], sub: "R&B / Pop", file: "audio/Playlist_Mix_2.mp3", label: "Mix 2",
    art: "linear-gradient(135deg,#5b8cff,#c45cff)" }
];

const $ = id => document.getElementById(id);
const audio = $("audio"), grid = $("grid");
let current = -1;
let pendingTime = 0;

const KEY = "replay:v1";
let state = { current: -1, time: 0, volume: 0.9, lastPlayed: {} };
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

const stamp = d => new Date(d).toLocaleString(undefined,
  { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
$("today").textContent = new Date().toLocaleDateString(undefined,
  { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const showLast = i => {
  const d = state.lastPlayed[i];
  $("last" + i).textContent = d ? "Last played " + stamp(d) : "Not played yet";
};

const fmt = s => {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
};

playlists.forEach((p, i) => {
  const col = document.createElement("div");
  col.className = "col-12 col-md-6 col-lg-4";
  col.innerHTML = `
    <article class="pl-card" id="card${i}">
      <div class="disc" style="background:${p.art}"><span class="label">${p.label}</span></div>
      <h2 class="pl-title">${p.title}</h2>
      <p class="pl-meta mb-2">${p.sub} · <span id="len${i}">–</span></p>
      <p class="last" id="last${i}"></p>
      <button class="btn btn-sm btn-link tl-toggle p-0 mb-2" data-bs-toggle="collapse" data-bs-target="#tl${i}" aria-expanded="false" aria-controls="tl${i}">
        <i class="bi bi-list-ul"></i> ${p.tracks.length} songs
      </button>
      <div class="collapse" id="tl${i}">
        <ol class="tracks">${p.tracks.map((t, k) => { const n = t.replace(/&/g, "&amp;");
          return p.starts ? `<li class="jump" tabindex="0" role="button" data-pl="${i}" data-t="${p.starts[k]}">${n}<span class="t">${fmt(p.starts[k])}</span></li>` : `<li>${n}</li>`; }).join("")}</ol>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-play flex-fill" data-play="${i}"><i class="bi bi-play-fill"></i> Play</button>
        <a class="btn btn-dl" href="${p.file}" download aria-label="Download ${p.title}"><i class="bi bi-download"></i> Download</a>
      </div>
    </article>`;
  grid.appendChild(col);
  showLast(i);
  const probe = new Audio();
  probe.preload = "metadata";
  probe.src = p.file;
  probe.addEventListener("loadedmetadata", () => $("len" + i).textContent = fmt(probe.duration));
});

function load(i, resumeAt = 0) {
  current = i;
  pendingTime = resumeAt;
  state.current = i;
  save();
  audio.src = playlists[i].file;
  $("nowTitle").textContent = playlists[i].title;
  $("nowSub").textContent = playlists[i].sub;
}

function select(i) {
  if (i !== current) load(i);
  audio.paused ? audio.play() : audio.pause();
}

function refresh() {
  const playing = !audio.paused;
  $("toggle").innerHTML = `<i class="bi bi-${playing ? "pause" : "play"}-fill"></i>`;
  playlists.forEach((_, i) => {
    const card = $("card" + i), on = i === current;
    card.classList.toggle("active", on);
    card.classList.toggle("playing", on && playing);
    card.querySelector("[data-play]").innerHTML =
      on && playing ? '<i class="bi bi-pause-fill"></i> Pause' : '<i class="bi bi-play-fill"></i> Play';
  });
}

function jump(li) {
  const i = +li.dataset.pl, t = +li.dataset.t;
  if (i !== current) load(i, t); else audio.currentTime = t;
  audio.play();
}
grid.addEventListener("click", e => {
  const b = e.target.closest("[data-play]");
  if (b) return select(+b.dataset.play);
  const li = e.target.closest(".jump");
  if (li) jump(li);
});
grid.addEventListener("keydown", e => {
  const li = e.target.closest(".jump");
  if (li && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); jump(li); }
});

function markSong() {
  const p = playlists[current];
  if (!p || !p.starts) return;
  let k = 0;
  p.starts.forEach((t, j) => { if (audio.currentTime >= t - 0.5) k = j; });
  document.querySelectorAll(`#card${current} .jump`).forEach((li, j) => li.classList.toggle("now", j === k));
  $("nowSub").textContent = p.tracks[k];
}
$("toggle").onclick = () => select(current < 0 ? 0 : current);
$("next").onclick = () => { load((current + 1) % playlists.length); audio.play(); };
$("prev").onclick = () => { load((current - 1 + playlists.length) % playlists.length); audio.play(); };

audio.addEventListener("play", () => {
  state.lastPlayed[current] = new Date().toISOString();
  save();
  showLast(current);
  refresh();
});
audio.addEventListener("pause", () => { state.time = audio.currentTime; save(); refresh(); });
audio.addEventListener("ended", () => { load((current + 1) % playlists.length); audio.play(); });
audio.addEventListener("loadedmetadata", () => {
  $("dur").textContent = fmt(audio.duration);
  if (pendingTime && pendingTime < audio.duration) audio.currentTime = pendingTime;
  pendingTime = 0;
});
audio.addEventListener("timeupdate", () => {
  $("cur").textContent = fmt(audio.currentTime);
  markSong();
  if (audio.duration) $("seek").value = (audio.currentTime / audio.duration) * 1000;
  if (!pendingTime && Math.abs(audio.currentTime - state.time) > 3) { state.time = audio.currentTime; save(); }
});
$("seek").oninput = e => { if (audio.duration) audio.currentTime = (e.target.value / 1000) * audio.duration; };
$("vol").oninput = e => { audio.volume = e.target.value; state.volume = +e.target.value; save(); };
audio.volume = state.volume;
$("vol").value = state.volume;
window.addEventListener("pagehide", () => { if (current >= 0) { state.time = audio.currentTime; save(); } });

// Restore last session (paused; press play to resume)
if (state.current >= 0 && state.current < playlists.length) {
  load(state.current, state.time);
  refresh();
}
