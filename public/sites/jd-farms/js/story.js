/* Hero illustration: where each product comes from.
   Every scene is 320 x 330, standing on a ground line at y = 300.
   l = ink line (draws itself), t = thin detail line, w = colour wash. */
const l = (d, c = "") => `<path class="l ${c}" pathLength="1" d="${d}"/>`;
const w = (d, fill, c = "") => `<path class="w ${c}" fill="${fill}" d="${d}"/>`;
const g = (cls, body, style = "") => `<g class="${cls}" style="${style}">${body}</g>`;
const EGG = "M0 -17C8 -17 13.5 -4 13.5 4C13.5 12 7.500 17 0 17S-13.500 12 -13.500 4C-13.500 -4 -8 -17 0 -17Z";
const leaf = (x, y, r, s, c = "#8fa07c") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${w("M0 0C10 -13 30 -14 44 0C30 11 12 11 0 0Z", c)}${l("M0 0C10 -13 30 -14 44 0C30 11 12 11 0 0Z")}${l("M2 0C16 -2 28 -2 40 0M12 -1L18 -7M20 -1.500L27 -7M14 -.5L20 5M23 -1L29 5", "t")}</g>`;
const drop = (x, y, c, cls = "drop") => `<path class="${cls}" fill="${c}" d="M${x} ${y}c5 7 6.500 10 6.500 13.500a6.500 6.500 0 0 1 -13 0c0 -3.500 1.500 -6.500 6.500 -13.500Z"/>`;

/* a jar that fills up: x is its centre */
const jar = (x, colour, id) => {
  const body = `M${x - 21} 238C${x - 31} 242 ${x - 33} 248 ${x - 33} 256V288C${x - 33} 296 ${x - 29} 300 ${x - 22} 300H${x + 22}C${x + 29} 300 ${x + 33} 296 ${x + 33} 288V256C${x + 33} 248 ${x + 31} 242 ${x + 21} 238Z`;
  return `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})"><rect class="fill" x="${x - 36}" y="246" width="72" height="56" fill="${colour}"/></g>`
    + l(body) + l(`M${x - 23} 228H${x + 23}V238H${x - 23}Z`) + l(`M${x - 25} 256V284M${x - 20} 251V262`, "t light");
};

const hatch = (x, y, n, dx, dy, lx, ly) => Array.from({ length: n }, (_, i) => `M${x + dx * i} ${y + dy * i}q${lx / 2} ${ly / 2 + 2} ${lx} ${ly}`).join("");
const scallops = pts => pts.map(([x, y]) => `M${x} ${y}q5 7 11 1`).join("");

