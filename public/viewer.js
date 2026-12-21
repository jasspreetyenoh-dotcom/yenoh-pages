// The viewer around every sample: asks Desk whether this link may be opened, then shows the
// sample with the Yenoh bar (size switch, feedback pins, approve, WhatsApp).
(() => {
  const slug = location.pathname.replace(/^\/+|\/+$/g, "");
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  // On your computer, ?deskport=3101 points the preview at a test copy of Desk.
  const deskPort = local ? new URLSearchParams(location.search).get("deskport") || sessionStorage.getItem("yp_deskport") || "3100" : "";
  if (local) sessionStorage.setItem("yp_deskport", deskPort);
  const DESK = local ? `http://localhost:${deskPort}` : "https://desk.yenoh.in";
  const API = `${DESK}/api/pages/${encodeURIComponent(slug)}`;
  const FRAME_ROOT = `/sites/${slug}`;

  const $ = (id) => document.getElementById(id);
  const show = (id) => {
    for (const s of ["loading", "pin", "message", "app"]) $(s).hidden = s !== id;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // A random id kept in this browser, so Desk can tell one visitor from five.
  let visitor = "";
  try {
    visitor = localStorage.getItem("yp_visitor") || "";
    if (!visitor) localStorage.setItem("yp_visitor", (visitor = crypto.randomUUID()));
  } catch {
    visitor = "v-" + Math.random().toString(36).slice(2);
  }
  const screenType = () => (innerWidth < 760 ? "phone" : innerWidth < 1100 ? "tablet" : "desktop");

  const state = { token: "", comments: [], whatsapp: "917986704293", title: "Website sample", approved: null, commenting: false, page: "/", device: "desktop", draft: null };

  async function call(path, body) {
    const res = await fetch(API + path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ visitor, device: screenType(), token: state.token, ...body }),
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  }

  function waLink(text) {
    return `https://wa.me/${state.whatsapp}?text=${encodeURIComponent(text)}`;
  }

  function message(title, text) {
    $("message-title").textContent = title;
    $("message-text").textContent = text;
    $("message-wa").href = waLink(`Hi Yenoh, I tried to open the website sample: ${location.href}`);
    show("message");
  }

  function applyInfo(d) {
    if (d.whatsapp) state.whatsapp = d.whatsapp;
    if (d.title) state.title = d.title;
    document.title = `${state.title} · Sample by Yenoh`;
    document.querySelectorAll("[data-title]").forEach((el) => (el.textContent = state.title));
  }

  function setPass(token) {
    state.token = token;
    const secure = location.protocol === "https:" ? "; secure" : "";
    document.cookie = `yp_${slug}=${encodeURIComponent(token)}; path=${FRAME_ROOT}/; max-age=7200; samesite=lax${secure}`;
  }

  function handle({ status, data }) {
    applyInfo(data);
    switch (data.state) {
      case "ok":
        setPass(data.token);
        state.comments = data.comments || [];
        state.approved = data.approved || null;
        return openSample();
      case "pin":
        show("pin");
        $("pin-input").focus();
        return;
      case "off":
        return message("This sample is not available right now", "Yenoh has paused this link. Message us and we will send you a fresh one.");
      case "expired":
        return message("This sample link has expired", "Message Yenoh on WhatsApp and we will send you a new link.");
      case "missing":
        return message("Sample not found", "Please check the link, or message Yenoh on WhatsApp.");
      default:
        return message("Could not open the sample", status ? "Something went wrong on our side. Please try again in a minute." : "Please check your internet connection and try again.");
    }
  }

  async function start() {
    if (!/^[a-z0-9-]{1,80}$/.test(slug)) return message("Sample not found", "Please check the link, or message Yenoh on WhatsApp.");
    try {
      handle(await call("/open", {}));
    } catch {
      handle({ status: 0, data: {} });
    }
  }

  /* ---------------- PIN ---------------- */
  $("pin-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.submitter;
    btn.disabled = true;
    $("pin-err").hidden = true;
    try {
      const r = await call("/unlock", { pin: $("pin-input").value });
      if (r.data.state === "ok" || r.data.state === "off" || r.data.state === "expired") return handle(r);
      $("pin-err").textContent = r.status === 429 ? "Too many wrong tries. Please wait 15 minutes, or message Yenoh." : "That PIN is not right. Please try again.";
      $("pin-err").hidden = false;
      $("pin-input").select();
    } catch {
      $("pin-err").textContent = "Could not check the PIN. Please check your internet and try again.";
      $("pin-err").hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------------- The sample ---------------- */
  const frame = $("frame");

  function openSample() {
    show("app");
    $("wa-btn").href = waLink(`Hi Yenoh, about the website sample (${state.title}): ${location.href}`);
    setDevice(screenType()); // the edge matches what the client is holding
    renderApproved();
    renderNotes();
    frame.src = FRAME_ROOT + "/";
  }

  let switchTimer;
  function setDevice(d) {
    if (state.device === d && $("stage").classList.contains(d)) return;
    const first = !$("stage").classList.contains("desktop") && !$("stage").classList.contains("tablet") && !$("stage").classList.contains("phone");
    state.device = d;
    if (first) {
      $("stage").classList.add(d);
      document.querySelectorAll("[data-device]").forEach((b) => b.classList.toggle("on", b.dataset.device === d));
      return;
    }
    // Dim the page a little while the frame changes shape, so the reflow blends in.
    $("device").classList.add("switching");
    clearTimeout(switchTimer);
    switchTimer = setTimeout(() => {
      $("device").classList.remove("switching");
      drawPins();
    }, 720);
    $("stage").classList.remove("desktop", "tablet", "phone");
    $("stage").classList.add(d);
    document.querySelectorAll("[data-device]").forEach((b) => b.classList.toggle("on", b.dataset.device === d));
    drawPins();
  }
  document.querySelectorAll("[data-device]").forEach((b) => b.addEventListener("click", () => setDevice(b.dataset.device)));

  let retried = false;
  frame.addEventListener("load", async () => {
    let w, doc;
    try {
      w = frame.contentWindow;
      doc = w.document;
    } catch {
      return; // the sample navigated to another website; nothing to add there
    }
    // The pass ran out (after 2 hours): ask Desk again and reload the same page.
    if (doc.title === "Open this sample from its link") {
      if (retried) return;
      retried = true;
      const r = await call("/open", {}).catch(() => ({ status: 0, data: {} }));
      if (r.data.state === "ok") {
        setPass(r.data.token);
        frame.src = w.location.pathname + w.location.search;
      } else handle(r);
      return;
    }
    retried = false;
    revealBar();
    state.page = w.location.pathname.slice(FRAME_ROOT.length) || "/";
    prepareFrame(doc, w);
    drawPins();
  });

  function prepareFrame(doc, w) {
    const style = doc.createElement("style");
    style.textContent = `
      html.yp-commenting, html.yp-commenting * { cursor: crosshair !important; }
      #yp-pins { position: absolute; left: 0; top: 0; width: 100%; height: 0; z-index: 2147483646; pointer-events: none; }
      .yp-pin { position: absolute; transform: translate(-50%, -100%); pointer-events: auto; cursor: pointer;
        min-width: 28px; height: 28px; padding: 0 6px; border-radius: 14px 14px 14px 2px; background: #1E1E1E; color: #F6C000;
        border: 2px solid #F6C000; font: 800 13px/24px system-ui, sans-serif; text-align: center; box-shadow: 2px 2px 0 rgba(0,0,0,.35); }
      .yp-pin.draft { background: #F6C000; color: #1E1E1E; border-color: #1E1E1E; }
      .yp-pin.flash { animation: yp-flash .9s ease 2; }
      @keyframes yp-flash { 50% { transform: translate(-50%, -100%) scale(1.35); } }`;
    doc.head.appendChild(style);
    const pins = doc.createElement("div");
    pins.id = "yp-pins";
    doc.documentElement.appendChild(pins);
    doc.documentElement.classList.toggle("yp-commenting", state.commenting);

    doc.addEventListener(
      "click",
      (e) => {
        if (state.commenting) {
          if (e.target.closest?.(".yp-pin")) return;
          e.preventDefault();
          e.stopPropagation();
          const width = doc.documentElement.scrollWidth || 1;
          const rect = frame.getBoundingClientRect();
          startNote({ x: Math.round((e.pageX / width) * 1000) / 10, y: Math.round(e.pageY), screenX: rect.left + e.clientX, screenY: rect.top + e.clientY });
          return;
        }
        // Links to other websites (booking pages, social media) open in a new tab,
        // because many of them refuse to be shown inside another page.
        const a = e.target.closest?.("a[href]");
        if (a && !a.href.startsWith("javascript:")) {
          const to = new URL(a.href, w.location.href);
          if (to.origin !== w.location.origin) {
            e.preventDefault();
            window.open(to.href, "_blank", "noopener");
          } else if (!to.pathname.startsWith(FRAME_ROOT + "/") && to.pathname !== FRAME_ROOT) {
            e.preventDefault(); // stay inside this sample
          }
        }
      },
      true
    );
  }

  /* ---------------- First seconds: only the sample, then the Yenoh bar ---------------- */
  const remember = (k, v) => {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch {}
  };
  let barTimer = null;
  function revealBar() {
    if (barTimer !== null) return; // only on the first page load
    // First time on this sample: 5 seconds of just the design. Coming back: a short pause.
    const firstTime = !remember("yp_seen_" + slug);
    barTimer = setTimeout(() => {
      $("app").classList.remove("intro");
      remember("yp_seen_" + slug, "1");
      if (remember("yp_toured")) return;
      // Start the tour once the bar has finished sliding in, so the spotlight lands on the buttons.
      let started = false;
      const go = () => {
        if (started) return;
        started = true;
        setTimeout(startTour, 350);
      };
      document.querySelector(".bar").addEventListener("transitionend", (e) => e.propertyName === "margin-top" && go(), { once: false });
      setTimeout(go, 1600);
    }, firstTime ? 5000 : 1500);
  }

  /* ---------------- Guided tour ---------------- */
  const TOUR = [
    { el: "bar-title", title: "This is your website sample", text: "Scroll and click around. Everything works like the real website." },
    { el: "devices", title: "See it on any screen", text: "Switch between desktop, tablet and phone to check how it looks." },
    { el: "comment-btn", title: "Want a change?", text: "Tap Feedback, then tap the exact spot on the page and write your note." },
    { el: "approve-btn", title: "Happy with it?", text: "Tap Approve to tell Yenoh the design is ready to go." },
    { el: "wa-btn", title: "Questions?", text: "Chat with the Yenoh team on WhatsApp anytime." },
  ];
  let tourSteps = [];
  let tourAt = 0;
  const visible = (el) => el && el.offsetParent !== null && el.getBoundingClientRect().width > 0;
  function startTour() {
    tourSteps = TOUR.filter((t) => visible(document.querySelector("#" + t.el + ", ." + t.el)));
    if (!tourSteps.length || $("app").hidden) return;
    tourAt = 0;
    $("tour-dots").innerHTML = tourSteps.map(() => "<i></i>").join("");
    $("tour").hidden = false;
    showTourStep();
  }
  // Keeps the spotlight and tip on the current button, even while things move or resize.
  let tourFrame = 0;
  function positionTour() {
    const t = tourSteps[tourAt];
    const el = t && document.querySelector("#" + t.el + ", ." + t.el);
    if (!el || $("tour").hidden) return;
    const r = el.getBoundingClientRect();
    const pad = 6;
    const spot = $("tour-spot").style;
    spot.left = r.left - pad + "px";
    spot.top = r.top - pad + "px";
    spot.width = r.width + pad * 2 + "px";
    spot.height = r.height + pad * 2 + "px";
    const tip = $("tour-tip");
    const left = Math.min(Math.max(12, r.left + r.width / 2 - 145), innerWidth - 302);
    tip.style.left = left + "px";
    tip.style.top = r.bottom + 18 + "px";
    tip.style.setProperty("--ax", Math.min(270, Math.max(20, r.left + r.width / 2 - left)) + "px");
    tourFrame = requestAnimationFrame(positionTour);
  }
  function showTourStep() {
    const t = tourSteps[tourAt];
    cancelAnimationFrame(tourFrame);
    positionTour();
    const text = $("tour-text");
    text.innerHTML = `<b>${esc(t.title)}</b><p>${esc(t.text)}</p>`;
    text.style.animation = "none";
    void text.offsetWidth;
    text.style.animation = "";
    [...$("tour-dots").children].forEach((d, i) => d.classList.toggle("on", i === tourAt));
    const last = tourAt === tourSteps.length - 1;
    $("tour-next").textContent = last ? "Got it" : "Next";
    $("tour-skip").hidden = last;
  }
  function endTour() {
    cancelAnimationFrame(tourFrame);
    $("tour").hidden = true;
    remember("yp_toured", "1");
  }
  $("tour-next").addEventListener("click", () => {
    if (tourAt >= tourSteps.length - 1) return endTour();
    tourAt++;
    showTourStep();
  });
  $("tour-skip").addEventListener("click", endTour);
  $("help-btn").addEventListener("click", startTour);

  /* ---------------- Feedback ---------------- */
  function setCommenting(on) {
    state.commenting = on;
    $("comment-btn").classList.toggle("on", on);
    $("hint").hidden = !on;
    if (on) $("drawer").hidden = false;
    try {
      const doc = frame.contentDocument;
      if (!doc.getElementById("yp-pins")) {
        // the sample loaded before the viewer was ready: set it up now
        state.page = frame.contentWindow.location.pathname.slice(FRAME_ROOT.length) || "/";
        prepareFrame(doc, frame.contentWindow);
        drawPins();
      }
      doc.documentElement.classList.toggle("yp-commenting", on);
    } catch {}
    if (!on) closeNote();
  }
  $("comment-btn").addEventListener("click", () => setCommenting(!state.commenting));
  $("hint-done").addEventListener("click", () => setCommenting(false));
  $("drawer-close").addEventListener("click", () => {
    $("drawer").hidden = true;
    setCommenting(false);
  });
  $("general-btn").addEventListener("click", () => {
    const r = $("hint").getBoundingClientRect();
    startNote({ x: null, y: null, screenX: innerWidth / 2, screenY: r.bottom + 10 });
  });

  function startNote(spot) {
    state.draft = { ...spot, page: state.page };
    const form = $("note-form");
    form.hidden = false;
    const left = Math.min(Math.max(10, spot.screenX - 20), innerWidth - form.offsetWidth - 10);
    const top = Math.min(spot.screenY + 14, innerHeight - form.offsetHeight - 10);
    form.style.left = left + "px";
    form.style.top = Math.max(10, top) + "px";
    $("note-where").textContent = spot.x == null ? "General note about this page" : "Your note for this spot";
    $("note-err").hidden = true;
    try {
      $("note-name").value = localStorage.getItem("yp_name") || "";
    } catch {}
    $("note-name").hidden = !!$("note-name").value;
    drawPins();
    $("note-text").focus();
  }
  function closeNote() {
    state.draft = null;
    $("note-form").hidden = true;
    $("note-text").value = "";
    drawPins();
  }
  $("note-cancel").addEventListener("click", closeNote);

  $("note-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.submitter;
    const name = $("note-name").value.trim();
    const body = $("note-text").value.trim();
    if (!name || !body || !state.draft) return;
    btn.disabled = true;
    try {
      const d = state.draft;
      const r = await call("/comment", { name, body, page: d.page, x: d.x, y: d.y, view: state.device });
      if (r.status !== 200) throw new Error(r.data.error || "Not saved");
      try {
        localStorage.setItem("yp_name", name);
      } catch {}
      state.comments = r.data.comments || state.comments;
      closeNote();
      renderNotes();
      toast("Thanks! Your note was sent to Yenoh.");
    } catch (err) {
      $("note-err").textContent = err.message === "Not saved" ? "Your note could not be sent. Please try again." : err.message;
      $("note-err").hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  function numbered() {
    return state.comments.map((c, i) => ({ ...c, n: i + 1 }));
  }

  function renderNotes() {
    const list = numbered();
    $("comment-count").textContent = list.length;
    $("comment-count").hidden = list.length === 0;
    $("drawer-empty").hidden = list.length > 0;
    $("notes").innerHTML = list
      .map(
        (c) => `<li data-id="${c.id}">
          <div class="meta"><span class="num">${c.n}</span><b>${esc(c.name)}</b><span>${esc(pageLabel(c.page))}${c.x == null ? " · general" : c.view ? " · " + ({ desktop: "desktop", tablet: "tablet", phone: "phone" }[c.view] || "") : ""}</span></div>
          <p>${esc(c.body)}</p></li>`
      )
      .join("");
    drawPins();
  }
  const pageLabel = (p) => (p === "/" || p === "/index.html" ? "Home" : decodeURIComponent(p.replace(/^\//, "").replace(/\.html$/, "")));

  $("notes").addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    const c = numbered().find((x) => String(x.id) === li.dataset.id);
    if (!c) return;
    const same = (a, b) => a.replace(/\/index\.html$/, "/") === b.replace(/\/index\.html$/, "/");
    const canSwitch = document.querySelector(".devices").offsetParent !== null; // no size switch on phones
    const needDevice = canSwitch && c.view && c.view !== state.device && c.x != null;
    if (needDevice) setDevice(c.view);
    if (!same(c.page, state.page)) {
      frame.src = FRAME_ROOT + c.page;
      frame.addEventListener("load", () => focusPin(c), { once: true });
    } else setTimeout(() => focusPin(c), needDevice ? 760 : 0);
  });

  function focusPin(c) {
    if (c.x == null) return;
    try {
      const w = frame.contentWindow;
      w.scrollTo({ top: Math.max(0, c.y - w.innerHeight / 2), behavior: "smooth" });
      const pin = w.document.querySelector(`.yp-pin[data-id="${c.id}"]`);
      pin?.classList.remove("flash");
      void pin?.offsetWidth;
      pin?.classList.add("flash");
    } catch {}
  }

  function drawPins() {
    let doc;
    try {
      doc = frame.contentDocument;
    } catch {
      return;
    }
    const box = doc?.getElementById("yp-pins");
    if (!box) return;
    const here = (p) => p.replace(/\/index\.html$/, "/") === state.page.replace(/\/index\.html$/, "/");
    // A pin only makes sense on the screen size it was left on, because the layout changes.
    const pins = numbered().filter((c) => c.x != null && here(c.page) && (!c.view || c.view === state.device));
    let html = pins.map((c) => `<div class="yp-pin" data-id="${c.id}" title="${esc(c.name)}: ${esc(c.body)}" style="left:${c.x}%;top:${c.y}px">${c.n}</div>`).join("");
    if (state.draft && state.draft.x != null) html += `<div class="yp-pin draft" style="left:${state.draft.x}%;top:${state.draft.y}px">+</div>`;
    box.innerHTML = html;
    box.querySelectorAll(".yp-pin[data-id]").forEach((p) =>
      p.addEventListener("click", (e) => {
        e.stopPropagation();
        $("drawer").hidden = false;
        const li = document.querySelector(`#notes li[data-id="${p.dataset.id}"]`);
        li?.scrollIntoView({ block: "nearest", behavior: "smooth" });
        li?.classList.add("flash");
        setTimeout(() => li?.classList.remove("flash"), 1500);
      })
    );
  }

  /* ---------------- Approve ---------------- */
  function renderApproved() {
    const b = $("approve-btn");
    b.classList.toggle("done", !!state.approved);
    b.classList.toggle("yellow", !state.approved);
    b.querySelector("span").textContent = state.approved ? "Approved" : "Approve";
    b.title = state.approved ? `Approved by ${state.approved.name}` : "Approve this design";
  }
  $("approve-btn").addEventListener("click", () => {
    if (state.approved) {
      const when = new Date(state.approved.at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
      return toast(`Approved by ${state.approved.name} on ${when}. Thank you!`);
    }
    try {
      $("approve-name").value = localStorage.getItem("yp_name") || "";
    } catch {}
    $("approve-err").hidden = true;
    $("approve-modal").hidden = false;
    $("approve-name").focus();
  });
  $("approve-cancel").addEventListener("click", () => ($("approve-modal").hidden = true));
  $("approve-modal").addEventListener("click", (e) => {
    if (e.target.id === "approve-modal") $("approve-modal").hidden = true;
  });
  $("approve-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.submitter;
    btn.disabled = true;
    try {
      const name = $("approve-name").value.trim();
      const r = await call("/approve", { name, note: $("approve-note").value.trim() });
      if (r.status !== 200) throw new Error();
      try {
        localStorage.setItem("yp_name", name);
      } catch {}
      state.approved = r.data.approved;
      $("approve-modal").hidden = true;
      renderApproved();
      toast("Thank you! Yenoh has been told you approved the design.");
    } catch {
      $("approve-err").textContent = "Could not send your approval. Please try again.";
      $("approve-err").hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("tour").hidden) return endTour();
    if (!$("approve-modal").hidden) $("approve-modal").hidden = true;
    else if (!$("note-form").hidden) closeNote();
    else if (state.commenting) setCommenting(false);
  });

  let toastTimer;
  function toast(text) {
    $("toast").textContent = text;
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($("toast").hidden = true), 3800);
  }

  start();
})();
