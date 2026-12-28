"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
const nav = $("#nav-links");
const menu = $(".menu-toggle");
const links = $$("a", nav);
const packed = document.documentElement.hasAttribute("data-packed");
const pages = $$("main");

function toggleMenu(open) {
  nav.classList.toggle("is-open", open);
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "收起导航" : "打开导航");
  $("use", menu).setAttribute("href", open ? "#close" : "#menu");
}

menu.addEventListener("click", event => {
  const opening = !nav.classList.contains("is-open");
  toggleMenu(opening);
  if (opening && event.detail === 0) links[0].focus({preventScroll: true});
});
document.addEventListener("click", event => {
  if (!menu.contains(event.target) && nav.classList.contains("is-open")) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener("focusin", event => {
  if (!$(".topbar").contains(event.target) && nav.classList.contains("is-open")) toggleMenu(false);
});

const lightbox = $("#lightbox");
const quiz = $("#quiz");
if (history.state?.dialog) history.replaceState(null, "");

// 单文件版只显示一个 main，浏览器后退时同时恢复上一次点击的位置。
if (packed) history.scrollRestoration = "manual";
let afterClose;
function rememberPosition() {
  if (history.state?.dialog) return;
  const focused = document.activeElement;
  const items = $$("a, button, input");
  history.replaceState({y: scrollY, focus: items.indexOf(focused)}, "");
}
document.addEventListener("click", e => {
  if (packed && e.target.closest("a[href^='#']") && !e.target.closest("dialog")) rememberPosition();
}, true);

function openDialog(dialog) {
  if (dialog.open) return;
  rememberPosition();
  history.pushState({dialog: dialog.id}, "");
  dialog.showModal();
  dialog.scrollTop = 0;
}
function dismissDialog(dialog, next) {
  if (history.state?.dialog === dialog.id) {
    afterClose = next;
    history.back();
  } else {
    dialog.close();
    if (next) next();
  }
}
function followDialogLink(event, dialog) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const targetURL = event.currentTarget.href;
  dismissDialog(dialog, () => location.assign(targetURL));
}
window.addEventListener("popstate", event => {
  const open = $("dialog[open]");
  if (open) {
    open.close();
    const next = afterClose;
    afterClose = undefined;
    if (next) requestAnimationFrame(next);
  } else if (event.state?.dialog) {
    document.getElementById(event.state.dialog)?.showModal();
  }
});

for (const dialog of $$("dialog")) {
  $(".dismiss", dialog).addEventListener("click", () => dismissDialog(dialog));
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    dismissDialog(dialog);
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dismissDialog(dialog);
  });
}
const passport = initPassport({packed, icon, openDialog, followDialogLink});

// 只在本次打开的相册内翻页，避免切换到其他部门的照片。
function makeViewer(dialog, render) {
  let items = [];
  let current = 0;
  function show(index) {
    current = (index + items.length) % items.length;
    render(items[current]);
    $(".counter", dialog).textContent = `${current + 1} / ${items.length}`;
    openDialog(dialog);
    const strip = $(".filmstrip", dialog);
    for (const [i, thumb] of [...strip.children].entries()) {
      thumb.setAttribute("aria-current", current === i);
    }
    const thumb = strip.children[current];
    if (thumb) strip.scrollLeft = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
    dialog.scrollTop = 0;
  }
  $(".back", dialog).addEventListener("click", () => show(current - 1));
  $(".forward", dialog).addEventListener("click", () => show(current + 1));
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
  let start;
  dialog.addEventListener("touchstart", event => {
    start = event.touches.length === 1 && event.target.closest(".full-photo") ? event.touches[0] : null;
  }, {passive: true});
  dialog.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5)) show(current + (dx > 0 ? -1 : 1));
    start = null;
  }, {passive: true});
  return (photos, index) => {
    items = photos;
    const strip = $(".filmstrip", dialog);
    strip.hidden = items.length < 2;
    strip.replaceChildren(...items.map((item, i) => {
      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.setAttribute("aria-label", "查看" + item.title);
      const img = new Image();
      img.src = item.src;
      img.alt = "";
      if (item.focus) img.style.objectPosition = item.focus;
      thumb.append(img);
      thumb.addEventListener("click", () => show(i));
      return thumb;
    }));
    $$(".back, .forward", dialog).forEach(button => button.hidden = items.length < 2);
    show(index);
  };
}

