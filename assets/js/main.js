document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.OWL_ATELIER_IMAGES || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const pad2 = n => String(n).padStart(2, "0");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  /* ── 文案 / 图片注入 ─────────────────────────────── */
  const setSrc = (sel, src) => { const el = $(sel); if (el && src) el.src = src; };
  setSrc("#character", cfg.character);
  setSrc("#avatar", cfg.avatar);
  setSrc("#ending-img", cfg.ending);
  if (cfg.homeBackground) {
    // 相对路径要转成绝对 URL：CSS 变量里的 url() 会按样式表位置解析，用原样相对路径会 404
    let bg;
    try { bg = new URL(cfg.homeBackground, document.baseURI).href; } catch (e) { bg = cfg.homeBackground; }
    root.style.setProperty("--home-bg", `url("${bg}")`);
  }
  if (cfg.site) {
    const t = $("[data-works-title]"); if (t && cfg.site.worksTitle) t.textContent = cfg.site.worksTitle;
    const s = $("[data-works-sub]"); if (s && cfg.site.worksSub) s.textContent = cfg.site.worksSub;
  }

  const seriesOf = item => {
    if (Array.isArray(item.series)) return item.series.slice();   // 显式为空 = 没有图
    const ext = item.ext || "png";
    const dir = item.dir || "";
    const count = Math.max(0, Math.round(item.count === undefined ? 4 : item.count));
    return Array.from({ length: count }, (_, i) => `${dir}${pad2(i + 1)}.${ext}`);
  };

  /* ── 缩略图构图（focus）存取 ─────────────────────── */
  const FOCUS_KEY = "owl-focus";
  let focusStore = {};
  try { focusStore = JSON.parse(localStorage.getItem(FOCUS_KEY) || "{}") || {}; } catch (e) { focusStore = {}; }

  /* ── 作品墙 ─────────────────────────────────────── */
  const galleryEl = $("#gallery-grid");
  (cfg.gallery || []).forEach((item, i) => {
    const fig = document.createElement("figure");
    fig.className = "work reveal" + (item.fit === "contain" ? " fit-contain" : "");
    fig.tabIndex = 0;
    fig.setAttribute("role", "button");
    fig.setAttribute("aria-label", `放大查看：${item.title}`);
    fig.innerHTML =
      `<img loading="lazy" src="${item.src}" alt="${item.title}">` +
      `<figcaption>${item.title}<small>${item.type || ""}</small></figcaption>` +
      `<span class="focus-tag"></span>`;
    const img = fig.querySelector("img");
    if (focusStore[i]) img.style.objectPosition = focusStore[i];
    else if (item.focus) img.style.objectPosition = item.focus;
    galleryEl.appendChild(fig);

    const open = () => { if (galleryEl.classList.contains("is-editing")) return; openWork(galleryEl, fig, item); };
    fig.addEventListener("click", open);
    fig.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });

  if (!galleryEl.querySelector(".work")) {
    const empty = document.createElement("div");
    empty.className = "works-empty";
    empty.textContent = "作品整理中，很快回来 ♡";
    galleryEl.appendChild(empty);
  }

  /* ── 作品墙布局：按原图比例排布，不裁切 ───────────── */
  const GAP = () => (window.innerWidth < 760 ? 9 : 20);
  const PAD = () => (window.innerWidth < 760 ? 6 : 9);

  function layoutGallery() {
    const items = [...galleryEl.querySelectorAll(".work")];
    if (!items.length) { galleryEl.style.height = "auto"; return; }
    const cols = window.innerWidth < 760 ? 2 : 3;
    const W = galleryEl.clientWidth || 1;
    const gap = GAP(), pad = PAD();
    const colW = (W - gap * (cols - 1)) / cols;
    const colH = new Array(cols).fill(0);

    items.forEach(fig => {
      const img = fig.querySelector("img");
      const ar = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : 0.8;
      const wide = ar > 1.3 && cols >= 3;   // 手机不跨列，否则缩略图已是全宽、放大几乎无变化

      let best = 0, top = colH[0], span = 1;
      for (let i = 1; i < cols; i++) if (colH[i] < top - 0.5) { best = i; top = colH[i]; }

      // 横图：优先放在两个高度齐平的相邻列，跨两列；没有齐平的就不跨，避免留洞
      if (wide) {
        for (let i = 0; i + 1 < cols; i++) {
          if (Math.abs(colH[i] - colH[i + 1]) < 6) { best = i; top = Math.max(colH[i], colH[i + 1]); span = 2; break; }
        }
      }

      const w = colW * span + gap * (span - 1);
      const h = Math.round((w - pad * 2) / ar + pad * 2);
      fig.style.left = `${Math.round(best * (colW + gap))}px`;
      fig.style.top = `${Math.round(top)}px`;
      fig.style.width = `${Math.round(w)}px`;
      fig.style.height = `${h}px`;
      for (let i = best; i < best + span; i++) colH[i] = top + h + gap;
    });

    galleryEl.style.height = `${Math.round(Math.max(...colH) - gap)}px`;
  }

  let layoutTimer = 0;
  const scheduleLayout = () => { clearTimeout(layoutTimer); layoutTimer = setTimeout(layoutGallery, 30); };
  galleryEl.querySelectorAll("img").forEach(img => {
    if (!img.complete) { img.addEventListener("load", scheduleLayout, { once: true }); img.addEventListener("error", scheduleLayout, { once: true }); }
  });
  window.addEventListener("resize", scheduleLayout, { passive: true });
  window.addEventListener("load", scheduleLayout);
  layoutGallery();

  /* ── 小收藏 ─────────────────────────────────────── */
  const collectionEl = $("#collection-grid");
  (cfg.collections || []).forEach(item => {
    const list = seriesOf(item);
    const card = document.createElement("article");
    card.className = "mini reveal";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `翻看：${item.title}`);
    if (list.length) {
      card.innerHTML =
        `<img loading="lazy" src="${list[0]}" alt="${item.title}">` +
        `<div>${item.title}<small>${item.type || ""} · ${list.length} 张</small></div>` +
        `<span class="more">翻看 ›</span>`;
    } else {
      card.classList.add("is-empty");
      card.removeAttribute("role");
      card.tabIndex = -1;
      card.innerHTML =
        `<div class="ph">♡</div>` +
        `<div>${item.title}<small>待补充</small></div>`;
    }
    collectionEl.appendChild(card);
    card.addEventListener("click", () => openCollection(item, list, card));
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCollection(item, list, card); }
    });
  });

  /* ── 进场 / 顶栏 ────────────────────────────────── */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  const topbar = $(".topbar");
  const onScroll = () => { if (topbar) topbar.classList.toggle("scrolled", window.scrollY > 6); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── 主题：跟随 / 浅色 / 深色 ───────────────────── */
  const mqDark = window.matchMedia("(prefers-color-scheme: dark)");
  const THEME_KEY = "owl-theme";
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const themeBtn = $("#theme-toggle");
  const themeIcon = themeBtn && themeBtn.querySelector(".ic");
  const themeLabel = themeBtn && themeBtn.querySelector(".lb");

  let pref = "auto";
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") pref = saved;
  } catch (e) {}

  const isDark = () => (pref === "auto" ? mqDark.matches : pref === "dark");

  function paintTheme() {
    const dark = isDark();
    root.classList.toggle("night", dark);
    root.style.colorScheme = dark ? "dark" : "light";
    if (metaTheme) metaTheme.setAttribute("content", dark ? "#6f5b56" : "#f4e8df");
    if (themeIcon) themeIcon.textContent = pref === "auto" ? "◐" : dark ? "☾" : "☼";
    if (themeLabel) themeLabel.textContent = pref === "auto" ? "跟随" : dark ? "深色" : "浅色";
    if (themeBtn) themeBtn.setAttribute("aria-label",
      `主题：${pref === "auto" ? "跟随系统" : pref === "dark" ? "深色" : "浅色"}（当前${dark ? "深色" : "浅色"}），点击切换`);
  }
  paintTheme();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      pref = pref === "auto" ? "light" : pref === "light" ? "dark" : "auto";
      try {
        if (pref === "auto") localStorage.removeItem(THEME_KEY);
        else localStorage.setItem(THEME_KEY, pref);
      } catch (e) {}
      paintTheme();
    });
  }
  const onSystemTheme = () => { if (pref === "auto") paintTheme(); };
  if (mqDark.addEventListener) mqDark.addEventListener("change", onSystemTheme);
  else if (mqDark.addListener) mqDark.addListener(onSystemTheme);

  /* ── 放大查看器 ─────────────────────────────────── */
  const viewer = $("#viewer");
  const frame = $("#viewer-frame");
  const stageEl = $("#viewer-stage");
  const trackEl = $("#viewer-track");
  const dotsEl = $("#viewer-dots");
  const countEl = $("#viewer-count");
  const capTitle = $(".cap-title", viewer);
  const capType = $(".cap-type", viewer);
  const btnPrev = $("#viewer-prev");
  const btnNext = $("#viewer-next");
  const capHeight = () => (window.innerWidth < 760 ? 50 : 56);

  /* 动画参数：线性插值骨架 + 其余画框弹性让位 */
  const OPEN_MS = 640;        // 主动画时长
  const CLOSE_MS = 500;       // 收起时长
  const SIB_LAG = 0.14;       // 其余画框滞后比例（0.1–0.2）
  const SIB_SCALE = 0.76;     // 收缩后的缩放
  const SIB_SHIFT = 46;       // 被挤开的位移 px
  const SIB_OPACITY = 0.5;    // 收缩后的透明度
  const SLIDE_MS = 500;       // 环形切换时长

  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const easeMain = t => 1 - Math.pow(1 - t, 1.55);
  const easeSpring = t => {
    if (t >= 1) return 1;
    const c = 1.55, u = t - 1;
    return 1 + (c + 1) * u * u * u + c * u * u;
  };

  let session = null;
  let closeTimer = 0;
  let pendingClose = null;

  function finishCloseNow() {
    if (!pendingClose) return;
    const fn = pendingClose;
    pendingClose = null;
    fn();
  }

  function geometry(kind, source) {
    const vw = window.innerWidth, vh = window.innerHeight;
    const capH = kind === "work" ? 0 : capHeight();
    let w, h;
    if (kind === "work") {
      // 终点按原图比例：完整显示整张作品
      const img = source.querySelector("img");
      const nw = img.naturalWidth || 1200, nh = img.naturalHeight || 800;
      const maxW = vw - (vw < 760 ? 22 : 110);
      const maxH = vh - (vw < 760 ? 26 : 90) - capH;
      const k = Math.min(maxW / nw, maxH / nh);
      w = Math.round(nw * k); h = Math.round(nh * k);
    } else {
      const availW = Math.min(vw - (vw < 760 ? 22 : 120), 760);
      const availH = vh - (vw < 760 ? 26 : 90) - capH;
      w = Math.round(Math.min(availW, availH));
      h = w;
    }
    return { left: Math.round((vw - w) / 2), top: Math.round((vh - h - capH) / 2), w, h, capH };
  }

  function collectSiblings(container, source, rect) {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const list = [];
    [...container.children].forEach(el => {
      if (!el.getBoundingClientRect) return;
      el.style.transition = "none";          // 逐帧驱动期间关掉 CSS 过渡，避免双重缓动
      if (el === source) { el.classList.add("is-source"); list.push({ el, self: true }); return; }
      const r = el.getBoundingClientRect();
      list.push({
        el,
        dx: Math.sign((r.left + r.width / 2) - cx) || 0,
        dy: Math.sign((r.top + r.height / 2) - cy) || 0
      });
    });
    return list;
  }

  function driveSiblings(list, p) {
    const s = easeSpring(p);
    list.forEach(o => {
      if (o.self) { o.el.style.opacity = String(1 - 0.72 * s); return; }
      const tx = o.dx * SIB_SHIFT * s;
      const ty = o.dy * SIB_SHIFT * s;
      const sc = 1 - (1 - SIB_SCALE) * s;
      o.el.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sc.toFixed(4)})`;
      o.el.style.opacity = String(1 - (1 - SIB_OPACITY) * s);
    });
  }

  function releaseSiblings(list) {
    list.forEach(o => {
      const el = o.el || o;
      el.classList.remove("is-source", "is-pushed");
      el.style.transition = "";              // 先恢复过渡，回位才有动画
      el.style.transform = "";
      el.style.opacity = "";
    });
  }

  function start(kind, container, source, slides, meta) {
    if (session) return;
    finishCloseNow();

    const rect = source.getBoundingClientRect();
    const target = geometry(kind, source);

    const n = slides.length;
    const seq = n > 1 ? [slides[n - 1], ...slides, slides[0]] : slides;
    trackEl.innerHTML = seq.map(s => `<div class="slide"><img src="${s.src}" alt="${s.title || ""}"></div>`).join("");
    viewer.classList.toggle("viewer-collection", kind === "collection");
    viewer.classList.toggle("viewer-work", kind === "work");
    capTitle.textContent = meta.title || "";
    capType.textContent = meta.type || "";
    countEl.textContent = slides.length > 1 ? `1 / ${slides.length}` : "";
    dotsEl.innerHTML = slides.length > 1
      ? slides.map((_, i) => `<i data-i="${i}" class="${i === 0 ? "on" : ""}"></i>`).join("")
      : "";
    dotsEl.querySelectorAll("i").forEach(d => d.addEventListener("click", () => goTo(Number(d.dataset.i))));

    frame.classList.add("noanim");
    frame.style.transition = "";
    frame.style.transform = "none";
    frame.style.transformOrigin = "";
    frame.style.left = `${rect.left}px`;
    frame.style.top = `${rect.top}px`;
    frame.style.width = `${rect.width}px`;
    frame.style.height = `${rect.height}px`;
    frame.style.borderRadius = window.innerWidth < 760 ? "16px" : "20px";

    viewer.hidden = false;
    viewer.classList.add("active", "is-open");
    root.classList.add("is-locked");

    const list = collectSiblings(container, source, rect);
    session = {
      kind, source, container, rect, touched: list, slides, target,
      n, offset: n > 1 ? 1 : 0, index: 0, jumpTimer: 0, raf: 0, uni: null
    };
    setPos(session.offset, false);
    const t0 = performance.now();

    if (kind === "work") {
      // 等比放大：画框宽高比全程不变，w(t)=w0·s，h(t)=h0·s，s:1→S
      const vw = window.innerWidth, vh = window.innerHeight;
      const maxW = vw - (vw < 760 ? 22 : 110);
      const maxH = vh - (vw < 760 ? 26 : 90);
      const S = Math.max(1.05, Math.min(maxW / rect.width, maxH / rect.height));
      const w1 = rect.width * S, h1 = rect.height * S;
      const left = Math.round((vw - w1) / 2), top = Math.round((vh - h1) / 2);
      const dx = rect.left - left, dy = rect.top - top;
      session.uni = { S, dx, dy };

      frame.style.left = `${left}px`;
      frame.style.top = `${top}px`;
      frame.style.width = `${w1.toFixed(2)}px`;
      frame.style.height = `${h1.toFixed(2)}px`;
      frame.style.transformOrigin = "0 0";
      frame.style.transform = `translate(${dx}px,${dy}px) scale(${(1 / S).toFixed(5)})`;

      const step = now => {
        if (!session || session.kind !== "work") return;
        const t = clamp01((now - t0) / OPEN_MS);
        const p = easeMain(t);
        const k = 1 / S + (1 - 1 / S) * p;
        frame.style.transform = `translate(${(dx * (1 - p)).toFixed(2)}px,${(dy * (1 - p)).toFixed(2)}px) scale(${k.toFixed(5)})`;
        driveSiblings(list, clamp01((t - SIB_LAG) / (1 - SIB_LAG)));
        if (t < 1) session.raf = requestAnimationFrame(step);
        else { session.raf = 0; frame.style.transform = "none"; }
      };
      session.raf = requestAnimationFrame(step);
      return;
    }

    const h1 = target.h + target.capH;
    const step2 = now => {
      if (!session || session.kind !== kind) return;
      const t = clamp01((now - t0) / OPEN_MS);
      const p = easeMain(t);
      frame.style.left = `${(rect.left + (target.left - rect.left) * p).toFixed(2)}px`;
      frame.style.top = `${(rect.top + (target.top - rect.top) * p).toFixed(2)}px`;
      frame.style.width = `${(rect.width + (target.w - rect.width) * p).toFixed(2)}px`;
      frame.style.height = `${(rect.height + (h1 - rect.height) * p).toFixed(2)}px`;
      driveSiblings(list, clamp01((t - SIB_LAG) / (1 - SIB_LAG)));
      if (t < 1) session.raf = requestAnimationFrame(step2);
      else {
        session.raf = 0;
        frame.style.left = `${target.left}px`;
        frame.style.top = `${target.top}px`;
        frame.style.width = `${target.w}px`;
        frame.style.height = `${h1}px`;
      }
    };
    session.raf = requestAnimationFrame(step2);
  }

  function openWork(container, source, item) {
    start("work", container, source, [{ src: item.src, title: item.title }], { title: item.title, type: item.type });
  }

  function openCollection(item, list, source) {
    if (!list.length) return;
    start("collection", collectionEl, source,
      list.map(src => ({ src, title: item.title })),
      { title: item.title, type: item.type });
  }

  function setPos(pos, animate) {
    if (!animate || reduceMotion) {
      trackEl.style.transition = "none";
      trackEl.style.transform = `translateX(${-pos * 100}%)`;
      void trackEl.offsetWidth;
      trackEl.style.transition = "";
    } else {
      trackEl.style.transition = "";
      trackEl.style.transform = `translateX(${-pos * 100}%)`;
    }
  }

  function updateUI() {
    countEl.textContent = `${session.index + 1} / ${session.n}`;
    [...dotsEl.children].forEach((d, k) => d.classList.toggle("on", k === session.index));
  }

  function go(dir) {
    if (!session || session.n < 2) return;
    flushJump();
    const n = session.n, cur = session.index;
    const next = (cur + dir + n) % n;
    let pos;
    if (dir > 0 && cur === n - 1) pos = n + 1;
    else if (dir < 0 && cur === 0) pos = 0;
    else pos = next + session.offset;
    session.index = next;
    setPos(pos, true);
    if (pos === n + 1 || pos === 0) {
      session.jumpTimer = setTimeout(() => {
        session.jumpTimer = 0;
        setPos(session.index + session.offset, false);
      }, reduceMotion ? 40 : SLIDE_MS + 20);
    }
    updateUI();
  }

  function flushJump() {
    if (session && session.jumpTimer) {
      clearTimeout(session.jumpTimer);
      session.jumpTimer = 0;
      setPos(session.index + session.offset, false);
    }
  }

  function goTo(i) {
    if (!session || session.n < 2) return;
    flushJump();
    session.index = ((i % session.n) + session.n) % session.n;
    setPos(session.index + session.offset, true);
    updateUI();
  }

  function closeViewer() {
    const s = session;
    if (!s) return;
    if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; }
    session = null;
    root.classList.remove("is-locked");
    viewer.classList.remove("is-open");
    releaseSiblings(s.touched);
    clearTimeout(closeTimer);

    let closeRaf = 0, done = false;
    const finish = () => {
      if (done) return;
      done = true;
      pendingClose = null;
      clearTimeout(closeTimer);
      if (closeRaf) cancelAnimationFrame(closeRaf);
      frame.removeEventListener("transitionend", onEnd);
      viewer.hidden = true;
      viewer.classList.remove("active", "viewer-collection", "viewer-work");
      frame.style.transition = "";
      frame.style.transform = "none";
      frame.style.transformOrigin = "";
      frame.classList.add("noanim");
    };
    const onEnd = e => { if (e.target === frame && e.propertyName === "transform") finish(); };

    if (reduceMotion) { finish(); return; }

    // 作品：等比缩回缩略图（同一个 S 反向），和展开完全对称
    if (s.kind === "work" && s.uni) {
      const { S, dx, dy } = s.uni;
      const c0 = performance.now();
      const step = now => {
        const t = clamp01((now - c0) / CLOSE_MS);
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const p = 1 - e;
        const k = 1 / S + (1 - 1 / S) * p;
        frame.style.transform =
          `translate(${(dx * (1 - p)).toFixed(2)}px,${(dy * (1 - p)).toFixed(2)}px) scale(${k.toFixed(5)})`;
        if (t < 1) closeRaf = requestAnimationFrame(step);
        else finish();
      };
      closeRaf = requestAnimationFrame(step);
      pendingClose = finish;
      closeTimer = setTimeout(finish, CLOSE_MS + 200);
      return;
    }

    // 收藏：比例不同，用 transform 贴回卡片矩形
    const curL = parseFloat(frame.style.left) || 0;
    const curT = parseFloat(frame.style.top) || 0;
    const curW = parseFloat(frame.style.width) || 1;
    const curH = parseFloat(frame.style.height) || 1;
    const sx = s.rect.width / curW;
    const sy = s.rect.height / curH;
    const dx = s.rect.left - curL;
    const dy = s.rect.top - curT;

    frame.classList.remove("noanim");
    frame.style.transition = "none";
    frame.style.transformOrigin = "0 0";
    frame.style.transform = "none";
    void frame.offsetWidth;
    frame.style.transition = "transform .5s cubic-bezier(.36,0,.2,1)";
    frame.style.transform = `translate(${dx}px,${dy}px) scale(${sx},${sy})`;

    frame.addEventListener("transitionend", onEnd);
    pendingClose = finish;
    closeTimer = setTimeout(finish, 700);
  }

  if (viewer) {
    viewer.addEventListener("click", e => {
      if (!session) return;
      // 控件（左右箭头、圆点）不触发关闭
      if (e.target.closest(".viewer-arrow, .viewer-dots")) return;
      // 作品：点哪儿都关（图片本身也算），解决大图占满屏、空白太少不好点的问题
      if (session.kind === "work") { closeViewer(); return; }
      if (e.target.hasAttribute("data-close") || e.target.id === "viewer-close") closeViewer();
    });
    btnPrev.addEventListener("click", e => { e.stopPropagation(); go(-1); });
    btnNext.addEventListener("click", e => { e.stopPropagation(); go(1); });

    document.addEventListener("keydown", e => {
      if (!session) return;
      if (e.key === "Escape") closeViewer();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    });

    let sx0 = 0, sy0 = 0, dragging = false;
    stageEl.addEventListener("pointerdown", e => {
      if (!session || session.n < 2) return;
      dragging = true; sx0 = e.clientX; sy0 = e.clientY;
    });
    stageEl.addEventListener("pointercancel", () => { dragging = false; });
    stageEl.addEventListener("pointerup", e => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - sx0, dy = e.clientY - sy0;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    });
  }

  /* ── 缩略图构图微调 ─────────────────────────────── */
  const focusBtn = $("#focus-toggle");
  const focusOut = $("#focus-out");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const workImgs = () => [...galleryEl.querySelectorAll(".work img")];

  const parseFocus = v => {
    if (!v) return [50, 50];
    const m = String(v).match(/(-?[\d.]+)%\s+(-?[\d.]+)%/);
    if (m) return [parseFloat(m[1]), parseFloat(m[2])];
    const parts = String(v).trim().split(/\s+/);
    const px = parts[0] === "left" ? 0 : parts[0] === "right" ? 100 : 50;
    const py = parts[1] === "top" ? 0 : parts[1] === "bottom" ? 100 : 50;
    return [px, py];
  };

  function paintFocus() {
    workImgs().forEach(img => {
      const fig = img.closest(".work");
      const tag = fig && fig.querySelector(".focus-tag");
      if (tag) {
        const [x, y] = parseFocus(img.style.objectPosition || getComputedStyle(img).objectPosition);
        tag.textContent = `${Math.round(x)}% · ${Math.round(y)}%`;
      }
    });
    if (focusOut && !focusOut.hidden) {
      focusOut.textContent = [...galleryEl.querySelectorAll(".work")].map(fig => {
        const img = fig.querySelector("img");
        const [x, y] = parseFocus(img.style.objectPosition || getComputedStyle(img).objectPosition);
        return `${img.alt || "作品"}\t\t焦点 "${Math.round(x)}% ${Math.round(y)}%"`;
      }).join("\n") + "\n\n把上面的焦点值填进 config/images.js 对应作品的 focus 字段即可固定。";
    }
  }
  paintFocus();

  let drag = null;
  galleryEl.addEventListener("pointerdown", e => {
    if (!galleryEl.classList.contains("is-editing")) return;
    const fig = e.target.closest(".work");
    if (!fig) return;
    const img = fig.querySelector("img");
    if (!img) return;
    const [x, y] = parseFocus(img.style.objectPosition || getComputedStyle(img).objectPosition);
    drag = { img, fig, sx: e.clientX, sy: e.clientY, x, y, w: fig.clientWidth || 1, h: fig.clientHeight || 1 };
    try { fig.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  galleryEl.addEventListener("pointermove", e => {
    if (!drag) return;
    const nx = clamp(drag.x - (e.clientX - drag.sx) / drag.w * 100, 0, 100);
    const ny = clamp(drag.y - (e.clientY - drag.sy) / drag.h * 100, 0, 100);
    drag.img.style.objectPosition = `${nx.toFixed(0)}% ${ny.toFixed(0)}%`;
    const tag = drag.fig.querySelector(".focus-tag");
    if (tag) tag.textContent = `${Math.round(nx)}% · ${Math.round(ny)}%`;
  });
  const endDrag = () => {
    if (!drag) return;
    const idx = [...galleryEl.querySelectorAll(".work")].indexOf(drag.fig);
    focusStore[idx] = drag.img.style.objectPosition;
    try { localStorage.setItem(FOCUS_KEY, JSON.stringify(focusStore)); } catch (e) {}
    drag = null;
    paintFocus();
  };
  galleryEl.addEventListener("pointerup", endDrag);
  galleryEl.addEventListener("pointercancel", endDrag);
  galleryEl.addEventListener("dblclick", e => {
    if (!galleryEl.classList.contains("is-editing")) return;
    const fig = e.target.closest(".work");
    if (!fig) return;
    fig.querySelector("img").style.objectPosition = "";
    const idx = [...galleryEl.querySelectorAll(".work")].indexOf(fig);
    delete focusStore[idx];
    try { localStorage.setItem(FOCUS_KEY, JSON.stringify(focusStore)); } catch (err) {}
    paintFocus();
  });

  if (focusBtn) {
    focusBtn.addEventListener("click", () => {
      const on = !galleryEl.classList.contains("is-editing");
      galleryEl.classList.toggle("is-editing", on);
      focusBtn.classList.toggle("on", on);
      focusBtn.textContent = on ? "完成调整" : "调整缩略构图";
      if (focusOut) {
        focusOut.hidden = !on;
        if (on) focusOut.textContent = "拖动任意缩略图可以调整显示区域，双击恢复居中。松手后自动记住。\n\n";
      }
      paintFocus();
    });
  }
});
