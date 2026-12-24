/* ---------- hero: one camera shot along the table, driven by scroll ----------
   s = 0..4 is where the camera is: eggs, honey, oil, ghee, gulkand.
   Between two frames, both are shifted and scaled to the exact in-between camera
   position before blending, so the product glides instead of double-exposing. */
const STEP = 16, FRAMES = STEP * 4 + 1, RANGE = PRODUCTS.filter(p => !p.box);
const hero = $("#table"), film = $("#film"), ctx = film.getContext("2d"), tall = matchMedia("(max-aspect-ratio: 4/5)");
const STOPS = { d: [[-4.6, 1.5, 20], [-3.7, 2.35, 14], [-4.4, 3.7, 17.2], [-3.7, 2.35, 14], [-3.7, 2.35, 14]], m: [[0, 4.3, 11.8], [0, 4.1, 7.2], [0, 5.9, 8.8], [0, 4.1, 7.2], [0, 4.1, 7.2]] };
const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const HOLD = .45, DRIFT = .035, UNITS = 5 * HOLD + 4; // each stop holds for .45, each move takes 1
let set = "", shots = [], now = 0, goal = 0, live = false, last = -1, stamp = 0;

$("#stops").innerHTML = RANGE.map(p => `<div class="intro stop" inert><span class="local" lang="pa">${p.local}</span><h2>${p.name}</h2><p>${p.line}</p><div class="row"><button class="btn big" type="button" data-add="${p.id}">Add ${p.sizes[1].label}</button><a class="link" href="product.html?item=${p.id}">See details</a></div></div>`).join("");
$("#tour").innerHTML = RANGE.map((p, i) => `<button type="button" data-go="${i}">${p.short}</button>`).join("");
const stops = $$("#stops .stop"), tabs = $$("[data-go]");

function camera(s) { const i = Math.min(3, Math.floor(s)), u = s - i, e = ease(u), [ox, y, w] = STOPS[set][i].map((v, j) => mix(v, STOPS[set][i + 1][j], e)); return { x: (s - 2) * 17 + ox, y, w: w * (1 + .12 * Math.sin(Math.PI * u) ** 2) }; }
function place(q) { // scroll 0..1 to a position on the table, slowing down at every product
  let u = q * UNITS;
  for (let k = 0; k < 5; k++) { if (u <= HOLD || k === 4) return clamp(k + (u / HOLD - .5) * 2 * DRIFT, 0, 4); u -= HOLD; if (u <= 1) return mix(k + DRIFT, k + 1 - DRIFT, ease(u)); u -= 1; }
}
const spot = k => (k * (HOLD + 1) + HOLD / 2) / UNITS; // the scroll position where stop k sits