function createCard(item) {
  const card = document.createElement("a");
  card.href = packed ? "#" + item.id : item.name + ".html";
  card.className = "dept-card";
  card.innerHTML = `<span class="dept-image"><img alt="" width="1020" height="680"></span>
    <span class="dept-body">
      <span class="dept-head"><strong></strong><span class="dept-arrow">${icon("external")}</span></span>
      <span class="brief"></span>
    </span>`;
  $("img", card).src = item.image;
  $("strong", card).textContent = item.name;
  $(".brief", card).textContent = item.brief;
  return card;
}

const openPhoto = makeViewer(lightbox, item => {
  $(".full-photo").src = item.src;
  $(".full-photo").alt = item.alt;
  $("figcaption span", lightbox).textContent = item.title;
});

function createPhoto(item, i, album) {
  const photo = document.createElement("button");
  photo.type = "button";
  photo.className = "photo";
  photo.setAttribute("aria-haspopup", "dialog");
  photo.innerHTML = `<img loading="lazy" alt=""><span class="photo-caption"></span>
    <span class="photo-zoom">${icon("enlarge")}</span>`;
  const img = $("img", photo);
  img.src = item.src;
  img.alt = item.alt;
  img.draggable = false;
  if (item.focus) img.style.objectPosition = item.focus;
  if (item.portrait) photo.classList.add("portrait");
  $(".photo-caption", photo).textContent = item.title;
  photo.addEventListener("click", () => openPhoto(album, i));
  return photo;
}

// 正文里的照片和相册共用同一张原片及放大浏览顺序。
function snapshot(album, i, className) {
  const button = createPhoto(album[i], i, album);
  button.className = className;
  $(".photo-caption", button).remove();
  button.setAttribute("aria-label", "放大查看" + album[i].title);
  return button;
}

function setupPhotoFilters(grid, filters, photos, category, fullAlbum = photos) {
  const display = createReel(grid, filters);
  const categories = ["全部", ...new Set(photos.map(category))];

  function select(name) {
    const entries = name === "全部" ? photos : photos.filter(photo => category(photo) === name);
    const group = name === "全部" ? fullAlbum : entries;
    for (const option of filters.children) option.setAttribute("aria-pressed", option.dataset.category === name);
    display(entries, group);
  }
  for (const name of categories) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.dataset.category = name;
    button.addEventListener("click", () => select(name));
    filters.append(button);
  }
  filters.hidden = categories.length < 3;
  select("全部");
  return select;
}

function setupAlbum() {
  const all = [...gallery, teamPhoto];
  const select = setupPhotoFilters($(".album-grid"), $("#album .album-filters"), gallery,
    photo => photo.category || "团队日常", all);
  $(".team-photo img").src = teamPhoto.src;
  $(".team-photo img").alt = teamPhoto.alt;
  $(".team-photo").addEventListener("click", () => openPhoto(all, gallery.length));
  const index = all.findIndex(photo => photo.snapshot);
  if (index !== -1) $(".team-board").append(snapshot(all, index, "team-snapshot"));
  return select;
}