const HEN = "M57 137C61 124 80 122 87 136C94 153 96 173 116 184C137 194 156 181 168 160C176 146 190 134 207 132C203 141 208 146 213 148C207 154 211 161 214 165C206 169 207 177 208 183C200 185 199 193 197 199C192 224 172 247 146 257C118 268 88 264 70 246C50 227 44 205 50 186C55 172 57 155 55 147Z";
const eggs = () => {
  const one = (x, y, r, c, k) => g(`lay`, `<g transform="translate(${x} ${y}) rotate(${r})">${w(EGG, c)}<path class="solid" d="${EGG}"/><path class="solid t" d="M-6 -6C-8 -2 -8.500 2 -7.500 6"/></g>`, `--k:${k}`);
  return g("hen", w(HEN, "#c98a5e")
    + w("M50 190C44 215 56 240 82 254C120 268 168 246 190 210C160 236 100 244 50 190Z", "#8d5232")
    + w("M62 128C57 116 66 111 70 119C70 107 81 107 81 118C87 112 94 118 88 135C82 125 70 122 62 128Z", "#a63a2c") + w("M56 152C49 157 50 168 56 170C62 168 62 157 60 151Z", "#a63a2c")
    + w("M56 139L41 147L56 151Z", "#d9a441")
    + l(HEN) + l("M62 128C57 116 66 111 70 119C70 107 81 107 81 118C87 112 94 118 88 135") + l("M56 139L41 147L56 151M43 147H54", "") + l("M56 152C49 157 50 168 56 170C62 168 62 157 60 151")
    + l("M96 204C118 192 152 196 176 212C166 236 134 250 108 238C94 230 90 214 96 204Z") + l("M112 214C132 209 152 212 168 220M112 224C130 222 146 224 158 230M118 233C130 233 138 234 146 237M176 212C172 216 168 219 164 220", "t")
    + l("M196 140C184 148 176 160 170 174M206 150C194 156 184 168 178 182M208 168C198 172 190 182 184 192M200 188C194 192 188 198 184 204", "t")
    + l(scallops([[62, 178], [76, 182], [58, 193], [72, 197], [60, 209], [75, 213], [68, 226], [82, 229], [82, 243], [98, 249], [116, 252], [70, 164], [84, 169]]), "t")
    + `<circle class="dot" cx="70" cy="139" r="2.600"/>`)
    + l("M104 262V294M104 294L90 300M104 294L108 300M104 294L120 299M128 261V294M128 294L114 300M128 294L133 300M128 294L144 299")
    + l("M196 300C204 290 214 286 224 284M212 300C222 288 246 282 270 285M226 300C250 288 280 286 300 296M206 294C236 300 274 288 306 300M218 286C240 296 270 298 296 288M232 282C250 290 280 292 302 292", "t")
    + one(236, 276, -14, "#e7cdb0", 0) + one(270, 275, 12, "#c88d62", 1) + one(253, 264, 4, "#f1e6d8", 2)
    + l("M200 300C214 292 240 296 254 293C274 297 294 292 308 300", "t");
};

const bloom = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${Array.from({ length: 11 }, (_, i) => `<g transform="rotate(${i * 32.700})">${w("M0 -8C-8 -18 -7 -31 0 -36C7 -31 8 -18 0 -8Z", "#e3b04b")}${l("M0 -8C-8 -18 -7 -31 0 -36C7 -31 8 -18 0 -8Z")}${l("M0 -12V-29", "t")}</g>`).join("")}<circle class="w" r="10.500" fill="#6b4327"/><circle class="l" pathLength="1" r="10.500"/>${l("M-5 -4h.1M0 -6h.1M5 -3h.1M-6 2h.1M-1 0h.1M4 3h.1M0 6h.1", "pin")}</g>`;
const hexes = [[232, 104], [250.200, 104], [268.400, 104], [223.100, 119.800], [241.300, 119.800], [259.500, 119.800], [277.700, 119.800], [232, 135.600], [250.200, 135.600], [268.400, 135.600], [241.300, 151.400], [259.500, 151.400], [250.200, 167.200]];
const hex = ([x, y], r = 10.500) => "M" + Array.from({ length: 6 }, (_, i) => `${(x + r * Math.sin(i * Math.PI / 3)).toFixed(1)} ${(y - r * Math.cos(i * Math.PI / 3)).toFixed(1)}`).join("L") + "Z";
const bee = (path, dur, begin) => `<g class="bee"><g>${`<ellipse rx="8.500" ry="5.600" fill="#dca23a"/><path d="M-3.500 -5V5M.5 -5.500V5.500M4.500 -4.600V4.600" stroke="#2b2116" stroke-width="2.200"/><ellipse class="solid" fill="none" rx="8.500" ry="5.600"/><circle cx="-9" r="3.600" fill="#2b2116"/><g class="flap"><ellipse cx="1" cy="-10" rx="4.200" ry="7.500" fill="#fffc" class="solid"/><ellipse cx="7" cy="-9" rx="3.600" ry="6.500" fill="#fffc" class="solid"/></g>`}</g><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.12;.5;.62;1" keyPoints="0;0;.5;.5;1" keySplines=".4 0 .6 1;.4 0 .3 1;.4 0 .6 1;.4 0 .3 1" path="${path}"/></g>`;
const honey = () => g("sway", l("M70 300C74 250 60 210 70 158M112 300C108 262 122 236 116 214", "") + leaf(69, 246, -150, .9) + leaf(70, 222, -28, .95) + leaf(113, 268, -20, .8) + bloom(70, 146, 1.15, 6) + bloom(117, 208, .78, 20), "transform-origin:90px 300px")
  + l("M190 74C216 66 244 78 268 70C288 64 302 68 316 60M236 73C234 82 234 88 236 93M262 72C264 80 264 88 262 93") + leaf(204, 71, -150, .7) + leaf(292, 66, 32, .7)
  + hexes.map((h, i) => `<path class="cell" style="--k:${i}" fill="${i % 3 ? "#e2a53a" : "#eec46c"}" d="${hex(h)}"/>`).join("") + l(hexes.map(h => hex(h)).join(""))
  + drop(250.200, 180, "#d98f1f") + jar(250, "#dd9a2b", "jh")
  + bee("M84 128C120 60 190 60 232 108C200 150 130 170 84 128Z", 9, 2.500) + bee("M122 190C150 150 180 170 262 132C230 190 170 220 122 190Z", 11, 4);