function loadSet() {
  const k = tall.matches ? "m" : "d"; if (k === set) return;
  set = k; const mine = shots = [], queue = []; last = -1;
  for (const step of [STEP, 5, 1]) for (let i = 0; i < FRAMES; i += step) if (!queue.includes(i)) queue.push(i);
  let at = 0;
  const next = async () => {
    while (at < queue.length && shots === mine) {
      const i = queue[at++], im = new Image(); im.src = `assets/hero/${k}-${String(i).padStart(2, "0")}.webp`;
      try { await im.decode(); mine[i] = im; last = -1; wake(); } catch { /* the nearest frame is used instead */ }
    }
  };
  for (let c = 0; c < 4; c++) next();
}
function size() { const d = Math.min(devicePixelRatio || 1, 2); film.width = Math.min(film.clientWidth * d, 1920); film.height = film.width * film.clientHeight / film.clientWidth; last = -1; wake(); }
function near(i, dir) { for (let k = i; k >= 0 && k < FRAMES; k += dir) if (shots[k]) return k; return -1; }
function put(i, to, a) { // draw frame i as if seen from camera "to"
  const im = shots[i], W = film.width, H = film.height, fit = Math.max(W / im.naturalWidth, H / im.naturalHeight) * 1.02, w = im.naturalWidth * fit, h = im.naturalHeight * fit;
  let k = 1, x = 0, y = 0; if (to) { const c = camera(i / STEP); k = c.w / to.w; x = (c.x - to.x) / to.w * w; y = (to.y - c.y) / to.w * w; }
  ctx.globalAlpha = a; ctx.drawImage(im, (W - w * k) / 2 + x, (H - h * k) / 2 + y, w * k, h * k);
}
function paint(t) {
  const dt = Math.min(.05, (t - stamp) / 1000 || .016); stamp = t;
  const r = hero.getBoundingClientRect(); goal = clamp(-r.top / (r.height - innerHeight));
  now += (goal - now) * (1 - Math.exp(-dt * 6.5)); // same feel on 60 and 120 Hz screens
  const still = Math.abs(goal - now) < .00015; if (still) now = goal;
  if (now !== last) {
    last = now; const s = place(now), f = s * STEP, a = near(Math.floor(f), -1), b = near(Math.min(FRAMES - 1, Math.floor(f) + 1), 1);
    if (a >= 0 || b >= 0) {
      const A = a < 0 ? b : a, B = b < 0 ? a : b, t = A === B ? 0 : (f - A) / (B - A), to = camera(s);
      if (B - A > 5) put(t < .5 ? A : B, null, 1); // still loading: show the closest frame, never a double image
      else { put(B, null, 1); put(A, to, 1); if (t > .01) put(B, to, t); }
      ctx.globalAlpha = 1; film.classList.add("on");
    }
    stops.forEach((e, k) => { const d = s - k, o = clamp(1.7 - Math.abs(d) * 2.2); e.style.opacity = o; e.style.transform = `translate3d(${-d * innerWidth}px,0,0)`; e.inert = o < .5; e.style.visibility = o ? "visible" : "hidden"; });
    const on = Math.round(s); tabs.forEach((e, k) => e.toggleAttribute("aria-current", k === on));
  }
  live = !still; if (live) requestAnimationFrame(paint);
}
function wake() { if (!live && !calm) { live = true; stamp = performance.now(); requestAnimationFrame(paint); } }
if (calm) hero.classList.add("still");
else {
  loadSet(); size(); addEventListener("scroll", wake, { passive: true }); tall.addEventListener("change", () => { loadSet(); size(); });
  $("#tour").onclick = e => { const b = e.target.closest("[data-go]"); if (b) { const k = +b.dataset.go; scrollTo({ top: hero.offsetTop + spot(k) * (hero.offsetHeight - innerHeight), behavior: "smooth" }); } };
  let w = innerWidth, h = innerHeight;
  addEventListener("resize", () => { if (innerWidth === w && Math.abs(innerHeight - h) < 120) return; w = innerWidth; h = innerHeight; size(); });
}

/* ---------- products ---------- */
$("#grid").innerHTML = PRODUCTS.map((p, i) => `${p.box && !PRODUCTS[i - 1].box ? `<div class="sub" data-in><h2>Boxes</h2><p>A few products together, in three sizes.</p></div>` : ""}<article class="card${i ? "" : " wide"}" data-in><a class="pic" style="background:${p.tone}" href="product.html?item=${p.id}" aria-label="${p.name}">${p.box ? boxArt(p.id) : photo(p, `loading="lazy" sizes="(max-width:760px) 92vw, ${i ? 33 : 60}vw"`)}</a>
  <div class="cap"><div><h3><a href="product.html?item=${p.id}">${p.name}</a></h3><p>${p.line}</p></div><button class="btn soft" type="button" data-add="${p.id}" aria-label="Add ${p.sizes[1].label} of ${p.name}">Add ${p.box ? "box" : p.sizes[1].label}</button></div></article>`).join("");
document.addEventListener("click", e => {
  const b = e.target.closest("[data-add]"); if (!b) return;
  const p = byId(b.dataset.add), k = `${p.id}|${p.sizes[1].label}`; setItem(k, (order[k] || 0) + 1);
  b.was ||= b.textContent; b.textContent = `Added (${order[k]})`; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = b.was; }, 1800);
});

/* ---------- farm videos ---------- */
const player = $("#player"), box = $("#screen");
REELS.forEach(r => {
  const b = document.createElement("button"); b.type = "button"; b.dataset.in = ""; b.innerHTML = `<img alt="" loading="lazy" width="740" height="780"><span></span>`;
  $("img", b).src = r.image; $("span", b).textContent = r.title; b.onclick = () => play(r); $("#reels").append(b);
});
function play(r) {
  const id = (r.link.match(/instagram\.com\/(?:reel|p|tv)\/([\w-]+)/) || [])[1]; box.replaceChildren();
  if (r.video) box.append(Object.assign(document.createElement("video"), { src: r.video, controls: true, autoplay: true, playsInline: true, poster: r.image }));
  else if (id) box.append(Object.assign(document.createElement("iframe"), { src: `https://www.instagram.com/reel/${id}/embed/`, title: r.title, allow: "autoplay; encrypted-media", allowFullscreen: true }));
  else return void open(SHOP.instagram, "_blank", "noopener");
  player.showModal();
}
$("#shut").onclick = () => player.close();
player.addEventListener("click", e => { if (e.target === player) player.close(); });
player.addEventListener("close", () => box.replaceChildren());