// 只在访客主动切换时换画面，不打断阅读。
function setupHero(filter) {
  const hero = $("#home .hero");
  const picture = $(".landscape", hero);
  const dots = $$(".slide-dot", hero);
  const intro = $(".intro", hero);
  const actions = $$(".hero-actions a", hero);
  const classroom = departmentAlbums.classroom[0];
  const items = [
    {
      photo: {src: picture.src, alt: picture.alt},
      eyebrow: $(".eyebrow", hero).textContent, title: ["青春向绿", "与自然同行"],
      intro: intro.innerHTML, label: "探索五大部门", href: "#departments", category: "全部"
    },
    {
      photo: classroom || {src: departments[0].image, alt: "志愿者给小朋友讲课的插画"},
      eyebrow: "志愿课堂 · 社区与学校", title: ["环境教育", "与自然相遇"],
      intro: "饮料盒做车身，瓶盖当车轮。<br>和小朋友一起，让旧纸盒跑起来。",
      label: "走进环境教育", href: packed ? "#classroom" : "环境教育.html", category: classroom ? "环境教育" : "全部"
    },
    {
      photo: teamPhoto, eyebrow: "西电青协环保部 · 团队风采", title: ["关于我们", "青春在一起"],
      intro: "课堂、河岸、山间，都有我们相遇的故事。<br>志愿服务之外，我们也是彼此的好伙伴。",
      label: "认识我们的团队", href: "#about", category: "团队日常"
    }
  ];
  let current = 0;
  function slide(i) {
    current = (i + items.length) % items.length;
    const data = items[current];
    hero.classList.toggle("has-photo", !!current);
    hero.classList.toggle("group-slide", current === 2);
    picture.src = data.photo.src;
    picture.alt = data.photo.alt;
    $(".eyebrow", hero).textContent = data.eyebrow;
    $(".line-one", hero).firstChild.nodeValue = data.title[0];
    $(".line-two", hero).firstChild.nodeValue = data.title[1];
    intro.innerHTML = data.intro;
    actions[0].firstChild.nodeValue = data.label;
    actions[0].href = data.href;
    dots.forEach((dot, idx) => dot.setAttribute("aria-current", current === idx));
    $(".sr-only", hero).textContent = data.title.join("，");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      picture.animate([{opacity: .3}, {opacity: 1}], {duration: 380});
      $(".hero-copy", hero).animate([{opacity: .25, transform: "translateY(6px)"}, {opacity: 1, transform: "translateY(0)"}], {duration: 300});
    }
  }
  actions[1].addEventListener("click", () => filter(items[current].category));
  dots.forEach((button, i) => button.addEventListener("click", () => slide(i)));
  $(".slide-prev", hero).addEventListener("click", () => slide(current - 1));
  $(".slide-next", hero).addEventListener("click", () => slide(current + 1));
  hero.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") slide(current + 1);
    if (event.key === "ArrowLeft") slide(current - 1);
  });
  let start;
  hero.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  hero.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) slide(current + (dx > 0 ? -1 : 1));
    start = null;
  }, {passive: true});
}

if ($("#home")) {
  $(".departments-grid").append(...departments.map(createCard));
  setupHero(setupAlbum());
}

function wireDepartment(page) {
  const item = departments.find(dept => dept.id === page.id);
  const {feature} = item;
  if (packed) $(".cover", page).src = item.image;
  const photos = departmentAlbums[item.id];
  if (photos?.length) {
    $(".local-album", page).hidden = false;
    $(".album-link", page).hidden = false;
    $(".feature-link", page).hidden = true;
    const grid = $(".local-images", page);
    if (photos.some(photo => photo.theme)) {
      const filters = document.createElement("div");
      filters.className = "album-filters";
      filters.setAttribute("role", "group");
      filters.setAttribute("aria-label", "按活动主题查看" + item.name + "照片");
      setupPhotoFilters(grid, filters, photos, photo => photo.theme || "其他活动");
    } else {
      createReel(grid)(photos);
    }
    const steps = $$(".track li > div", page);
    photos.forEach(({step}, i) => {
      if (step && steps[step - 1]) steps[step - 1].prepend(snapshot(photos, i, "step-photo"));
    });
  }
  if (feature.type === "ideas") {
    const options = $$(".idea-list button", page);
    options.forEach((button, index) => button.addEventListener("click", () => {
      options.forEach(other => other.setAttribute("aria-pressed", other === button));
      $(".idea-hint", page).textContent = feature.options[index][1];
      passport.earn(item.id);
    }));
  } else if (feature.type === "check") {
    const boxes = $$(".packing-list input", page);
    function refresh() {
      const count = boxes.filter(input => input.checked).length;
      $("progress", page).value = count;
      $("output", page).textContent = count === boxes.length ? feature.done : `已准备 ${count} / ${boxes.length}`;
      $(".reset-list", page).hidden = !count;
      if (count === boxes.length) passport.earn(item.id);
    }
    $(".reset-list", page).addEventListener("click", () => {
      boxes.forEach(box => box.checked = false);
      refresh();
      boxes[0].focus({preventScroll: true});
    });
    $(".packing-list", page).addEventListener("change", refresh);
    window.addEventListener("pageshow", refresh);
  } else if (feature.type === "quiz") {
    $(".try-quiz", page).addEventListener("click", startQuiz);
  }
}
$$(".profile").forEach(wireDepartment);