const four = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[45, 135, 225, 315].map(a => `<g transform="rotate(${a})">${w("M0 0C-7 -5 -7 -13 0 -14C7 -13 7 -5 0 0Z", "#e4bf37")}${l("M0 0C-7 -5 -7 -13 0 -14C7 -13 7 -5 0 0Z")}</g>`).join("")}<circle class="dot" r="1.800"/></g>`;
const oil = () => g("sway", l("M48 300C50 240 44 180 52 106M48 236C62 214 74 204 86 184M49 206C36 190 30 182 24 164M50 172C60 158 68 152 74 138")
    + l("M86 184C92 176 96 166 98 154M83 189C92 186 100 178 104 170M24 164C20 156 18 148 18 140") + leaf(48, 270, -160, 1) + leaf(48, 262, -24, 1.050)
    + [[52, 98, .95], [40, 110, .75], [64, 112, .8], [54, 124, .7], [98, 148, .7], [88, 160, .65], [106, 164, .6], [18, 134, .7], [28, 150, .6], [76, 132, .72], [68, 146, .55]].map(a => four(...a)).join(""), "transform-origin:48px 300px")
  // stone press with a turning wooden pestle
  + g("pestle", w("M166 214L180 118C182 112 192 113 192 120L184 216Z", "#a8794b") + l("M166 214L180 118C182 112 192 113 192 120L184 216") + l("M176 206L186 124M180 190L186 146", "t"), "transform-origin:175px 226px")
  + [0, 1, 2, 3, 4].map(i => `<circle class="seed" style="--k:${i}" cx="${150 + i * 4}" cy="150" r="2.700"/>`).join("")
  + w("M134 212H216L208 268H222V300H128V268H142Z", "#c9c4b6") + l("M134 212H216L208 268H222V300H128V268H142Z") + l("M134 212C150 222 200 222 216 212M142 268H208") + l(hatch(146, 230, 6, 1.200, 6, 12, 1) + hatch(190, 230, 6, -.8, 6, 12, -1) + "M136 280h14M160 288h18M190 279h20M150 294h10", "t")
  + l("M214 219L250 225V231L213 227") + `<path class="pour" d="M250 229V292"/>`
  + `<clipPath id="jo"><path d="M239 214V226C239 238 226 242 226 256V292C226 297 229 300 234 300H262C267 300 270 297 270 292V256C270 242 257 238 257 226V214Z"/></clipPath><g clip-path="url(#jo)" transform="translate(81.4 96) scale(.68)"><rect class="fill" x="222" y="240" width="52" height="62" fill="#d8b52d"/></g>`
  + `<g transform="translate(81.4 96) scale(.68)">${l("M239 214V226C239 238 226 242 226 256V292C226 297 229 300 234 300H262C267 300 270 297 270 292V256C270 242 257 238 257 226V214Z")}${l("M236 204H260V214H236Z")}${l("M233 258V288", "t light")}</g>`;

const POT = "M66 190C48 200 34 222 34 246C34 280 62 300 100 300S166 280 166 246C166 222 152 200 134 190Z";
const ghee = () => w(POT, "#b9714a") + w("M34 246C34 280 62 300 100 300S166 280 166 246C160 280 128 288 100 286C66 286 42 274 34 246Z", "#8f4f31")
  + g("churn", w("M95 60H105V196H95Z", "#b08a5b") + l("M95 196V60C95 54 105 54 105 60V196") + l("M95 96H105M95 104H105M95 112H105M99 66V90M101 124V182", "t"), "transform-origin:100px 130px")
  + `<g class="rope">${l("M106 100C130 98 150 106 176 96C190 92 200 98 210 92M206 84L215 100M106 108C132 112 152 104 180 112C194 116 204 108 214 112M210 104L219 120", "")}</g>` + w("M10 300V66C10 60 20 60 20 66V300Z", "#a8794b") + l("M10 300V66C10 60 20 60 20 66V300") + l("M13 90V150M16 170V240M13 250V286", "t") + l("M20 96C48 90 76 92 94 97M20 104C48 110 76 110 94 105")
  + l("M60 180H140C144 180 144 190 140 190H60C56 190 56 180 60 180Z") + w("M60 180H140C144 180 144 190 140 190H60C56 190 56 180 60 180Z", "#c98560")
  + l(POT) + l("M42 222C74 232 126 232 158 222M37 234C72 246 128 246 163 234") + l("M50 228l5 6l5 -5l5 7l5 -5l5 7l5 -6l5 7l5 -6l5 7l5 -7l5 6l5 -7l5 6l5 -7l5 5l5 -6l5 4l5 -6l5 4l5 -6", "t") + l(hatch(48, 256, 5, 5, 8, 15, 5) + hatch(128, 292, 4, 6, -8, 15, -9), "t")
  + [0, 1, 2].map(i => `<path class="froth" style="--k:${i}" d="M${78 + i * 20} 178c-3 -9 12 -10 10 0"/>`).join("")
  // ladle pouring golden ghee
  + g("ladle", l("M196 176C196 190 230 190 230 176ZM230 176C246 168 262 158 282 140") + w("M196 176C196 190 230 190 230 176Z", "#c9a24b"), "transform-origin:232px 172px")
  + `<path class="pour gold" d="M233 186C236 192 237 200 237 212V290"/>` + jar(238, "#ecce74", "jg");

const petal = "M0 0C-9 -4 -11 -15 -2 -19C8 -20 12 -8 0 0Z";
const rose = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${w("M-38 -4C-46 -30 -22 -50 0 -46C24 -52 46 -30 38 -4C36 22 18 38 0 38S-36 22 -38 -4Z", "#b9486a")}${w("M-22 -10C-22 -30 20 -34 24 -10C24 8 10 16 0 16S-22 8 -22 -10Z", "#8e2c4c")}`
  + l("M-38 -4C-46 -30 -22 -50 0 -46C24 -52 46 -30 38 -4C36 22 18 38 0 38S-36 22 -38 -4Z") + l("M-38 -4C-30 14 -14 22 4 20C22 20 34 10 38 -4M-30 -30C-34 -12 -20 6 2 6C22 6 34 -10 28 -34M-20 -40C-24 -22 -12 -8 4 -8C18 -8 24 -24 14 -38M-9 -34C-14 -24 -6 -16 3 -17C12 -18 12 -30 4 -32C-3 -33 -5 -25 0 -23C5 -22 6 -27 3 -28")
  + l("M-30 6C-24 18 -14 26 -4 28M30 6C24 18 16 26 8 29M-26 -16C-22 -4 -12 2 -2 2M24 -18C20 -8 14 -2 6 0", "t") + "</g>";
