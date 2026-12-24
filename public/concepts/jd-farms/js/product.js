const P = byId(new URLSearchParams(location.search).get("item")) || PRODUCTS[0];
document.title = `${P.name} | JD Farms, Amritsar`;
$('meta[name="description"]').content = `${P.name} from JD Farms, Amritsar. ${P.line} Order online or on WhatsApp.`;
$("#main").innerHTML = `<section class="detail" style="--tone:${P.tone}">
  <div class="shot">${photo(P, 'sizes="(max-width:860px) 100vw, 55vw" fetchpriority="high"')}</div>
  <div class="info"><span class="local" lang="pa">${P.local}</span><h1>${P.name}</h1><p class="lead">${P.about}</p>
    <fieldset class="opts"><legend>Size</legend>${P.sizes.map((s, i) => `<label><input type="radio" name="size" id="z${i}" value="${s.label}" ${i === 1 ? "checked" : ""}><span>${s.label}</span></label>`).join("")}</fieldset><p class="what" id="what"></p>${oftenPicker()}
    <div class="buy"><div class="step"><button type="button" data-q="-1" aria-label="One less">&minus;</button><output id="q">1</output><button type="button" data-q="1" aria-label="One more">+</button></div><span id="price"></span></div>
    <div class="row"><button class="btn big" type="button" id="now">Order now</button><button class="btn big soft" type="button" id="add">Add to order</button></div>
    <p class="said" id="said" role="status"></p>
    <dl><div><dt>How to use</dt><dd>${P.use}</dd></div><div><dt>Storage</dt><dd>${P.keep}</dd></div><div><dt>Good to know</dt><dd>${P.good}</dd></div></dl></div></section>
<section class="wrap block"><h2>More from the farm</h2><div class="more">${[...PRODUCTS, ...PRODUCTS].slice(PRODUCTS.indexOf(P) + 1, PRODUCTS.indexOf(P) + 5).map(p => `<a href="product.html?item=${p.id}" data-in><span class="pic" style="background:${p.tone}">${photo(p, 'loading="lazy" sizes="(max-width:760px) 45vw, 23vw"')}</span><b>${p.name}</b></a>`).join("")}</div></section>`;
let q = 1;
const size = () => P.sizes.find(s => s.label === $("[name=size]:checked").value);
const sync = () => { $("#q").textContent = q; const s = size(); $("#what").textContent = s.what ? "Inside: " + s.what : ""; $("#price").textContent = s.price == null ? priceText(s) : money(s.price * q); };
const put = () => { const k = `${P.id}|${size().label}`; setItem(k, (order[k] || 0) + q); };
$(".opts").onchange = sync;
$(".step").onclick = e => { const b = e.target.closest("button"); if (b) { q = clamp(q + +b.dataset.q, 1, 50); sync(); } };
$("#add").onclick = () => { put(); $("#said").innerHTML = `${q} x ${size().label} added. <a href="order.html">Go to your order</a>`; };
$("#now").onclick = () => { put(); location.href = "order.html"; };
sync();