// 每次打开小测都从第一题开始。答完后先展示解释，再由访客翻到下一题。
const area = $("#question-area");
let position, score;
function startQuiz() {
  position = 0;
  score = 0;
  openDialog(quiz);
  renderQuestion();
}

function renderQuestion() {
  const entry = questions[position];
  const last = position === questions.length - 1;
  area.innerHTML = `<div class="quiz-meta"><span>${entry.topic}</span><span>${position + 1} / ${questions.length}</span></div>
    <progress value="${position + 1}" max="${questions.length}" aria-label="答题进度"></progress>
    <h3 tabindex="-1">${entry.question}</h3>
    <div class="choices">${entry.choices.map((text, i) =>
      `<button type="button"><span>${String.fromCharCode(65 + i)}</span>${text}</button>`
    ).join("")}</div>
    <div role="status" class="feedback"></div>
    <button type="button" class="pill primary quiz-next" hidden>${last ? "查看成绩" : "下一题"} ${icon("arrow")}</button>`;
  $("h3", area).focus({preventScroll: true});
  quiz.scrollTop = 0;
  const choices = $$(".choices button", area);
  const next = $(".quiz-next", area);
  choices.forEach((btn, i) => btn.addEventListener("click", () => {
    const correct = entry.correct === i;
    if (correct) score++;
    else btn.classList.add("wrong");
    choices.forEach(choice => choice.disabled = true);
    choices[entry.correct].classList.add("right");
    $("span", choices[entry.correct]).innerHTML = icon("check");
    const feedback = $(".feedback", area);
    const verdict = correct ? "答对了！" : `正确答案是 ${String.fromCharCode(65 + entry.correct)}。`;
    feedback.innerHTML = `<strong>${verdict}</strong>${entry.why}`;
    next.hidden = false;
    next.focus({preventScroll: true});
    if (quiz.scrollHeight > quiz.clientHeight) quiz.scrollTop = quiz.scrollHeight;
  }));
  next.addEventListener("click", () => {
    position++;
    if (last) renderScore();
    else renderQuestion();
  });
}

function renderScore() {
  passport.earn("games");
  area.innerHTML = `<div class="finished">
    <img src="${passportArt.games}" alt="环保总动员纪念章" width="104" height="104">
    <h3 tabindex="-1">${score === questions.length ? "全对，挑战成功！" : "完成了五站环保挑战！"}</h3>
    <p>答对 <strong>${score}</strong> / ${questions.length} 题</p>
    <button class="see-stamp" type="button">已集到环保总动员纪念章 · 查看护照 ${icon("arrow")}</button>
    <div><button type="button" class="pill secondary retry">再来一次</button>
    <button type="button" class="pill primary finish">返回网页</button></div></div>`;
  $("h3", area).focus({preventScroll: true});
  $(".retry", area).addEventListener("click", startQuiz);
  $(".finish", area).addEventListener("click", () => dismissDialog(quiz));
  $(".see-stamp", area).addEventListener("click", () => dismissDialog(quiz, () => passport.open()));
}

$(".quiz-start").addEventListener("click", startQuiz);
window.addEventListener("resize", () => {
  if (innerWidth > 800) toggleMenu(false);
});

// 普通版使用独立 HTML 文件，单文件版以锚点保留同样的页面与前进后退功能。
if (packed) {
  const homeTitle = document.title;
  function showPage() {
    const target = document.getElementById(location.hash.slice(1));
    const current = target?.closest("main") || $("#home");
    const item = departments.find(dept => dept.id === current.id);
    const changed = current.hidden;
    pages.forEach(page => page.hidden = page !== current);
    for (const link of links) {
      if (link.dataset.view === current.id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    document.title = item ? item.name + " · 西电青协环保部" : homeTitle;
    $(".skip").href = item ? "#" + item.id + "-steps" : "#departments";
    $(".top-link").href = "#" + current.id;
    if (history.state?.y != null) {
      const ref = $$("a, button, input")[history.state.focus];
      ref?.focus({preventScroll: true});
      window.scrollTo({top: history.state.y, behavior:"instant"});
    } else if (changed) {
      const heading = $("h1", current);
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
      (target || current).scrollIntoView({behavior: "instant"});
    }
  }
  window.addEventListener("hashchange", showPage);
  showPage();
}