const gulkand = () => g("sway", l("M96 300C100 250 88 216 98 158M97 236C74 226 58 214 50 196") + l("M97 270l8 -5M94 214l-8 -5M95 190l8 -5M72 222l-1 8", "") + leaf(97, 252, -26, 1.150) + leaf(95, 226, -152, .9) + leaf(96, 202, -30, .95) + leaf(66, 218, -200, .8)
    + `<g transform="translate(46 184) rotate(-22) scale(.62)">${w("M-16 14C-26 -8 -10 -32 0 -38C10 -32 26 -8 16 14C8 22 -8 22 -16 14Z", "#b9486a")}${l("M-16 14C-26 -8 -10 -32 0 -38C10 -32 26 -8 16 14C8 22 -8 22 -16 14ZM0 -38C-8 -20 -6 0 6 18M-16 14C-22 4 -26 0 -30 -2M16 14C22 4 26 0 30 -2")}</g>` + rose(100, 122, 1.120), "transform-origin:96px 300px")
  + [0, 1, 2, 3].map(i => `<g class="fall" style="--k:${i}"><path fill="${i % 2 ? "#b9486a" : "#cf6c88"}" class="solid" d="${petal}"/></g>`).join("")
  + jar(236, "#9c2f4e", "jr");

const STORY = [["eggs", eggs, "Laid by our own hens"], ["honey", honey, "Gathered by bees"], ["oil", oil, "Pressed from mustard seed"], ["ghee", ghee, "Churned from curd"], ["gulkand", gulkand, "Layered from rose petals"]];
const strip = $("#story");
strip.innerHTML = STORY.map(([id, draw, how], i) => `<a class="scene" href="product.html?item=${id}" style="--i:${i}"><svg viewBox="0 0 320 330" role="img" aria-label="${byId(id).name}: ${how.toLowerCase()}">${l("M0 300.500C60 299 110 301.500 170 300S270 301 320 300.500", "ground")}${draw()}</svg><b>${byId(id).name}</b><span>${how}</span></a>`).join("");

