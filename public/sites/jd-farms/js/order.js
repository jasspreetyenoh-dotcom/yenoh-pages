const form = $("#form"), send = $("#send"), fail = $("#fail");
$("#oftenbox").outerHTML = oftenPicker();
const chosen = {}; // which size each row is showing
PRODUCTS.forEach(p => { chosen[p.id] = (p.sizes.find(s => order[`${p.id}|${s.label}`]) || p.sizes[1]).label; });

$("#picks").innerHTML = PRODUCTS.map(p => `<div class="pick" data-id="${p.id}"><span class="pic" style="background:${p.tone}">${photo(p, 'sizes="96px"')}</span>
  <div><b>${p.name}</b><select id="s-${p.id}" aria-label="${p.name} size">${p.sizes.map(s => `<option value="${s.label}" ${s.label === chosen[p.id] ? "selected" : ""}>${s.label}${s.price == null ? "" : ", " + money(s.price)}</option>`).join("")}</select><small class="in"></small></div>
  <div class="step"><button type="button" data-q="-1" aria-label="Less ${p.name}">&minus;</button><output></output><button type="button" data-q="1" aria-label="More ${p.name}">+</button></div></div>`).join("");

const data = () => { const f = new FormData(form); return Object.fromEntries(["name", "phone", "how", "address", "note", "website"].map(k => [k, (f.get(k) || "").trim()])); };
const total = () => { const l = items(); return l.length && l.every(i => i.price != null) ? l.reduce((a, i) => a + i.n * i.price, 0) : null; };
const list = () => items().map(i => `<div class="li"><span>${i.p.name}<small>${full(i)}</small></span><span>${i.n}${i.price == null ? "" : " x " + money(i.price)}</span></div>`).join("");
function draw() {
  $$(".pick").forEach(r => { const n = order[`${r.dataset.id}|${chosen[r.dataset.id]}`] || 0; $("output", r).textContent = n; $(".in", r).textContent = byId(r.dataset.id).sizes.find(z => z.label === chosen[r.dataset.id]).what || ""; r.classList.toggle("on", !!n); $("[data-q='-1']", r).disabled = !n; });
  const t = total(); $("#sum").innerHTML = items().length ? list() + `<div class="li tot"><span>Total</span><span>${t == null ? "Confirmed on call" : money(t)}</span></div>` : `<p class="none">Nothing added yet.</p>`;
}
$("#picks").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (!b) return; const id = b.closest(".pick").dataset.id, k = `${id}|${chosen[id]}`; setItem(k, (order[k] || 0) + +b.dataset.q); say("items"); draw(); });
$("#picks").addEventListener("change", e => { const id = e.target.closest(".pick").dataset.id; chosen[id] = e.target.value; draw(); });
form.addEventListener("change", () => { $("#addr").hidden = data().how !== "Delivery"; });
form.addEventListener("input", e => { if (e.target.name) say(e.target.name); });

function say(k, text = "") { const el = $("#e-" + k); if (!el) return; el.textContent = text; const i = $("#" + k); if (i) i.setAttribute("aria-invalid", !!text); }
function check(d) {
  const digits = d.phone.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, ""), bad = [];
  const rule = (k, ok, text) => { say(k, ok ? "" : text); if (!ok) bad.push(k); };
  rule("items", items().length, "Add at least one product.");
  rule("name", d.name.length > 1, "Enter your name.");
  rule("phone", /^[6-9]\d{9}$/.test(digits), "Enter a 10-digit mobile number so we can call you.");
  rule("address", d.how !== "Delivery" || d.address.length > 7, "Enter your address with PIN code.");
  if (bad.length) { const el = bad[0] === "items" ? $("#picks button[data-q='1']") : $("#" + bad[0]); el.focus({ preventScroll: true }); el.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); return null; }
  return digits;
}
const message = d => ["Hello JD Farms, I would like to order:", "", ...items().map(i => `${i.n} x ${i.p.name} (${full(i)})`), often !== OFTEN[0] && `Repeat: ${often}`, "", d.name && `Name: ${d.name}`, d.phone && `Phone: ${d.phone}`, d.how === "Pickup" ? "I will pick it up" : `Delivery${d.address ? ": " + d.address : ""}`, d.note && `Note: ${d.note}`, "", "Please confirm the price."].filter((l, i, a) => l || (l === "" && a[i - 1] !== "")).join("\n");

$("#viawa").onclick = () => { if (!items().length) return void check(data()); open(wa(message(data())), "_blank", "noopener"); };

let ref = "";
form.addEventListener("submit", async e => {
  e.preventDefault(); fail.textContent = "";
  const d = data(), phone = check(d); if (!phone || send.disabled) return;
  if (d.website) return; // filled only by bots
  if (!SHOP.orderLink) { fail.textContent = "Online orders are not switched on yet. Please use WhatsApp below, your order is ready to send."; return; }
  ref = ref || "JD" + Date.now().toString(36).slice(-6).toUpperCase(); // the same number on a retry, so nothing is entered twice
  send.disabled = true; send.textContent = "Sending";
  try {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000);
    const r = await fetch(SHOP.orderLink, { method: "POST", signal: stop.signal, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ref, name: d.name, phone, how: d.how, often, address: d.how === "Delivery" ? d.address : "", note: d.note, items: items().map(i => ({ name: i.p.name, size: full(i), qty: i.n, price: i.price })), total: total() }) });
    clearTimeout(t); const out = await r.json(); if (!out.ok) throw new Error(out.error);
    $("#ref").textContent = ref; $("#tel").textContent = phone; $("#recap").innerHTML = list();
    order = {}; try { localStorage.removeItem(KEY); } catch { /* fine */ } count();
    $("#main").hidden = true; $("#thanks").hidden = false; scrollTo(0, 0); $("#thanks").focus();
  } catch {
    fail.textContent = "We could not send your order. Please try again, or use WhatsApp below.";
  }
  send.disabled = false; send.textContent = "Place order";
});
draw();
