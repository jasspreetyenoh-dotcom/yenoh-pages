/* Shared by every page */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const byId = id => PRODUCTS.find(p => p.id === id);
const money = n => "\u20b9" + n.toLocaleString("en-IN");
const priceText = s => s.price == null ? "Price on confirmation" : money(s.price);
const wa = t => `https://wa.me/${SHOP.phone}?text=${encodeURIComponent(t)}`;
const photo = (p, attrs = "") => `<img src="assets/products/${p.id}.webp" srcset="assets/products/${p.id}-s.webp 640w, assets/products/${p.id}.webp 1080w" width="1080" height="1080" alt="${p.name}" ${attrs}>`;

/* ---------- the order, kept in this browser until it is sent ---------- */
const KEY = "jd-order";
let order = {};
try {
  const s = JSON.parse(localStorage.getItem(KEY)) || {};
  for (const p of PRODUCTS) for (const z of p.sizes) { const k = `${p.id}|${z.label}`; if (Number.isInteger(s[k]) && s[k] > 0 && s[k] < 100) order[k] = s[k]; }
} catch { /* storage blocked: still works for this visit */ }
const items = () => Object.entries(order).map(([k, n]) => { const [id, size] = k.split("|"), p = byId(id), z = p.sizes.find(z => z.label === size); return { k, n, p, size, what: z.what, price: z.price }; });
function setItem(k, n) {
  n = clamp(n, 0, 99); if (n) order[k] = n; else delete order[k];
  try { localStorage.setItem(KEY, JSON.stringify(order)); } catch { /* fine */ }
  count();
}
function count() {
  const n = items().reduce((a, i) => a + i.n, 0);
  $$("[data-count]").forEach(e => { e.textContent = n; e.hidden = !n; });
}

const full = i => i.what ? `${i.size}: ${i.what}` : i.size;
let often = OFTEN[0];
try { const o = localStorage.getItem("jd-often"); if (OFTEN.includes(o)) often = o; } catch { /* fine */ }
function setOften(o) { often = o; try { localStorage.setItem("jd-often", o); } catch { /* fine */ } }
const oftenPicker = () => `<fieldset class="opts full" id="often"><legend>How often?</legend>${OFTEN.map((o, i) => `<label><input type="radio" name="often" id="o${i}" value="${o}" ${o === often ? "checked" : ""}><span>${o}</span></label>`).join("")}</fieldset>`;
document.addEventListener("change", e => { if (e.target.name === "often") setOften(e.target.value); });

/* ---------- header and footer ---------- */
const here = document.body.dataset.page;
document.body.insertAdjacentHTML("afterbegin", `<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="index.html"><img src="assets/mark.webp" alt="" width="890" height="355">JD Farms</a>
<nav aria-label="Main"><a href="index.html#products">Products</a><a href="index.html#farm">Our farm</a><a class="btn" href="order.html" ${here === "order" ? 'aria-current="page"' : ""}>Order <span data-count hidden>0</span></a></nav></header>`);
$("footer").innerHTML = `<div class="wrap foot"><div><img src="assets/logo.webp" alt="JD Eggs Farm" width="920" height="750" loading="lazy"></div>
<ul>${PRODUCTS.map(p => `<li><a href="product.html?item=${p.id}">${p.name}</a></li>`).join("")}</ul>
<ul><li><a href="order.html">Place an order</a></li><li><a href="${wa("Hello JD Farms, I would like to order.")}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="tel:+${SHOP.phone}">Call ${SHOP.phoneText}</a></li><li><a href="${SHOP.instagram}" target="_blank" rel="noopener">Instagram</a></li></ul>
<p>JD Farms, Amritsar, Punjab<br>Product images are for illustration. Packaging may differ.</p></div>`;
count();

/* ---------- motion: one quiet entrance, eased scroll values ---------- */
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
const reveal = (r = document) => { if (!calm) $$("[data-in]", r).forEach(e => { e.classList.add("rise"); seen.observe(e); }); };
const bar = $(".top"), overTour = () => { const r = $("#table").getBoundingClientRect(); return r.top <= 0 && r.bottom > 90; };
const edge = () => bar.classList.toggle("solid", here !== "home" || (scrollY > 24 && !overTour()));
addEventListener("scroll", edge, { passive: true }); edge();
addEventListener("DOMContentLoaded", () => reveal());