/* only move while visible; on phones, drift from one scene to the next */
const svgs = $$("svg", strip), lane = $(".lane"); let seenOnce = false, idle = 0;
const run = on => { strip.classList.toggle("play", on); svgs.forEach(s => on ? s.unpauseAnimations() : s.pauseAnimations()); };
if (calm) { strip.classList.add("done"); svgs.forEach(s => s.pauseAnimations()); }
else {
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !seenOnce) { seenOnce = true; strip.classList.add("draw"); } run(e.isIntersecting); }, { threshold: .05 }).observe(strip);
  const touch = () => { idle = Date.now(); }; ["pointerdown", "wheel", "touchstart"].forEach(n => lane.addEventListener(n, touch, { passive: true })); idle = Date.now() - 2500;
  setInterval(() => {
    if (lane.scrollWidth <= lane.clientWidth + 4 || !strip.classList.contains("play") || document.hidden || Date.now() - idle < 5500) return;
    const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft, max = lane.scrollWidth - lane.clientWidth, from = lane.scrollLeft, to = from > max - 8 ? 0 : Math.min(max, (Math.round(from / step) + 1) * step), t0 = performance.now(), time = to ? 1500 : 2200;
    idle = Date.now() + time; lane.style.scrollSnapType = "none";
    const move = t => { const u = clamp((t - t0) / time), e = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; lane.scrollLeft = from + (to - from) * e; if (u < 1) requestAnimationFrame(move); else lane.style.scrollSnapType = ""; };
    requestAnimationFrame(move);
  }, 400);
}

