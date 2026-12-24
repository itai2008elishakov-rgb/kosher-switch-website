// Motion for every page of the Kosher Switch website.
// One scroll listener drives everything through requestAnimationFrame, and only
// transform/opacity change, so it stays smooth. Reduced motion shows final states.
(() => {
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || root.classList.contains("still");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const nav = document.querySelector(".gnav");
  // The page scrolls inside #page; the menu bar lives outside it, so it can never move while scrolling.
  const page = document.getElementById("page") || document.scrollingElement;
  const scroller = page === document.scrollingElement ? window : page;
  const scrollTop = () => page.scrollTop;
  const base = new URL(".", document.currentScript.src).href;

  // Everything the search can find.
  const INDEX = [
    ["Home", "", "kosher phone start overview"], ["Our advice: no browser", "#advice", "browser filter internet"], ["Questions", "#faq", "faq help"],
    ["Contact us", "#contact", "email write support help outlook"],
    ["Kosher Switch for Android", "android/", "samsung pixel xiaomi galaxy download apk"], ["Download for Android", "android/#download", "apk install"],
    ["Safe internet & the Kosher Browser", "android/#safe", "filter safesearch pictures youtube browser"], ["Android features", "android/#features", "siddur luach notes weather assistant keypad"],
    ["Android tour", "android/#tour", "screens switch keypad drawer"], ["Set up Android with a QR code", "android/#setup", "setup install device owner adb reset qr computer"],
    ["Which phones work", "android/#phones", "samsung pixel qin keypad tablet"],
    ["Kosher Switch for iPhone", "iphone/", "apple screen time app store ios"], ["iPhone screens", "iphone/#screens", "siddur luach assistant"],
    ["Kosher wallpaper for iPhone", "iphone/#wallpaper", "focus lock screen download"], ["iPhone privacy", "iphone/#privacy", "data screen time"],
    ["Kosher Switch for Schools", "schools/", "school yeshiva students tablet teachers"], ["Compare with filters", "schools/#compare", "filter flip phone dns compare"],
    ["Privacy Policy", "privacy/", "data personal information gdpr"], ["Terms of Use", "terms/", "legal conditions license"], ["Site Map", "sitemap/", "all pages"],
    ["Kosher filter for Android and iPhone", "kosher-filter/", "kosher filter samsung iphone block websites bypass kosher phone"],
  ].map(([t, h, k]) => {
    const words = (t + " " + k).toLowerCase();
    return { t, h: base + h, k: words + " " + words.replace(/\s+/g, "") }; // "set up" also matches "setup"
  });
  if (root.lang === "he") {
    const HE = ["בית", "העצה שלנו: בלי דפדפן", "שאלות", "צרו קשר", "Kosher Switch לאנדרואיד", "הורדה לאנדרואיד", "אינטרנט בטוח והדפדפן הכשר", "תכונות באנדרואיד",
      "סיור באנדרואיד", "התקנה עם קוד QR", "אילו טלפונים מתאימים", "Kosher Switch לאייפון", "מסכים באייפון", "רקע כשר לאייפון", "פרטיות באייפון",
      "Kosher Switch לבתי ספר", "השוואה לסינונים", "מדיניות פרטיות", "תנאי שימוש", "מפת האתר", "סינון כשר לאנדרואיד ולאייפון"];
    const HEK = ["ראשי", "דפדפן סינון", "עזרה", "מייל תמיכה", "סמסונג שיאומי פיקסל", "התקנה", "סינון תמונות", "סידור לוח פתקים מזג אוויר עוזר", "מסכים", "התקנה הגדרה מחשב", "סמסונג קין",
      "אפל אייפון", "סידור לוח", "רקע פוקוס", "נתונים", "בית ספר ישיבה תלמידים טאבלט", "השוואה סינון", "פרטיות מידע", "תנאים", "דפים", "סינון כשר פילטר סמסונג אייפון חסימת אתרים טלפון כשר"];
    INDEX.forEach((e, i) => { e.t = HE[i]; e.h = e.h.replace(base, base + "he/"); e.k += " " + HE[i] + " " + HEK[i]; });
  }
  const QUICK = [0, 4, 11, 15, 5, 17].map(i => INDEX[i]);
  const renderResults = (box, q) => {
    q = q.trim().toLowerCase();
    const hits = q ? INDEX.filter(e => q.split(/\s+/).every(w => e.k.includes(w))).slice(0, 7) : QUICK;
    const he = root.lang === "he";
    box.innerHTML = `<h5>${q ? (he ? "תוצאות" : "Results") : (he ? "קישורים מהירים" : "Quick links")}</h5>` + (hits.length
      ? hits.map((e, i) => `<a href="${e.h}"${i === 0 && q ? ' class="sel"' : ""}>${e.t}</a>`).join("")
      : `<p class="none">${he ? "לא נמצא. נסו ”אנדרואיד“, ”התקנה“ או ”פרטיות“." : "Nothing found. Try “Android”, “setup” or “privacy”."}</p>`);
  };

  // Flyout panels under the bar (hover on a computer, click/keyboard everywhere).
  const dim = document.querySelector(".dim");
  let openFly = null, flyTimer;
  const showFly = id => {
    clearTimeout(flyTimer);
    document.querySelectorAll(".fly").forEach(f => f.classList.toggle("open", f.id === id));
    if (dim) dim.classList.toggle("on", !!id);
    openFly = id;
    if (id === "fly-search") { const i = document.querySelector("#fly-search input"); renderResults(document.querySelector("#fly-search .results"), i.value); setTimeout(() => i.focus(), 80); }
  };
  document.querySelectorAll("[data-fly]").forEach(b => {
    b.addEventListener("mouseenter", () => { if (b.dataset.fly !== "fly-search") { clearTimeout(flyTimer); flyTimer = setTimeout(() => showFly(b.dataset.fly), 140); } });
    b.addEventListener("click", e => { if (b.tagName === "BUTTON") { e.preventDefault(); showFly(openFly === b.dataset.fly ? null : b.dataset.fly); } });
  });
  if (nav) nav.addEventListener("mouseleave", () => { if (openFly !== "fly-search") { clearTimeout(flyTimer); flyTimer = setTimeout(() => showFly(null), 220); } });
  if (nav) nav.addEventListener("mouseenter", () => { if (openFly && openFly !== "fly-search") clearTimeout(flyTimer); });
  document.querySelectorAll(".gnav .items > a:not([data-fly])").forEach(a => a.addEventListener("mouseenter", () => { if (openFly !== "fly-search") { clearTimeout(flyTimer); flyTimer = setTimeout(() => showFly(null), 140); } }));
  if (dim) dim.addEventListener("click", () => showFly(null));
  const searchKeys = (input, box) => {
    input.addEventListener("input", () => renderResults(box, input.value));
    input.addEventListener("keydown", e => {
      const links = [...box.querySelectorAll("a")];
      let i = links.findIndex(a => a.classList.contains("sel"));
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); i = (i + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
        links.forEach((a, k) => a.classList.toggle("sel", k === i));
      } else if (e.key === "Enter" && links.length) { e.preventDefault(); location.href = (links[i] || links[0]).href; }
    });
  };
  const fs = document.querySelector("#fly-search");
  if (fs) searchKeys(fs.querySelector("input"), fs.querySelector(".results"));

  // Phone menu: full screen, with sub-menus and search.
  const menuBtn = document.querySelector(".menu-btn");
  const sheet = document.querySelector(".sheet");
  const setMenu = open => {
    root.classList.toggle("menu-open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", open);
    page.style.overflow = open ? "hidden" : "";
    if (!open && sheet) { sheet.classList.remove("sub"); sheet.querySelectorAll(".lvl2").forEach(l => l.classList.remove("on")); }
  };
  if (menuBtn) menuBtn.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
  if (sheet) {
    sheet.querySelectorAll("[data-sub]").forEach(b => b.addEventListener("click", () => {
      sheet.classList.add("sub"); sheet.querySelector("#" + b.dataset.sub).classList.add("on"); sheet.scrollTop = 0;
    }));
    sheet.querySelectorAll(".back").forEach(b => b.addEventListener("click", () => { sheet.classList.remove("sub"); sheet.querySelectorAll(".lvl2").forEach(l => l.classList.remove("on")); }));
    sheet.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
    const mi = sheet.querySelector(".msearch input"), mr = sheet.querySelector(".results");
    if (mi && mr) { searchKeys(mi, mr); mi.addEventListener("input", () => mr.style.display = mi.value ? "" : "none"); mr.style.display = "none"; }
  }
  addEventListener("keydown", e => { if (e.key === "Escape") { setMenu(false); showFly(null); } });

  // Footer columns fold open on phones.
  document.querySelectorAll(".foot .dir h4").forEach(h => h.addEventListener("click", () => h.parentElement.classList.toggle("open")));

  // Reveal on scroll; children of [data-stagger] come in one after another.
  // Headlines rise word by word out of a mask.
  if (!still) document.querySelectorAll(".display.rv, .title.rv, .final .title").forEach(el => {
    el.classList.remove("rv"); el.classList.add("sp");
    let k = 0;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 1) return walk(c);
      if (c.nodeType !== 3 || !c.data.trim()) return;
      const f = document.createDocumentFragment();
      c.data.split(/(\s+)/).forEach(w => {
        if (!w.trim()) return f.append(w);
        const m = document.createElement("span"), i = document.createElement("span");
        m.className = "m"; i.textContent = w; i.style.setProperty("--k", k++); m.append(i); f.append(m);
      });
      c.replaceWith(f);
    });
    walk(el);
  });
  document.querySelectorAll("[data-stagger]").forEach(g => [...g.children].forEach((c, i) => {
    c.classList.add("rv"); c.style.setProperty("--i", i % 6);
  }));
  const APPEAR = ".rv, .sp, .final .wrap";
  if (still) document.querySelectorAll(APPEAR).forEach(el => el.classList.add("in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(APPEAR).forEach(el => io.observe(el));
    // Whatever is already on screen comes in right after the first paint.
    setTimeout(() => document.querySelectorAll(APPEAR).forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight * 0.95) { el.classList.add("in"); io.unobserve(el); }
    }), 60);
  }

  // Words that light up as you read: split the text into words once.
  const wordBlocks = [...document.querySelectorAll("[data-words]")].map(el => {
    const gold = new Set((el.dataset.gold || "").split("|").filter(Boolean));
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    const spans = words.map((w, i) => {
      const s = document.createElement("span");
      s.className = "w" + ([...gold].some(g => w.replace(/[.,:]/g, "") === g) ? " g" : "");
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
      return s;
    });
    if (still) spans.forEach(s => s.classList.add("lit"));
    return { el, spans };
  });

  // Pinned scenes: --p goes 0 → 1 while the scene scrolls past; past halfway it turns kosher.
  const scenes = [...document.querySelectorAll(".scene, .versus, .fleet, .tale")];
  const stepOf = (s, p) => {
    if (s.classList.contains("tale")) {
      const n = s.querySelectorAll(".tale-txt > div").length;
      const i = Math.min(n - 1, Math.floor(p * n * 0.999));
      if (s.dataset.i !== String(i)) {
        s.querySelectorAll(".scr img").forEach(el => el.classList.toggle("was", el.classList.contains("on")));
        s.dataset.i = i;
        s.querySelectorAll(".tale-txt > div, .tale .scr img, .tale .dots i").forEach(el => el.classList.toggle("on", +el.dataset.i === i));
      }
    }
    if (s.classList.contains("fleet")) {
      const devs = [...s.querySelectorAll(".dev")];
      let n = 0;
      devs.forEach((d, i) => { const on = p > 0.12 + i * (0.62 / devs.length); d.classList.toggle("on", on); n += on; });
      const c = s.querySelector(".count"); if (c) c.textContent = n;
      s.querySelectorAll(".seg i").forEach((g, i) => g.classList.toggle("on", i < n));
      s.classList.toggle("done", n === devs.length);
    }
  };
  document.querySelectorAll(".tale").forEach(t => ["tale-txt > div", "scr img", "dots i"].forEach(q => t.querySelectorAll("." + q).forEach((el, i) => el.dataset.i = i)));
  if (!still) document.querySelectorAll(".tale").forEach(t => stepOf(t, 0)); // the first screen is there before any scrolling
  if (still) scenes.forEach(s => { s.style.setProperty("--p", 1); s.classList.add("is-on"); s.querySelectorAll(".dev").forEach(d => d.classList.add("on")); stepOf(s, 1); });

  // The menu bar takes the colours of whatever is under it.
  const tones = [...document.querySelectorAll("#page > .night, #page > .hero, #page > .scene")];
  const tone = () => {
    const y = 32;
    const on = tones.some(t => { const r = t.getBoundingClientRect(); return r.top <= y && r.bottom > y && (t.classList.contains("night") || t.classList.contains("is-on")); });
    if (nav && nav._tone !== on) { nav._tone = on; nav.classList.toggle("night", on); }
  };
  // Blue panels widen to the full screen as they arrive.
  const grows = [...document.querySelectorAll(".grow")];
  const compass = document.querySelector("[data-compass]");
  // Depth: some phones drift a little slower than the page; gallery phones turn as they pass the middle.
  const drift = [...document.querySelectorAll(".pic .art .dev, .product .dev, #parents .dev, .schools-band .dev")];
  drift.forEach(d => d.classList.add("drift"));
  document.querySelectorAll(".vs tr").forEach((r, i) => r.style.setProperty("--row", i));
  const turn = g => {
    const w = innerWidth;
    for (const f of g.children) {
      const r = f.getBoundingClientRect(), c = clamp((r.left + r.width / 2 - w / 2) / (w * 0.6), -1, 1);
      f.style.setProperty("--c", c.toFixed(3)); f.style.setProperty("--c2", Math.abs(c).toFixed(3));
    }
  };
  if (!still) document.querySelectorAll(".gallery").forEach(g => {
    let t = false;
    const go = () => { if (!t) { t = true; requestAnimationFrame(() => { turn(g); t = false; }); } };
    g.addEventListener("scroll", go, { passive: true }); addEventListener("resize", go); turn(g);
  });

  const frame = () => {
    const vh = innerHeight;
    const sc = scrollTop() > 8;
    if (nav && nav._sc !== sc) { nav._sc = sc; nav.classList.toggle("scrolled", sc); }
    tone();
    if (still) return;
    for (const g of grows) {
      const t = g.getBoundingClientRect().top;
      const v = clamp((vh - t) / (vh * 0.75)).toFixed(3);
      if (g._g !== v) { g._g = v; g.style.setProperty("--g", v); }
    }
    for (const d of drift) {
      const r = d.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      const v = Math.round(clamp((r.top + r.height / 2) / vh, 0, 1) * 56 - 28);
      if (d._v !== v) { d._v = v; d.style.setProperty("--v", v); }
    }
    if (compass) {
      const r = compass.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const k = clamp((vh - r.top) / (vh * 0.5 + r.height * 0.75)), left = Math.round(121 * Math.pow(1 - k, 1.6));
        if (compass._l !== left) {
          compass._l = left;
          compass.style.setProperty("--rot", -129 - left + "deg");
          compass.querySelector("b").textContent = left + "°";
          compass.classList.toggle("locked", left === 0);
          const w = compass.querySelector(".read span"); w.textContent = left ? w.dataset.turn : w.dataset.there;
        }
      }
    }
    for (const s of scenes) {
      if (!s._near) continue;
      const r = s.getBoundingClientRect();
      // The film finishes at 80% of its scroll, then holds the last frame for a moment.
      const p = clamp(-r.top / (r.height - vh) / 0.8);
      const pv = p.toFixed(3);
      if (s._p === pv) continue;
      s._p = pv;
      s.style.setProperty("--p", pv);
      stepOf(s, p);
      if (!s.classList.contains("scene") || s.dataset.manual) continue;
      const on = p > 0.42;
      if (on !== s.classList.contains("is-on")) {
        s.classList.toggle("is-on", on);
        s.querySelectorAll(".dev").forEach(d => d.classList.toggle("on", on));
        const sw = s.querySelector(".switch-ui"); if (sw) sw.setAttribute("aria-pressed", on);
      }
    }
    for (const { el, spans } of wordBlocks) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.4));
      const n = Math.round(p * spans.length);
      if (el._n === n) continue;
      el._n = n;
      spans.forEach((w, i) => w.classList.toggle("lit", i < n));
    }
  };
  // Only films near the screen do any work while scrolling.
  const near = new IntersectionObserver(es => es.forEach(e => { e.target._near = e.isIntersecting; }), { rootMargin: "100% 0px 100% 0px" });
  scenes.forEach(s => { s._near = true; near.observe(s); });
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } };
  scroller.addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  frame();
  if (page !== document.scrollingElement && !location.hash) page.focus({ preventScroll: true });

  // Tappable open/kosher switches. Inside a scene, a tap takes over from scrolling.
  document.querySelectorAll(".switch-ui").forEach(t => {
    const host = t.closest(".scene, .switch-host");
    t.addEventListener("click", () => {
      const on = !host.classList.contains("is-on");
      if (host.classList.contains("scene")) host.dataset.manual = "1";
      host.classList.toggle("is-on", on);
      host.querySelectorAll(".dev").forEach(d => d.classList.toggle("on", on));
      t.setAttribute("aria-pressed", on);
      if (navigator.vibrate) navigator.vibrate(10);
    });
  });

  // The hero turns kosher once by itself; after that the switch belongs to the visitor.
  // The blue spreads out from the switch, so its centre is measured first.
  document.querySelectorAll(".switch-host[data-auto]").forEach(host => {
    const sw = host.querySelector(".switch-ui");
    const aim = () => {
      const r = sw.querySelector(".track").getBoundingClientRect(), h = host.getBoundingClientRect();
      host.style.setProperty("--fx", r.left + r.width / 2 - h.left + "px"); host.style.setProperty("--fy", r.top + r.height / 2 - h.top + "px");
    };
    new MutationObserver(tone).observe(host, { attributes: true, attributeFilter: ["class"] });
    addEventListener("resize", aim); aim();
    sw.addEventListener("click", () => { host.dataset.manual = "1"; });
    const on = () => { if (host.dataset.manual) return; aim(); host.classList.add("is-on"); host.querySelectorAll(".dev").forEach(d => d.classList.add("on")); sw.setAttribute("aria-pressed", true); };
    if (still) on(); else setTimeout(on, 2200);
  });

  // Plans: monthly or yearly.
  document.querySelectorAll("[data-bill]").forEach(b => b.addEventListener("click", () => {
    const y = b.dataset.bill === "y", box = b.parentElement, plans = box.parentElement.querySelector(".plans");
    box.classList.toggle("y", y); plans.classList.toggle("y", y); plans.classList.toggle("m", !y);
    box.querySelectorAll("button").forEach(o => o.setAttribute("aria-pressed", o === b));
  }));

  // Expanding cards: tap opens one on touch screens (a mouse just hovers).
  document.querySelectorAll(".xcards .xc").forEach(c => c.addEventListener("click", () => {
    c.parentElement.querySelectorAll(".xc").forEach(o => o.classList.toggle("open", o === c && !c.classList.contains("open")));
  }));

  // The film: opens full screen and plays; closing pauses it.
  const film = document.querySelector(".film-modal");
  if (film) {
    const v = film.querySelector("video");
    const close = () => { film.classList.remove("on"); v.pause(); page.style.overflow = ""; };
    document.querySelectorAll(".film-open").forEach(b => b.addEventListener("click", () => {
      film.classList.add("on"); page.style.overflow = "hidden"; v.currentTime = 0; v.play().catch(() => {});
    }));
    film.querySelector(".film-close").addEventListener("click", close);
    film.addEventListener("click", e => { if (e.target === film) close(); });
    addEventListener("keydown", e => { if (e.key === "Escape" && film.classList.contains("on")) close(); });
  }

  // Contact form: sent to our mailbox through FormSubmit, without leaving the page.
  document.querySelectorAll(".cform").forEach(form => {
    const status = form.querySelector(".cstatus"), btn = form.querySelector("button");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      if (f._honey) return;
      let bad = false;
      form.querySelectorAll("[required]").forEach(el => {
        const wrong = !el.value.trim() || (el.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value));
        el.classList.toggle("bad", wrong); bad = bad || wrong;
      });
      if (bad) return;
      btn.disabled = true; status.className = "cstatus"; status.textContent = form.dataset.sending;
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 90000);
      try {
        const r = await fetch("https://formsubmit.co/ajax/kosherswitch@outlook.com", {
          method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name: f.name, email: f.email, topic: f.topic, message: f.message,
            _subject: "Kosher Switch website: " + f.topic, _template: "table", _replyto: f.email, _captcha: "false" })
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || String(j.success) !== "true") throw new Error(j.message || r.status);
        status.className = "cstatus ok"; status.textContent = form.dataset.ok; form.reset();
      } catch (err) {
        status.className = "cstatus err"; status.textContent = form.dataset.err + " ";
        // The visitor's text stays in the form, and the link opens an email with it already filled in.
        const a = document.createElement("a"); a.textContent = "support@kosher-switch.com"; a.style.color = "inherit";
        a.href = "mailto:support@kosher-switch.com?subject=" + encodeURIComponent("Kosher Switch: " + f.topic) + "&body=" + encodeURIComponent(f.message + "\n\n" + f.name);
        status.append(a);
      }
      clearTimeout(timer);
      btn.disabled = false;
    });
  });

  // Sticky stories: the device shows the screen of the step in the middle of the view.
  document.querySelectorAll(".story").forEach(story => {
    const steps = [...story.querySelectorAll(".story-step")];
    const shots = [...story.querySelectorAll(".story-stick .scr img")];
    const dots = [...story.querySelectorAll(".dots i")];
    const show = i => [steps, shots, dots].forEach(list => list.forEach((el, k) => el.classList.toggle("on", k === i)));
    const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) show(steps.indexOf(e.target)); }),
      { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(s => sio.observe(s));
    show(0);
  });

  // Galleries: arrow buttons scroll one screen at a time.
  document.querySelectorAll("[data-gallery]").forEach(nav => {
    const g = document.getElementById(nav.dataset.gallery);
    const [prev, next] = nav.querySelectorAll("button");
    const update = () => { prev.disabled = g.scrollLeft < 8; next.disabled = g.scrollLeft > g.scrollWidth - g.clientWidth - 8; };
    const step = d => g.scrollBy({ left: d * Math.max(260, g.clientWidth * 0.7), behavior: still ? "auto" : "smooth" });
    prev.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    g.addEventListener("scroll", update, { passive: true });
    update();
  });

  // Count-up numbers.
  const counters = document.querySelectorAll("[data-count]");
  if (!still) {
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, to = parseFloat(el.dataset.count), t0 = performance.now(), dur = 2600;
      const tick = t => {
        const k = clamp((t - t0) / dur), ease = 1 - Math.pow(1 - k, 4);
        el.textContent = Math.round(to * ease) + (el.dataset.suffix || "");
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    }), { threshold: 0.6 });
    counters.forEach(el => { el.textContent = "0" + (el.dataset.suffix || ""); cio.observe(el); });
  }

  // FAQ: answers open and close smoothly.
  document.querySelectorAll(".faq details").forEach(d => {
    const sum = d.querySelector("summary"), ans = d.querySelector(".ans");
    if (!ans || still) return;
    sum.addEventListener("click", e => {
      e.preventDefault();
      if (d.open) {
        const h = ans.scrollHeight;
        ans.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 380, easing: "cubic-bezier(.22,.9,.24,1)" })
          .onfinish = () => { d.open = false; };
      } else {
        d.open = true;
        const h = ans.scrollHeight;
        ans.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.22,.9,.24,1)" });
      }
    });
  });

  // Gentle tilt toward the pointer on devices marked data-tilt (mouse only).
  if (!still && matchMedia("(pointer: fine)").matches) document.querySelectorAll("[data-tilt]").forEach(el => {
    const max = parseFloat(el.dataset.tilt) || 8;
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
})();
