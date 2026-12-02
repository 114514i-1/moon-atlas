"use strict";
const { animals, dimensions, questions, result } = AtlasData;
const app = document.querySelector("#app");
const modes = { simple: "简单测试", detailed: "详细测试" };
const icon = (name) =>
  '<svg aria-hidden="true" class="icon" viewBox="0 0 28 28">' +
  {
    leaf: '<path d="M5 22C2 10 12 7 23 5c-1 11-5 19-15 16M4 25 19 10m-8 8v-5m4 1h4"/>',
    stars:
      '<path d="m11 3 2.3 7.5L21 13l-7.7 2.3L11 23l-2.3-7.7L1 13l7.7-2.5ZM22 2l1.2 3.7L27 7l-3.8 1.3L22 12l-1.2-3.7L17 7l3.8-1.3Z"/>',
  }[name] +
  "</svg>";
const portrait = (a) => "./assets/" + a.id + ".webp";
const memory = {};
function state(mode) {
  const n = questions(mode).length;
  let s = memory[mode];
  if (!s) {
    try {
      s = JSON.parse(localStorage.getItem("moon-atlas-v1-" + mode));
    } catch {}
  }
  if (!s || !Array.isArray(s.answers))
    s = { answers: [], index: 0, done: false };
  s.answers = s.answers
    .slice(0, n)
    .map((v) => (Number.isInteger(v) && v >= 0 && v < 4 ? v : null));
  let first = Array.from({ length: n }, (_, i) => i).find(
    (i) => s.answers[i] == null,
  );
  s.index = Math.max(
    0,
    Math.min(Number.isInteger(s.index) ? s.index : 0, first ?? n - 1, n - 1),
  );
  s.done = !!s.done && first === undefined;
  return s;
}
function save(m, s) {
  memory[m] = s;
  try {
    localStorage.setItem("moon-atlas-v1-" + m, JSON.stringify(s));
  } catch {}
}
function cards(list) {
  return list
    .map(
      (a) =>
        '<a class="specimen" href="#animal/' +
        a.id +
        '"><img loading="lazy" src="' +
        portrait(a) +
        '" alt=""><div><b>' +
        a.name +
        "</b><small>No. " +
        String(animals.indexOf(a) + 1).padStart(2, "0") +
        "</small></div></a>",
    )
    .join("");
}
function collection(full) {
  const list = full
    ? animals
    : ["panda", "dog", "penguin", "fox", "rabbit"].map((id) =>
        animals.find((a) => a.id === id),
      );
  return (
    '<section class="collection ' +
    (full ? "atlas" : "") +
    '"><div class="section-head"><div><span class="latin">ANIMAL ATLAS</span><h2>月下动物图鉴</h2></div>' +
    (full
      ? '<span class="back">共 15 种动物</span>'
      : '<a href="#atlas">查看全部 15 种　→</a>') +
    '</div><div class="cards ' +
    (full ? "" : "preview") +
    '">' +
    cards(list) +
    "</div></section>"
  );
}
function home() {
  const entries = Object.keys(modes)
    .map((m, i) => {
      const s = state(m);
      return (
        '<a class="entry" href="#' +
        (s.done ? "result" : "quiz") +
        "/" +
        m +
        '"><span class="symbol">' +
        icon(i ? "stars" : "leaf") +
        "</span><span><strong>" +
        modes[m] +
        " · " +
        (i ? 30 : 15) +
        " 题</strong><small>" +
        (s.done
          ? "查看上次结果"
          : s.answers.some((v) => v != null)
            ? "继续上次测试"
            : "约 " +
              (i ? "5–7" : "2–3") +
              " 分钟　·　" +
              (i ? "深入了解五项性格倾向" : "发现你的三个性格特质")) +
        '</small></span><span class="arrow">→</span></a>'
      );
    })
    .join("");
  app.innerHTML =
    '<section class="hero"><div class="intro"><div class="titleblock"><div class="eyebrow">MOONLIT FIELD GUIDE</div><h1><span>测测你的</span><em>本命动物</em></h1><p class="subtitle">从日常选择里，找到和你最像的动物。</p></div><div class="entries">' +
    entries +
    '</div></div><figure class="plate"><img src="./assets/hero.webp" alt="月光下的林间水岸，大熊猫、小狗和企鹅相伴"><figcaption><span>✧　月下林间水岸</span><span class="plate-no">FIELD PLATE　01</span></figcaption></figure></section>' +
    collection(false);
}
function quiz(m, focus = false) {
  const s = state(m),
    qs = questions(m),
    i = s.index,
    q = qs[i],
    last = i === qs.length - 1;
  app.innerHTML =
    '<section class="reading"><div class="panel"><div class="topline"><a class="back" href="#home">← 返回首页</a><span>' +
    modes[m] +
    " · " +
    (i + 1) +
    " / " +
    qs.length +
    '</span></div><div class="progress"><i style="width:' +
    ((i + 1) / qs.length) * 100 +
    '%"></i></div><div class="eyebrow">FIELD NOTES　/　' +
    String(i + 1).padStart(2, "0") +
    '</div><h2 tabindex="-1" id="question">' +
    q.text +
    '</h2><fieldset class="choices" aria-labelledby="question">' +
    q.options
      .map(
        (o, j) =>
          '<label class="choice"><input type="radio" name="answer" value="' +
          j +
          '" ' +
          (s.answers[i] === j ? "checked" : "") +
          "><span>" +
          o.text +
          "</span></label>",
      )
      .join("") +
    '</fieldset><div class="actions"><button class="btn" id="prev" ' +
    (!i ? "disabled" : "") +
    '>上一题</button><button class="btn primary" id="next" ' +
    (s.answers[i] == null ? "disabled" : "") +
    ">" +
    (last ? "查看结果" : "下一题") +
    "　→</button></div></div></section>";
  const next = document.querySelector("#next");
  app.querySelector("fieldset").onchange = (e) => {
    s.answers[i] = +e.target.value;
    s.done = false;
    save(m, s);
    next.disabled = false;
  };
  document.querySelector("#prev").onclick = () => {
    s.index--;
    save(m, s);
    quiz(m, true);
  };
  next.onclick = () => {
    if (s.answers[i] == null) return;
    if (last) {
      s.done = true;
      save(m, s);
      location.hash = "result/" + m;
    } else {
      s.index++;
      save(m, s);
      quiz(m, true);
    }
  };
  if (focus) document.querySelector("#question").focus();
}
function tags(a) {
  return (
    '<div class="tags">' +
    a.traits.map((t) => "<span>" + t + "</span>").join("") +
    "</div>"
  );
}
function showAnimal(a, m, r) {
  const detail = m === "detailed";
  const extra = detail
    ? "<h3>五项倾向</h3>" +
      dimensions
        .map(
          (d, i) =>
            "<div>" +
            d.name +
            '<span style="float:right">' +
            Math.round(r.scores[i]) +
            ' / 100</span></div><div class="meter"><i style="width:' +
            r.scores[i] +
            '%"></i></div><div class="ends"><span>' +
            d.left +
            "</span><span>" +
            d.right +
            "</span></div>",
        )
        .join("") +
      "<h3>从你的选择里</h3><p>" +
      r.scenario +
      "</p><h3>第二接近的动物 · " +
      r.second.name +
      "</h3><p>" +
      r.second.short +
      "</p>"
    : "";
  app.innerHTML =
    '<section class="reading"><div class="panel result"><img class="result-img" src="' +
    portrait(a) +
    '" alt="' +
    a.name +
    '的月下插画"><p class="back">' +
    (m ? "你的本命动物是……" : "月下动物图鉴") +
    "</p><h2>" +
    a.name +
    "</h2>" +
    tags(a) +
    '<div class="interpret"><p>' +
    a.short +
    "</p>" +
    (detail || !m ? "<h3>性格解读</h3><p>" + a.detail + "</p>" : "") +
    extra +
    "</div>" +
    (m
      ? '<div class="actions"><button class="btn" id="again">再测一次</button><button class="btn primary" id="export">保存结果卡 ↓</button></div><div class="notice" role="status"></div>'
      : '<div class="actions"><a href="#atlas" class="back">← 返回动物图鉴</a><a class="btn primary" href="#home">开始测试</a></div>') +
    "</div></section>";
  if (m) {
    document.querySelector("#again").onclick = () => {
      save(m, { answers: [], index: 0, done: false });
      location.hash = "quiz/" + m;
    };
    document.querySelector("#export").onclick = () => exportCard(a);
  }
}
function loadImg(src) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = src;
  });
}
async function exportCard(a) {
  const el = document.querySelector("#export"),
    msg = app.querySelector(".notice");
  el.disabled = true;
  try {
    let src = portrait(a);
    if (location.protocol === "file:") {
      if (!window.cardArt && !window.ANIMAL_PORTRAITS)
        await new Promise((yes, no) => {
          const script = document.createElement("script");
          script.src = "./assets/card-art.js";
          script.onload = yes;
          script.onerror = no;
          document.head.append(script);
        });
      src = (window.cardArt || window.ANIMAL_PORTRAITS)[a.id];
    }
    const im = await loadImg(src),
      c = document.createElement("canvas");
    c.width = 900;
    c.height = 1400;
    const g = c.getContext("2d");
    g.fillStyle = "#101932";
    g.fillRect(0, 0, 900, 1400);
    g.strokeStyle = "#82795f";
    g.strokeRect(26, 26, 848, 1348);
    g.textAlign = "center";
    g.fillStyle = "#f1c86c";
    g.font = "28px serif";
    g.fillText("☾　月下动物图鉴", 450, 93);
    const side = Math.min(im.width, im.height);
    g.drawImage(
      im,
      (im.width - side) / 2,
      (im.height - side) / 2,
      side,
      side,
      100,
      132,
      700,
      700,
    );
    g.fillStyle = "#d5cbba";
    g.font = "29px sans-serif";
    g.fillText("你的本命动物是", 450, 908);
    g.fillStyle = "#f1c86c";
    g.font = "bold 84px serif";
    g.fillText(a.name, 450, 1020);
    g.font = "31px sans-serif";
    g.fillText(a.traits.join("　·　"), 450, 1105, 775);
    g.fillStyle = "#f3f1e9";
    g.font = "29px sans-serif";
    let line = "",
      y = 1190;
    for (const ch of a.short) {
      if (g.measureText(line + ch).width > 740) {
        g.fillText(line, 450, y);
        line = "";
        y += 44;
      }
      line += ch;
    }
    g.fillText(line, 450, y);
    g.font = "18px Georgia";
    g.fillStyle = "#bfb593";
    g.fillText("MOONLIT FIELD GUIDE", 450, 1343);
    const url = c.toDataURL("image/png"),
      link = document.createElement("a");
    link.href = url;
    link.download = "本命动物-" + a.name + ".png";
    document.body.append(link);
    link.click();
    link.remove();
    msg.innerHTML =
      '结果卡已生成，也可长按下图保存。<img class="savepreview" alt="可长按保存的结果卡" src="' +
      url +
      '">';
  } catch {
    msg.textContent = "结果卡暂时未能生成，请重新尝试。";
  } finally {
    el.disabled = false;
  }
}
function route() {
  const [page, sub] = location.hash.slice(1).split("/");
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle(
        "active",
        a.dataset.nav ===
          (page === "atlas" || page === "animal" ? "atlas" : "home"),
      ),
    );
  if (page === "atlas") app.innerHTML = collection(true);
  else if (page === "animal" && animals.some((a) => a.id === sub))
    showAnimal(animals.find((a) => a.id === sub));
  else if (
    (page === "quiz" || page === "result") &&
    Object.hasOwn(modes, sub)
  ) {
    const s = state(sub);
    if (page === "result" && s.done) {
      const r = result(sub, s.answers);
      showAnimal(r.animal, sub, r);
    } else quiz(sub);
  } else home();
  window.scrollTo({ top: 0, behavior: "instant" });
}
window.addEventListener("hashchange", route);
route();