/* ---------- box illustrations: the products drop into a crate, one by one ---------- */
const goods = {
  jar: (x, y, s, colour, name, id) => `<g transform="translate(${x} ${y}) scale(${s}) translate(0 -300)">${jar(0, colour, id)}<rect class="solid" x="-24" y="222" width="48" height="15" rx="3" fill="#5f7a66"/><rect class="solid" x="-24" y="258" width="48" height="27" fill="#fbf8f0"/><text x="0" y="275" text-anchor="middle">${name}</text></g>`,
  oil: (x, y, s, id) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-248 -300)"><clipPath id="${id}"><path d="M239 214V226C239 238 226 242 226 256V292C226 297 229 300 234 300H262C267 300 270 297 270 292V256C270 242 257 238 257 226V214Z"/></clipPath><rect clip-path="url(#${id})" x="222" y="236" width="52" height="66" fill="#dfc24e"/>${l("M239 214V226C239 238 226 242 226 256V292C226 297 229 300 234 300H262C267 300 270 297 270 292V256C270 242 257 238 257 226V214Z")}<rect class="solid" x="236" y="200" width="24" height="14" rx="3" fill="#5f7a66"/><rect class="solid" x="230" y="258" width="36" height="24" fill="#fbf8f0"/><text x="248" y="273" text-anchor="middle">Oil</text></g>`,
  egg: (x, y, r, c, s = 1.5) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path class="solid" fill="${c}" d="${EGG}"/><path class="solid t" d="M-6 -6C-8 -2 -8.500 2 -7.500 6"/></g>`,
};
const eggRow = (x, y) => goods.egg(x - 34, y - 14, -10, "#e6cbb0") + goods.egg(x + 34, y - 15, 9, "#cf9a74") + goods.egg(x, y - 20, 2, "#f3e9dc") + goods.egg(x - 17, y + 6, 6, "#d2a07b") + goods.egg(x + 18, y + 6, -7, "#ead4bd");
const BOXES = { // back row first; the crate front hides the bottom of everything
  breakfast: () => [goods.jar(130, 262, 1.75, "#e0a63f", "Honey", "b1"), goods.jar(270, 262, 1.75, "#efd58a", "Ghee", "b2"), eggRow(200, 272)],
  kitchen: () => [goods.oil(200, 264, 1.9, "k1"), goods.jar(118, 268, 1.6, "#efd58a", "Ghee", "k2"), goods.jar(284, 268, 1.6, "#ad4964", "Gulkand", "k3")],
  family: () => [goods.oil(200, 244, 1.75, "f1"), goods.jar(118, 240, 1.45, "#e0a63f", "Honey", "f2"), goods.jar(282, 226, 1.45, "#efd58a", "Ghee", "f3"), goods.jar(272, 280, 1.4, "#ad4964", "Gulkand", "f4"), eggRow(142, 274)],
};
const plank = y => `<rect class="solid" x="58" y="${y}" width="284" height="38" rx="2" fill="#dcc09a"/>` + l(`M74 ${y + 10}C130 ${y + 7} 170 ${y + 14} 226 ${y + 10}S300 ${y + 8} 328 ${y + 12}M80 ${y + 27}C120 ${y + 30} 180 ${y + 23} 240 ${y + 28}S310 ${y + 26} 326 ${y + 25}`, "t");
function boxArt(id) {
  return `<svg class="boxart" viewBox="36 60 328 330" role="img" aria-label="An open wooden crate with ${byId(id).line.toLowerCase().replace(/\.$/, "")}">
    <ellipse cx="200" cy="376" rx="168" ry="9" fill="#22352a" opacity=".1"/><path class="solid" fill="#b99a72" d="M74 232H326L342 256H58Z"/>
    ${BOXES[id]().map((x, k) => `<g class="item" style="--k:${k}">${x}</g>`).join("")}
    ${l("M66 258C78 240 92 262 104 246C116 236 124 262 140 250M250 252C264 238 276 262 290 246C304 238 316 260 334 252M160 256C176 246 190 262 206 252C220 246 232 260 244 254", "t")}
    ${plank(256)}${plank(296)}${plank(336)}<path class="solid" fill="#cbab80" d="M58 252H78V378H58ZM322 252H342V378H322Z"/>${l("M68 266h.1M68 284h.1M68 306h.1M68 324h.1M68 346h.1M68 364h.1M332 266h.1M332 284h.1M332 306h.1M332 324h.1M332 346h.1M332 364h.1", "nail")}
    <rect class="solid" x="138" y="278" width="124" height="66" rx="3" fill="#fbf8f0"/><image href="assets/mark.webp" x="150" y="284" width="100" height="40"/><text class="stamp" x="200" y="337" text-anchor="middle">${byId(id).name}</text></svg>`;
}
/* pack a crate the first time it comes into view */
const packer = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("packed"); packer.unobserve(e.target); } }), { threshold: .45 });
addEventListener("DOMContentLoaded", () => $$(".boxart").forEach(b => calm ? b.classList.add("packed") : packer.observe(b)));
