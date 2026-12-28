"use strict";

// 只保存五个部门的集章状态。存储受限时仍可在当前页面体验。
function initPassport({ packed, icon, openDialog, followDialogLink }) {
  const dialog = document.querySelector("#passport");
  const list = dialog.querySelector(".seal-list");
  const message = dialog.querySelector(".save-info");
  const mission = dialog.querySelector(".mission-link");
  const save = dialog.querySelector(".save-card");
  const key = id => "xdu-eco.stamp.v1." + id;
  const collected = new Set();
  let canStore = true;
  let active;
  const destination = d => (packed ? "" : d.name + ".html") + "#" + d.id + "-feature";
  const artwork = {};
  for (const [name, source] of Object.entries(passportArt)) {
    const img = new Image();
    img.src = source;
    artwork[name] = img;
  }

  function stampImage(d) {
    const img = artwork[d.id].cloneNode();
    img.alt = d.name;
    img.width = img.height = 100;
    return img;
  }

  for (const d of departments) {
    const seal = document.createElement("button");
    seal.type = "button";
    seal.dataset.seal = d.id;
    seal.append(stampImage(d));
    seal.addEventListener("click", () => selectMission(d));
    list.append(seal);

    const ticket = document.querySelector(".ticket-stamps");
    if (ticket) {
      const link = document.createElement("a");
      link.dataset.seal = d.id;
      link.href = destination(d);
      link.title = d.name + " · " + d.activity;
      link.append(stampImage(d));
      ticket.append(link);
    }
    const mark = document.querySelector("#" + d.id + " .earned-seal");
    if (mark) mark.src = artwork[d.id].src;
  }

  function selectMission(d) {
    active = d;
    const done = collected.has(d.id);
    for (const seal of list.children) seal.setAttribute("aria-pressed", seal.dataset.seal === d.id);
    dialog.querySelector(".pass-info h3").textContent = d.name + " · " + d.activity;
    dialog.querySelector(".pass-info p").textContent = done ? "已经集到这一枚啦！可以再体验一次，也可以选择其他纪念章。" : d.task;
    mission.href = destination(d);
    mission.innerHTML = (done ? "再去看看" : "去集章") + icon("arrow");
  }

  function refresh() {
    const count = collected.size;
    document.querySelector(".header-pass").classList.toggle("has-stamps", count > 0);
    const counter = document.querySelector(".stamp-total");
    if (counter) counter.textContent = count + " / 5";
    dialog.querySelector(".pass-progress").textContent = count === 5 ? "集齐 5 枚纪念章 · 五站全部完成" : `已收集 ${count} / 5 枚纪念章 · 选一枚开始体验`;
    for (const d of departments) {
      const done = collected.has(d.id);
      document.querySelectorAll(`[data-seal="${d.id}"]`).forEach(seal => {
        seal.classList.toggle("earned", done);
        seal.setAttribute("aria-label", d.name + (done ? "，已集章" : "，未集章"));
      });
      const profile = document.getElementById(d.id);
      if (!profile) continue;
      const seal = profile.querySelector(".earned-seal");
      seal.hidden = !done;
      const label = profile.querySelector(".mission-state span");
      label.textContent = done ? "已集章 · 查看护照" : "查看集章任务";
      label.setAttribute("aria-live", "polite");
      profile.querySelector(".mission-state").classList.toggle("earned", done);
    }
    if (dialog.open) selectMission(active);
  }

  function load() {
    try {
      for (const d of departments) if (localStorage.getItem(key(d.id)) === "1") collected.add(d.id);
    } catch { canStore = false; }
    refresh();
  }

  function earn(id) {
    if (collected.has(id)) return;
    collected.add(id);
    try { localStorage.setItem(key(id), "1"); } catch { canStore = false; }
    refresh();
  }

  function open(preferred) {
    load();
    const next = departments.find(d => d.id === preferred) || departments.find(d => !collected.has(d.id)) || departments[0];
    selectMission(next);
    message.textContent = canStore ? "进度仅保存在此浏览器中" : "当前浏览器限制了本地存储，进度仅在本页有效";
    openDialog(dialog);
  }
  mission.addEventListener("click", event => followDialogLink(event, dialog));
  document.querySelectorAll(".passport-open").forEach(button => button.addEventListener("click", () => {
    const pageId = button.closest(".profile")?.id;
    open(collected.has(pageId) ? null : pageId);
  }));
  window.addEventListener("pageshow", load);
  window.addEventListener("storage", load);
  load();

  // 原生矢量印章与山景直接绘入纪念卡，适用于断网、本地文件和单文件版。
  async function drawCard() {
    await Promise.all(Object.values(artwork).map(img => img.decode()));
    await document.fonts.ready;
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 960;
    const ctx = canvas.getContext("2d");
    const dark = "#104b38";
    const paper = "#fffdf1";
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1600, 960);
    const glow = ctx.createLinearGradient(0, 0, 0, 520);
    glow.addColorStop(0, "#d8efdf");
    glow.addColorStop(1, paper);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1600, 520);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#8eaf88";
    ctx.beginPath();
    ctx.roundRect(28, 28, 1544, 910, 30);
    ctx.stroke();
    ctx.drawImage(artwork.mark, 85, 68, 78, 78);
    ctx.fillStyle = dark;
    ctx.font = 'bold 36px "Microsoft YaHei",sans-serif';
    ctx.fillText("西电青协环保部", 182, 121);
    ctx.textAlign = "right";
    ctx.font = '32px "Microsoft YaHei",sans-serif';
    ctx.fillText("绿色行动护照    /    " + collected.size + " 枚纪念章", 1500, 120);
    ctx.textAlign = "center";
    ctx.strokeStyle = "#ffca44";
    ctx.lineWidth = 17;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(766, 326);
    ctx.quadraticCurveTo(1060, 301, 1332, 317);
    ctx.stroke();
    ctx.font = '122px "Xidian Brush","KaiTi",serif';
    ctx.fillText("青春向绿  与自然同行", 800, 309, 1400);
    ctx.font = '32px "Microsoft YaHei",sans-serif';
    ctx.fillStyle = "#44674b";
    ctx.fillText(collected.size === 5 ? "五站都走过了，下一站在生活里。" : "从西电出发，把环保带进课堂、校园与山水之间。", 800, 406);
    departments.forEach((d, i) => {
      ctx.save();
      ctx.translate(244 + i * 278, 603);
      ctx.rotate([-.1, .038, -.045, .085, -.057][i]);
      if (!collected.has(d.id)) {
        ctx.globalAlpha = .32;
        ctx.filter = "grayscale(100%)";
      }
      ctx.drawImage(artwork[d.id], -119, -119, 238, 238);
      ctx.restore();
    });
    ctx.drawImage(artwork.landscape, 0, 770, 1600, 190);
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG")), "image/png"));
  }
  save.addEventListener("click", async () => {
    save.disabled = true;
    try {
      const url = URL.createObjectURL(await drawCard());
      const link = document.createElement("a");
      link.download = "西电青协环保部-绿色行动纪念卡.png";
      link.href = url;
      link.click();
      message.textContent = "已生成纪念卡，彩色为已收集的纪念章。";
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      message.textContent = "此浏览器暂时无法生成图片，请用 Chrome 或 Edge 打开网页重试。";
    } finally { save.disabled = false; }
  });
  return { earn, open };
}
