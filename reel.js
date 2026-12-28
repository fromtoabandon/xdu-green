"use strict";

// 一张照片只创建一个按钮。移动越过边缘后从另一侧接上，键盘顺序和相册顺序不变。
function createReel(grid, filters) {
  const reel = document.createElement("div");
  reel.className = "reel";
  reel.innerHTML = `<div class="reel-bar">
      <div class="reel-controls" role="group" aria-label="相册播放控制">
        <button type="button" class="reel-prev" aria-label="上一张">${icon("chevron")}</button>
        <button type="button" class="reel-toggle"></button>
        <button type="button" class="reel-next" aria-label="下一张">${icon("chevron")}</button>
        <button type="button" class="reel-grid" aria-pressed="false">${icon("tiles")}展开全部</button>
      </div>
    </div><div class="reel-viewport"></div>`;
  grid.before(reel);
  const bar = $(".reel-bar", reel);
  const viewport = $(".reel-viewport", reel);
  const toggle = $(".reel-toggle", reel);
  const expand = $(".reel-grid", reel);
  const controls = $(".reel-controls", reel);
  if (filters) bar.prepend(filters);
  viewport.append(grid);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !reduced.matches;
  let expanded = false, visible = false, looping = false, hover = false, focused = false;
  const speed = .034; // 34 像素每秒
  let cards = [], length = 0, offset = 0, frame;
  let slide, drag, dragged = false;
  const mod = x => ((x % length) + length) % length;

  // 浏览器负责匀速移动。所有照片共用同一段时长，只在手动操作时改变播放位置。
  function position() {
    const time = cards[0]?.motion?.currentTime;
    return time == null ? offset : mod(time * speed);
  }
  function seek(value) {
    offset = mod(value);
    cards.forEach(c => c.motion.currentTime = offset / speed);
  }

  function update() {
    if (!looping) return;
    const run = visible && playing && !focused && !hover && !drag && !slide &&
      !document.hidden && !document.querySelector("dialog[open]");
    for (const {motion} of cards) {
      if (run && motion.playState !== "running") motion.play();
      if (!run && motion.playState !== "paused") motion.pause();
    }
  }

  function layout(reset = false) {
    if (!reel.clientWidth) return;
    cancelAnimationFrame(frame);
    slide = drag = null;
    offset = reset ? 0 : position();
    cards.forEach(c => {
      c.motion?.cancel();
      c.node.style.removeProperty("translate");
    });
    reel.classList.add("flowing");
    const gap = parseFloat(getComputedStyle(grid).columnGap);
    length = 0;
    cards = [...grid.children].map(node => {
      const width = node.offsetWidth;
      const start = length;
      length += width + gap;
      return {node, start, width};
    });
    // 照片少到无法铺满一圈时直接居中展出，避免重复同一张照片。
    const fits = cards.length < 2 || length - Math.max(...cards.map(c => c.width)) < viewport.clientWidth + 16;
    looping = !expanded && !fits;
    reel.classList.toggle("flowing", looping);
    controls.hidden = fits && !expanded;
    if (looping) {
      for (const card of cards) {
        const end = -card.width - 8;
        const begin = end + length;
        const phase = mod(begin - card.start - gap / 2);
        // 浏览器冻结动画（例如打印或截图）时仍保留错落的初始位置。
        card.node.style.translate = (card.start + gap / 2) + "px";
        card.motion = card.node.animate([{translate: begin + "px"}, {translate: end + "px"}], {
          delay: -phase / speed, duration: length / speed, iterations: Infinity, easing: "linear"
        });
        card.motion.pause();
      }
      seek(offset);
    }
    update();
  }

  function setPlaying(value) {
    playing = value;
    const label = playing ? "暂停播放" : "开始播放";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    toggle.innerHTML = icon(playing ? "pause" : "play");
    update();
  }
  function advance(direction) {
    if (!looping) return;
    cancelAnimationFrame(frame);
    const from = position();
    const distances = cards.map(c => mod((c.start - from) * direction)).filter(d => d > 12);
    const delta = direction * Math.min(...distances);
    if (reduced.matches) {
      seek(from + delta);
    } else {
      slide = true;
      update();
      const start = performance.now();
      function step(time) {
        const progress = Math.max(0, Math.min(1, (time - start) / 420));
        seek(from + delta * (1 - (1 - progress) ** 3));
        if (progress < 1) frame = requestAnimationFrame(step);
        else { slide = false; update(); }
      }
      frame = requestAnimationFrame(step);
    }
  }
  $(".reel-prev", reel).onclick = () => advance(-1);
  $(".reel-next", reel).onclick = () => advance(1);
  toggle.onclick = () => setPlaying(!playing);
  expand.onclick = () => {
    expanded = !expanded;
    reel.classList.toggle("expanded", expanded);
    expand.setAttribute("aria-pressed", String(expanded));
    expand.innerHTML = expanded ? icon("camera") + "收起照片" : icon("tiles") + "展开全部";
    layout();
  };

  viewport.addEventListener("pointerenter", e => {
    if (e.pointerType === "mouse") { hover = true; update(); }
  });
  viewport.addEventListener("pointerleave", () => { hover = false; update(); });
  viewport.addEventListener("focusin", e => {
    if (!looping || !e.target.matches(":focus-visible")) return;
    focused = true;
    const card = cards.find(c => c.node === e.target);
    if (card) {
      cancelAnimationFrame(frame);
      slide = null;
      seek(card.start - (viewport.clientWidth - card.width) / 2);
    }
    update();
  });
  viewport.addEventListener("focusout", () => { focused = false; update(); });

  // 只接管横向拖动，竖向滑动和双指缩放留给浏览器。
  viewport.addEventListener("pointerdown", e => {
    dragged = false;
    if (!looping || !e.isPrimary || e.button !== 0) return;
    cancelAnimationFrame(frame);
    slide = null;
    drag = {id: e.pointerId, x: e.clientX, from: position()};
    update();
  });
  viewport.addEventListener("pointermove", e => {
    if (drag?.id !== e.pointerId) return;
    const distance = e.clientX - drag.x;
    if (!dragged && Math.abs(distance) < 6) return;
    if (!dragged) viewport.setPointerCapture(e.pointerId);
    dragged = true;
    seek(drag.from - distance);
  });
  const release = e => {
    if (drag?.id === e.pointerId) { drag = null; update(); }
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  viewport.addEventListener("click", e => {
    if (dragged && e.detail) e.stopPropagation();
  }, true);

  new ResizeObserver(() => layout()).observe(reel);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(viewport);
  for (const dialog of document.querySelectorAll("dialog")) {
    new MutationObserver(update).observe(dialog, {attributes: true, attributeFilter: ["open"]});
  }
  document.addEventListener("visibilitychange", update);
  reduced.addEventListener("change", () => setPlaying(!reduced.matches));
  setPlaying(playing);
  return (entries, album = entries) => {
    focused = hover = false;
    const orientation = entries.map(photo => photo.portrait ? "竖" : "横").join("");
    grid.classList.toggle("workshop-grid", orientation === "横竖竖竖横横");
    grid.classList.toggle("selection", !!filters && (entries.length < 5 || entries.length % 4 !== 1));
    grid.replaceChildren(...entries.map((item, i) => createPhoto(item, i, album)));
    layout(true);
  };
}
