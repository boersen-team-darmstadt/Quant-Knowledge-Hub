{
const Q = window.QFC;
Q.content = Q.content || {};
Q.projectContent = Q.projectContent || {};
const app = document.getElementById("app");
const P = Object.fromEntries(Q.programs.map(p => [p.id, p]));
const M = Object.fromEntries(Q.modules.map(m => [m.slug, m]));
const PR = Object.fromEntries(Q.projects.map(p => [p.slug, p]));
const live = Q.modules.filter(m => !m.soon);
const totalLessons = live.reduce((a, m) => a + m.lessons.length, 0);
const isWritten = s => (Q.written || []).includes(s);
const pad = n => String(n).padStart(2, "0");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let roadView = "map";

/* ---------- loading ---------- */
const loading = {};
function loadContent(slug) {
  if (Q.content[slug] || !isWritten(slug)) return Promise.resolve(Q.content[slug]);
  if (!loading[slug]) loading[slug] = new Promise(res => {
    const s = document.createElement("script");
    s.src = "content/" + slug + ".js";
    s.onload = () => res(Q.content[slug]);
    s.onerror = () => res(undefined);
    document.body.appendChild(s);
  });
  return loading[slug];
}
function loadProject(slug) {
  if (Q.projectContent[slug] || !(Q.writtenProjects || []).includes(slug)) return Promise.resolve(Q.projectContent[slug]);
  return new Promise(res => {
    const s = document.createElement("script");
    s.src = "content/project-" + slug + ".js";
    s.onload = () => res(Q.projectContent[slug]);
    s.onerror = () => res(undefined);
    document.body.appendChild(s);
  });
}
function typeset(el) {
  const mj = window.MathJax;
  if (mj && mj.startup && mj.startup.promise && mj.typesetPromise) {
    mj.startup.promise.then(() => mj.typesetPromise([el])).catch(() => {});
  } else setTimeout(() => typeset(el), 250);
}

/* ---------- small parts ---------- */
const status = m => m.soon ? "Planned" : isWritten(m.slug) ? "Ready to read" : "Being written";
const mkClass = m => m.soon ? "mk" : isWritten(m.slug) ? "mk ready" : "mk live";
const writtenMods = live.filter(m => isWritten(m.slug));
const writtenLessons = writtenMods.reduce((a, m) => a + m.lessons.length, 0);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

function station(m, first) {
  const inner = `<span class="${first ? "mk here" : mkClass(m)}" aria-hidden="true"></span><span><b>${m.title}${m.isNew ? '<span class="tag">New</span>' : ""}</b><small>${m.soon ? "Planned" : `${plural(m.lessons.length, "lesson")}, ${m.hours} h`}</small></span>`;
  const label = `${m.title}, ${status(m)}`;
  return m.soon ? `<div class="stn planned" aria-label="${esc(label)}">${inner}</div>` : `<a class="stn${first ? " first" : ""}" href="#m-${m.slug}" aria-label="${esc(label)}">${inner}</a>`;
}
function crumbs(list) {
  return `<nav class="crumbs" aria-label="Breadcrumb">${list.map((c, i) => (c[1] ? `<a href="${c[1]}">${c[0]}</a>` : `<span>${c[0]}</span>`) + (i < list.length - 1 ? '<span class="sep">/</span>' : "")).join("")}</nav>`;
}
function glyphArt(id) {
  const lines = [];
  if (id === "math") { let d = "M0 150"; for (let x = 0; x <= 400; x += 4) { const z = (x - 200) / 55; d += ` L${x} ${150 - 110 * Math.exp(-z * z / 2)}`; } lines.push(`<path d="${d}" fill="none" stroke="#fff" stroke-width="3"/>`, `<line x1="0" y1="150" x2="400" y2="150" stroke="#3a3a3a"/>`); }
  if (id === "code") { const rows = ["def sharpe(r):", "    mu = r.mean() * 252", "    sd = r.std() * 252 ** .5", "    return mu / sd"]; rows.forEach((r, i) => lines.push(`<text x="28" y="${48 + i * 28}" fill="${i ? "#9a9a9a" : "#fff"}" font-family="IBM Plex Mono,monospace" font-size="15" xml:space="preserve">${esc(r)}</text>`)); }
  if (id === "finance") { let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; let y = 95; for (let i = 0; i < 22; i++) { const o = y, c = y + (rnd() - .48) * 26, h = Math.min(o, c) - rnd() * 12, l = Math.max(o, c) + rnd() * 12, x = 22 + i * 17; lines.push(`<line x1="${x + 5}" y1="${h}" x2="${x + 5}" y2="${l}" stroke="#9a9a9a"/><rect x="${x}" y="${Math.min(o, c)}" width="10" height="${Math.max(2, Math.abs(c - o))}" fill="${c < o ? "#fff" : "#000"}" stroke="#fff"/>`); y = c; } }
  return `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${lines.join("")}</svg>`;
}
const legend = `<div class="key"><span><i class="mk ready"></i>Ready to read</span><span><i class="mk live"></i>Being written</span><span><i class="mk"></i>Planned</span></div>`;

/* ---------- views ---------- */
function viewRoadmap() {
  const first = M[Q.order[0]], l1 = first.lessons[0];
  // map view: tracks are rows, stages are columns
  const lastStage = p => Math.max(...Q.modules.filter(m => m.program === p.id).map(m => m.stage));
  const firstStage = p => Math.min(...Q.modules.filter(m => m.program === p.id).map(m => m.stage));
  const map = `<div class="map" role="list" style="grid-template-columns:150px repeat(${Q.stages.length},minmax(0,1fr))">
    <div class="sh" aria-hidden="true"></div>${Q.stages.map((st, i) => `<div class="sh" aria-hidden="true"><b>${i + 1}</b><span>${st}</span></div>`).join("")}
    ${Q.programs.map(p => {
      const lo = firstStage(p), hi = lastStage(p);
      return `<div class="track" role="listitem"><div class="tl"><a href="#p-${p.id}"><span class="g" aria-hidden="true">${p.glyph}</span><b>${p.name}</b></a></div>
      ${Q.stages.map((st, i) => {
        const ms = Q.order.map(s => M[s]).filter(m => m.program === p.id && m.stage === i);
        const cls = i < lo ? "pre" : (i === hi ? "end " : "") + (ms.length && ms.every(m => m.soon) ? "plan" : "");
        const body = ms.length ? `<div class="branch${ms.length === 1 ? " one" : ""}">${ms.map(m => station(m, m.slug === Q.order[0])).join("")}</div>` : "";
        return i > hi ? `<div class="cell none" data-stage="${st}"></div>` : `<div class="cell ${cls}" data-stage="${st}">${body}</div>`;
      }).join("")}</div>`;
    }).join("")}
    <div class="tl cpl" aria-hidden="true"><b>Checkpoint</b></div>${Q.stages.map((st, i) => `<div class="cp" data-stage="${st}"><b>${i + 1}</b>${Q.checkpoints[i]}</div>`).join("")}
  </div>`;
  const list = `<ol class="order">${Q.order.map((s, k) => { const m = M[s], p = P[m.program]; const t = `<b>${m.title}</b><small>${m.soon ? "Planned" : plural(m.lessons.length, "lesson")}${m.prereq.length ? `, after ${m.prereq.map(x => M[x].title).join(" and ")}` : ""}</small>`;
    const nx = M[Q.order[k + 1]]; const cp = !nx || nx.stage !== m.stage ? `<li class="cpr"><span class="mk cpm" aria-hidden="true"></span><span class="no"></span><div class="t"><b>Checkpoint ${m.stage + 1}</b><small>${Q.checkpoints[m.stage]}</small></div><span class="tr">${Q.stages[m.stage]}</span></li>` : "";
    return `<li class="${m.soon ? "planned" : ""}"><span class="${mkClass(m)}" aria-hidden="true"></span><span class="no">${k + 1}</span>${m.soon ? `<div class="t">${t}</div>` : `<a href="#m-${m.slug}">${t}</a>`}<span class="tr">${p.name}, ${Q.stages[m.stage]}</span></li>` + cp; }).join("")}</ol>`;
  return `<div class="wrap">
    <section class="intro">
      <div><h1>The quant curriculum of TU Darmstadt</h1>
        <p class="lead">We start where the money is: what gets traded and how. The tools follow as the market asks for them. Markets, programming and mathematics run as three lines across five stages, and every stage ends at a real competition.</p></div>
      <aside class="board" aria-label="First stop">
        <span class="k">First stop</span>
        <div class="stop"><span>${first.title}, lesson 1 of ${first.lessons.length}</span><b>${l1[1]}</b></div>
        <div class="row"><a class="btn" href="#l-${first.slug}--${l1[0]}">Read lesson 1</a><span class="note-s">${l1[3]} minutes</span></div>
        <div class="tally"><b>${writtenLessons} lessons</b> are ready to read in ${writtenMods.map(m => m.title).join(", ")}. ${totalLessons - writtenLessons} more are outlined across ${live.length - writtenMods.length} modules, and ${Q.modules.length - live.length} modules are planned.</div>
      </aside>
    </section>
    <div class="mapbar"><h2>${roadView === "order" ? "Every stop in order" : "Route map"}</h2>
      <div class="switch" role="group" aria-label="View"><button data-v="map" aria-pressed="${roadView !== "order"}" class="${roadView !== "order" ? "on" : ""}">Map</button><button data-v="order" aria-pressed="${roadView === "order"}" class="${roadView === "order" ? "on" : ""}">List</button></div></div>
    ${legend}
    <div id="road">${roadView === "order" ? list : map}</div>
  </div>`;
}

function viewHub() {
  return `<div class="wrap">${crumbs([["Library"]])}
  <h1 style="margin-top:18px">Library</h1><p class="lead">Everything the club has written, in two shelves: tracks to learn the foundations, and projects that turn them into working code.</p>
  <div class="idx">
    <a href="#programs"><h2>Tracks</h2><span class="d">Three tracks of lessons with quick checks inside the text and an exam at the end of each module.</span><span class="c">${Q.programs.length} tracks<br>${totalLessons} lessons</span></a>
    <a href="#projects"><h2>Projects</h2><span class="d">Guided Python notebooks. Each one builds a part of a research pipeline, from raw data to a risk report.</span><span class="c">${plural(Q.projects.length, "notebook")}</span></a>
  </div></div>`;
}

function viewPrograms() {
  return `<div class="wrap">${crumbs([["Library", "#hub"], ["Tracks"]])}
  <h1 style="margin-top:18px">Tracks</h1><p class="lead">Mathematics, programming and markets run side by side. The route map tells you when to switch between them.</p>
  <div class="tracks">${Q.programs.map(p => {
    const ms = Q.modules.filter(m => m.program === p.id && !m.soon);
    return `<a class="trk" href="#p-${p.id}"><span class="meta">${p.weeks} weeks, ${ms.reduce((a, m) => a + m.lessons.length, 0)} lessons</span><h2>${p.name}</h2><div class="art">${glyphArt(p.id)}</div><p>${p.blurb}</p><span class="tags">${p.tags.join(", ")}</span><span class="go">Open the ${p.short.toLowerCase()} track</span></a>`;
  }).join("")}</div></div>`;
}

function viewProgram(id) {
  const p = P[id]; if (!p) return notFound();
  const ms = Q.modules.filter(m => m.program === id).sort((a, b) => a.n - b.n);
  const groups = Q.stages.map((st, i) => [st, i, ms.filter(m => m.stage === i)]).filter(g => g[2].length);
  return `<div class="wrap" style="max-width:980px">${crumbs([["Library", "#hub"], ["Tracks", "#programs"], [p.name]])}
    <h1 style="margin-top:18px">${p.name}</h1><p class="lead">${p.blurb}</p>
    ${legend}
    <ol class="vline">${groups.map(([st, i, list]) => `<li class="grp"><b>${i + 1}</b>${st}</li>${list.map(m => {
      const t = `<span><b>${m.title}</b><small>${m.desc}</small></span><span class="r">${m.soon ? "Planned" : plural(m.lessons.length, "lesson")}</span>`;
      return `<li class="s${m.soon ? " planned" : ""}"><span class="${mkClass(m)}" aria-hidden="true"></span>${m.soon ? `<div>${t}</div>` : `<a href="#m-${m.slug}">${t}</a>`}</li>`;
    }).join("")}`).join("")}</ol></div>`;
}

function viewModule(slug) {
  const m = M[slug]; if (!m || m.soon) return notFound();
  const p = P[m.program], w = isWritten(slug);
  const proj = m.project && PR[m.project];
  const pre = m.prereq.length ? `Read first: ${m.prereq.map(s => `<a href="#m-${s}">${M[s].title}</a>`).join(" and ")}` : "No prerequisites. You can start here.";
  const mins = m.lessons.reduce((a, l) => a + l[3], 0);
  return `<div class="wrap">${crumbs([["Library", "#hub"], [p.name, "#p-" + p.id], [m.title]])}
  <div class="mhead"><div><div class="where">${p.name}, stop ${m.n} of ${Q.modules.filter(x => x.program === p.id).length}</div><h1>${m.title}</h1><p class="lead">${m.desc}</p>
    <p class="pre">${pre}</p></div>
    <div class="ticket"><div class="f"><span>Lessons</span><b>${m.lessons.length}</b></div><div class="f"><span>Reading time</span><b>${Math.round(mins / 6) / 10} h</b></div><div class="f"><span>Workload with practice</span><b>${m.hours} h</b></div><div class="f"><span>Level</span><b>${m.level}</b></div>
      <a class="btn" href="#l-${slug}--${m.lessons[0][0]}">Read lesson 1</a></div></div>
  <section class="part"><h2><em>1</em>Lessons</h2><ol class="vline">${m.lessons.map((l, i) => `<li class="s"><span class="${w ? "mk ready" : "mk live"}" aria-hidden="true"></span><a href="#l-${slug}--${l[0]}"><span><b><span class="n">${i + 1}</span>${l[1]}</b><small>${l[2]}</small></span>${w ? `<span class="r">${l[3]} min</span>` : '<span class="wip">Being written</span>'}</a></li>`).join("")}</ol></section>
  <section class="part"><h2><em>2</em>Module exam</h2><div class="gate"><div><h3>${m.title} exam</h3><p>Mixed questions from all ${m.lessons.length} lessons. Score 70% or more to finish the module. You see every explanation after you submit.</p></div>
    ${w ? `<a class="btn line" href="#e-${slug}">Take the exam</a>` : '<span class="wip">Being written</span>'}</div></section>
  ${proj ? `<section class="part"><h2><em>3</em>Project</h2><a class="nb-card" href="#x-${proj.slug}"><div class="file">${proj.slug.replace(/-/g, "_")}.ipynb</div><div class="in"><span class="m">${proj.level} notebook, about ${proj.hours} h</span><h3>${proj.title}</h3><p>${proj.desc}</p></div></a></section>` : ""}
  </div>`;
}

/* ---------- lesson rendering ---------- */
const KW = /\b(def|return|import|from|as|for|in|if|elif|else|while|and|or|not|None|True|False|lambda|class|with|try|except|print|range|len)\b/;
function hl(src) {
  const re = /(#[^\n]*)|("""[\s\S]*?"""|'[^'\n]*'|"[^"\n]*")|(\b\d+(?:\.\d+)?(?:e-?\d+)?\b)|([A-Za-z_]\w*)/g;
  let out = "", last = 0, mt;
  while ((mt = re.exec(src))) {
    out += esc(src.slice(last, mt.index));
    if (mt[1]) out += `<span class="c">${esc(mt[1])}</span>`;
    else if (mt[2]) out += `<span class="s">${esc(mt[2])}</span>`;
    else if (mt[3]) out += `<span class="nu">${mt[3]}</span>`;
    else out += KW.test(mt[4]) && mt[4].match(KW)[0] === mt[4] ? `<span class="k">${mt[4]}</span>` : esc(mt[4]);
    last = re.lastIndex;
  }
  return out + esc(src.slice(last));
}
let plotQueue = [], quizBank = {};
function quizHTML(qs, id, title, tag, exam) {
  quizBank[id] = { qs, exam };
  return `<div class="quiz" id="${id}"><div class="qh">${title}<span>${tag}</span></div>${qs.map((q, i) => `<div class="q" data-i="${i}"><p class="qq">${exam ? `<b>${i + 1}.</b> ` : ""}${q.q}</p><div class="opts">${q.o.map((o, j) => `<button class="opt" data-j="${j}"><i>${"ABCDE"[j]}</i><span>${o}</span></button>`).join("")}</div><div class="why">${q.why || ""}</div></div>`).join("")}
  ${exam ? `<div class="score"><span id="${id}-s" style="color:var(--mute)">Answer every question, then submit.</span><button class="btn" data-submit="${id}">Submit answers</button></div>` : ""}</div>`;
}
function block(b) {
  if (b.p) return `<p>${b.p}</p>`;
  if (b.h) return `<h3>${b.h}</h3>`;
  if (b.math) return `<div class="dm">$$${b.math}$$</div>`;
  if (b.list) return `<ul>${b.list.map(x => `<li>${x}</li>`).join("")}</ul>`;
  if (b.ol) return `<ol>${b.ol.map(x => `<li>${x}</li>`).join("")}</ol>`;
  if (b.note) { const n = b.note; return `<div class="note ${n.kind || ""}"><div class="nh">${n.title}<span>${n.tag || (n.kind === "key" ? "Remember this" : n.kind === "warn" ? "Common mistake" : "In practice")}</span></div><div class="nb">${n.body.map(block).join("")}</div></div>`; }
  if (b.code) return `<div class="code"><div class="ch"><span>${b.file || "python"}</span><button data-copy>Copy</button></div><pre>${hl(b.code)}</pre>${b.out ? `<div class="out">${esc(b.out)}</div>` : ""}</div>`;
  if (b.table) { const t = b.table, num = t.num || []; return `<div class="tbl"><table><thead><tr>${t.head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, i) => `<td class="${num.includes(i) ? "n" : ""}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; }
  if (b.plot) { const id = "pl" + plotQueue.length; plotQueue.push([id, b.plot]); const pl = b.plot; return `<div class="plot" id="${id}"><div class="fig" style="height:${pl.h || 300}px"><svg></svg></div>${(pl.params || []).length ? `<div class="ctl">${pl.params.map(pr => `<label>${pr.label}<input type="range" min="${pr.min}" max="${pr.max}" step="${pr.step}" value="${pr.value}" data-p="${pr.id}" aria-label="${esc(pr.label)}"><output></output></label>`).join("")}</div>` : ""}${pl.readout ? '<div class="ro"></div>' : ""}${pl.caption ? `<div class="cap">${pl.caption}</div>` : ""}</div>`; }
  if (b.check) return quizHTML([b.check], "ck" + Math.random().toString(36).slice(2, 8), "Your turn", "One question");
  if (b.html) return b.html;
  return "";
}
function niceTicks(a, b, n) {
  const span = b - a, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0)), r = step0 / mag;
  const step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, out = [];
  for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(+v.toFixed(10));
  return out;
}
function fmtTick(v) { const a = Math.abs(v); return a >= 1000 ? v.toFixed(0) : a >= 10 ? +v.toFixed(1) + "" : +v.toFixed(3) + ""; }
function mountPlot(id, spec) {
  const root = document.getElementById(id); if (!root) return;
  const svg = root.querySelector("svg"), fig = root.querySelector(".fig");
  const ro = root.querySelector(".ro");
  const par = {};
  (spec.params || []).forEach(pr => par[pr.id] = +pr.value);
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight; if (!W) return;
    const p = spec.dyn ? Object.assign({}, par, spec.dyn(par)) : par;
    const xr = typeof spec.x === "function" ? spec.x(p) : spec.x, yr = typeof spec.y === "function" ? spec.y(p) : spec.y;
    const L = 46, R = 16, T = 14, B = 28, pw = W - L - R, ph = H - T - B;
    const sx = x => L + (x - xr[0]) / (xr[1] - xr[0]) * pw, sy = y => T + (1 - (y - yr[0]) / (yr[1] - yr[0])) * ph;
    let g = `<defs><clipPath id="${id}c"><rect x="${L}" y="${T}" width="${pw}" height="${ph}"/></clipPath></defs>`;
    const xt = niceTicks(xr[0], xr[1], W < 520 ? 4 : 8), yt = niceTicks(yr[0], yr[1], 5);
    yt.forEach(v => g += `<line x1="${L}" x2="${L + pw}" y1="${sy(v)}" y2="${sy(v)}" stroke="#1d1d1d"/><text x="${L - 8}" y="${sy(v) + 4}" text-anchor="end">${fmtTick(v)}</text>`);
    xt.forEach(v => g += `<text x="${sx(v)}" y="${H - 8}" text-anchor="middle">${fmtTick(v)}</text>`);
    if (yr[0] < 0 && yr[1] > 0) g += `<line x1="${L}" x2="${L + pw}" y1="${sy(0)}" y2="${sy(0)}" stroke="#4a4a4a"/>`;
    if (xr[0] < 0 && xr[1] > 0) g += `<line y1="${T}" y2="${T + ph}" x1="${sx(0)}" x2="${sx(0)}" stroke="#4a4a4a"/>`;
    g += `<g clip-path="url(#${id}c)">`;
    if (spec.rects) spec.rects(p).forEach(r => { const y0 = sy(0), y1 = sy(r.y); g += `<rect x="${sx(r.x0)}" width="${Math.max(0, sx(r.x1) - sx(r.x0))}" y="${Math.min(y0, y1)}" height="${Math.abs(y1 - y0)}" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.55)" stroke-width="1"/>`; });
    if (spec.area) { const a = spec.area(p), N = 120; let d = `M${sx(a.from)} ${sy(0)}`; for (let i = 0; i <= N; i++) { const x = a.from + (a.to - a.from) * i / N; d += ` L${sx(x)} ${sy(a.f(x, p))}`; } d += ` L${sx(a.to)} ${sy(0)} Z`; g += `<path d="${d}" fill="rgba(255,255,255,.16)"/>`; }
    (spec.fns || []).forEach(fn => {
      const N = Math.max(200, Math.round(pw)); let d = "", pen = false, prev = null;
      for (let i = 0; i <= N; i++) {
        const x = xr[0] + (xr[1] - xr[0]) * i / N; let y; try { y = fn.f(x, p); } catch (e) { y = NaN; }
        const ok = Number.isFinite(y) && Math.abs(y - (prev ?? y)) < (yr[1] - yr[0]) * 3;
        if (!Number.isFinite(y)) { pen = false; prev = null; continue; }
        d += (pen && ok ? " L" : " M") + sx(x).toFixed(1) + " " + sy(Math.max(yr[0] - (yr[1] - yr[0]), Math.min(yr[1] + (yr[1] - yr[0]), y))).toFixed(1);
        pen = true; prev = y;
      }
      g += `<path d="${d}" fill="none" stroke="${fn.faint ? "#7a7a7a" : "#fff"}" stroke-width="${fn.faint ? 1.5 : 2.2}" ${fn.dash ? 'stroke-dasharray="6 5"' : ""}/>`;
    });
    if (spec.segs) spec.segs(p).forEach(s => g += `<line x1="${sx(s.x1)}" y1="${sy(s.y1)}" x2="${sx(s.x2)}" y2="${sy(s.y2)}" stroke="${s.faint ? "#7a7a7a" : "#fff"}" stroke-width="${s.w || 1.5}" ${s.dash ? 'stroke-dasharray="5 4"' : ""}/>`);
    if (spec.vlines) spec.vlines(p).forEach(v => g += `<line x1="${sx(v.x)}" x2="${sx(v.x)}" y1="${T}" y2="${T + ph}" stroke="#8a8a8a" stroke-dasharray="3 4"/>`);
    g += `</g>`;
    if (spec.points) spec.points(p).forEach(pt => { if (pt.y < yr[0] || pt.y > yr[1] || pt.x < xr[0] || pt.x > xr[1]) return; g += `<circle cx="${sx(pt.x)}" cy="${sy(pt.y)}" r="5" fill="${pt.open ? "#0a0a0a" : "#fff"}" stroke="#fff" stroke-width="2"/>${pt.label ? `<text x="${sx(pt.x) + (sx(pt.x) > L + pw - 120 ? -10 : 10)}" y="${sy(pt.y) - 10}" text-anchor="${sx(pt.x) > L + pw - 120 ? "end" : "start"}" style="fill:#fff">${pt.label}</text>` : ""}`; });
    (spec.fns || []).forEach(fn => { if (!fn.label) return; const x = fn.lx ?? xr[1] - (xr[1] - xr[0]) * .02; let y; try { y = fn.f(x, p); } catch (e) { return; } if (!Number.isFinite(y) || y < yr[0] || y > yr[1]) return; g += `<text x="${sx(x)}" y="${sy(y) - 9}" text-anchor="end" style="fill:${fn.faint ? "#9a9a9a" : "#fff"}">${fn.label}</text>`; });
    if (spec.xlabel) g += `<text x="${L + pw}" y="${T + ph - 6}" text-anchor="end">${spec.xlabel}</text>`;
    if (spec.ylabel) g += `<text x="${L + 6}" y="${T + 12}">${spec.ylabel}</text>`;
    svg.innerHTML = g;
    if (ro) ro.innerHTML = spec.readout(p);
    root.querySelectorAll("input[data-p]").forEach(inp => { const pr = spec.params.find(z => z.id === inp.dataset.p); inp.nextElementSibling.textContent = pr.fmt ? pr.fmt(par[pr.id]) : par[pr.id]; });
  };
  root.querySelectorAll("input[data-p]").forEach(inp => inp.addEventListener("input", () => { par[inp.dataset.p] = +inp.value; draw(); }));
  const obs = new ResizeObserver(draw); obs.observe(fig);
}

function lessonNav(m, i) {
  const prev = i > 0 ? m.lessons[i - 1] : null, next = i < m.lessons.length - 1 ? m.lessons[i + 1] : null;
  return `<nav class="pn" aria-label="Lessons">${prev ? `<a href="#l-${m.slug}--${prev[0]}"><small>Previous lesson</small><b>${prev[1]}</b></a>` : `<a href="#m-${m.slug}"><small>Module overview</small><b>${m.title}</b></a>`}
    ${next ? `<a class="r" href="#l-${m.slug}--${next[0]}"><small>Next lesson</small><b>${next[1]}</b></a>` : `<a class="r" href="${isWritten(m.slug) ? "#e-" + m.slug : "#m-" + m.slug}"><small>Last step</small><b>${m.title} exam</b></a>`}</nav>`;
}
function viewLesson(ms, ls, data) {
  const m = M[ms]; if (!m) return notFound();
  const i = m.lessons.findIndex(l => l[0] === ls); if (i < 0) return notFound();
  const l = m.lessons[i], p = P[m.program], c = data && data.lessons && data.lessons[ls];
  plotQueue = [];
  const head = `<div class="lhead"><a class="back" href="#m-${ms}">${m.title} overview</a>
    <div class="where"><span>${p.name}</span><b>Lesson ${i + 1} of ${m.lessons.length}</b><span>${l[3]} min read</span></div>
    <div class="stops" role="img" aria-label="Lesson ${i + 1} of ${m.lessons.length}">${m.lessons.map((_, k) => (k ? `<s class="${k <= i ? "done" : ""}"></s>` : "") + `<i class="${k < i ? "done" : k === i ? "now" : ""}"></i>`).join("")}</div>
    <h1>${l[1]}</h1><p>${l[2]}</p></div>`;
  if (!c) return `<div class="wrap"><div class="lesson"><article>${head}<div class="empty"><h3>This lesson is being written</h3><p style="margin:8px 0 0">It will cover: <b>${l[2]}</b>. Lessons are written module by module, in route map order.</p></div>${lessonNav(m, i)}</article><aside class="toc"></aside></div></div>`;
  const secs = c.sections.map((s, k) => `<h2 id="s${k + 1}">${k + 1}. ${s.t}</h2>${s.b.map(block).join("")}`).join("");
  return `<div class="wrap"><div class="lesson"><article>${head}<div class="body">${c.intro ? c.intro.map(block).join("") : ""}${secs}
    ${c.take ? `<div class="take"><div class="nh">Before you move on, check that you can</div><ul>${c.take.map(t => `<li>${t}</li>`).join("")}</ul></div>` : ""}
    ${c.quiz ? quizHTML(c.quiz, "lq", "End of lesson questions", c.quiz.length + " questions") : ""}</div>${lessonNav(m, i)}</article>
    <aside class="toc" aria-label="Sections"><span class="h">Sections</span><ol>${c.sections.map((s, k) => `<li><a href="#s${k + 1}" data-s="s${k + 1}">${k + 1}. ${s.t}</a></li>`).join("")}</ol></aside></div></div>`;
}
function viewExam(ms, data) {
  const m = M[ms]; if (!m || !data || !data.exam) return notFound();
  return `<div class="wrap" style="max-width:860px">${crumbs([["Library", "#hub"], [m.title, "#m-" + ms], ["Exam"]])}
    <h1 style="margin-top:18px">${m.title} exam</h1><p class="lead">${data.exam.length} questions from the whole module. You pass with 70%. Pick one answer for each question, then submit to see your score and all explanations.</p>
    ${quizHTML(data.exam, "ex", "Exam", data.exam.length + " questions", true)}
    <nav class="pn"><a href="#m-${ms}"><small>Module overview</small><b>${m.title}</b></a>${(() => { const k = Q.order.indexOf(ms); const nx = Q.order.slice(k + 1).map(s => M[s]).find(x => !x.soon); return nx ? `<a class="r" href="#m-${nx.slug}"><small>Next stop on the route</small><b>${nx.title}</b></a>` : ""; })()}</nav></div>`;
}
function viewProjects() {
  return `<div class="wrap">${crumbs([["Library", "#hub"], ["Projects"]])}
    <h1 style="margin-top:18px">Projects</h1><p class="lead">Each notebook builds one part of a research pipeline. Put them together and raw prices go in at one end and a risk report comes out at the other.</p>
    <div class="pipe">${Q.pipeline.map(s => `<div><b>${s.name}</b><span>${s.note}</span></div>`).join("")}</div>
    ${Q.pipeline.map((s, i) => { const ps = Q.projects.filter(p => p.stage === i); return ps.length ? `<section class="pgrp"><h2><em>${i + 1}</em>${s.name}</h2><div class="pcards">${ps.map(pcard).join("")}</div></section>` : ""; }).join("")}</div>`;
}
const pcard = p => `<a class="pcard" href="#x-${p.slug}"><span class="f">${p.slug.replace(/-/g, "_")}.ipynb</span><h3>${p.title}</h3><p>${p.desc}</p><span class="m">${p.level}, about ${p.hours} h, builds on ${M[p.module].title}</span></a>`;
function viewProject(slug, data) {
  const p = PR[slug]; if (!p) return notFound();
  const m = M[p.module];
  const cells = data ? data.cells.map(c => c.md ? `<div class="body" style="margin:18px 0">${c.md.map(block).join("")}</div>` : c.task ? `<div class="note key"><div class="nh">${c.title || "Your turn"}<span>Task</span></div><div class="nb">${c.task.map(block).join("")}</div></div>` : block(c)).join("") : `<div class="empty"><h3>This notebook is being written</h3><p style="margin:8px 0 0">The brief is set. The step-by-step notebook follows once ${m.title} is finished.</p></div>`;
  plotQueue = [];
  return `<div class="wrap" style="max-width:900px">${crumbs([["Library", "#hub"], ["Projects", "#projects"], [p.title]])}
    <div class="where" style="margin-top:22px"><span>${Q.pipeline[p.stage].name}</span><span>${p.level}, about ${p.hours} h</span></div><h1>${p.title}</h1><p class="lead">${p.desc}</p>
    <p class="pre" style="color:var(--mute);margin-top:18px">Builds on <a class="txt" href="#m-${m.slug}">${m.title}</a></p>${cells}</div>`;
}
const notFound = () => `<div class="wrap"><div class="empty" style="margin-top:40px"><h3>This page does not exist</h3><p>The link may be out of date. <a class="txt" href="#roadmap">Go to the route map</a></p></div></div>`;

/* ---------- router ---------- */
function viewTeam() {
  const core = [["Noam", "Computer Science"], ["Nicholas", "Computer Science"], ["Umut", "Computer Science"], ["Dominik", "Mathematics"]];
  return `<div class="wrap">${crumbs([["Team"]])}
  <h1 style="margin-top:18px">The people behind the club</h1>
  <p class="lead">TUD Quantitative Finance is run by students of TU Darmstadt as a division of the Börsen-Team TU Darmstadt e.V. We build trading algorithms together and compete in international quant challenges.</p>
  <section class="founder">
    <div class="fl-role">Founder and Lead</div>
    <h2>Marven Balo</h2>
    <p>Founded the quantitative finance division in July 2026 and leads it: direction, challenges, partners and the Knowledge Hub.</p>
    <div class="fl-row"><a class="btn" href="mailto:contact.mbalo@gmail.com">contact.mbalo@gmail.com</a></div>
  </section>
  <section class="part"><h2><em>1</em>Core team</h2>
    <ul class="crew">${core.map(([n, f]) => `<li><b>${n}</b><span>${f}</span></li>`).join("")}</ul>
  </section>
  <section class="part"><h2><em>2</em>Join us</h2>
    <div class="gate"><div><h3>Every second week, open to everyone</h3><p>No prior knowledge needed. Come to the Arbeitskreis, pick a challenge and build with us. Questions about the club go to the team address.</p></div>
    <a class="btn line" href="mailto:quant@boersen-team.de">quant@boersen-team.de</a></div>
  </section></div>`;
}

async function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || "roadmap";
  let html, nav = "roadmap";
  if (h === "roadmap") html = viewRoadmap();
  else if (h === "hub") { html = viewHub(); nav = "hub"; }
  else if (h === "team") { html = viewTeam(); nav = "team"; }
  else if (h === "programs") { html = viewPrograms(); nav = "programs"; }
  else if (h.startsWith("p-")) { html = viewProgram(h.slice(2)); nav = "programs"; }
  else if (h === "projects") { html = viewProjects(); nav = "projects"; }
  else if (h.startsWith("x-")) { const d = await loadProject(h.slice(2)); html = viewProject(h.slice(2), d); nav = "projects"; }
  else if (h.startsWith("m-")) { html = viewModule(h.slice(2)); nav = "programs"; }
  else if (h.startsWith("e-")) { const s = h.slice(2); const d = await loadContent(s); html = viewExam(s, d); nav = "programs"; }
  else if (h.startsWith("l-")) { const [ms, ls] = h.slice(2).split("--"); const d = await loadContent(ms); html = viewLesson(ms, ls, d); nav = "programs"; }
  else if (/^s\d+$/.test(h)) { return; }
  else html = notFound();
  app.innerHTML = html;
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.dataset.n === nav));
  window.scrollTo(0, 0);
  plotQueue.forEach(([id, spec]) => mountPlot(id, spec));
  typeset(app);
  const t = app.querySelector("h1"); document.title = (t ? t.textContent + " | " : "") + "QFC Knowledge Hub";
  tocSpy();
}
let spy;
function tocSpy() {
  if (spy) spy.disconnect();
  const links = [...app.querySelectorAll(".toc a")]; if (!links.length) return;
  spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.dataset.s === e.target.id)); }), { rootMargin: "-80px 0px -70% 0px" });
  app.querySelectorAll(".body h2[id]").forEach(h => spy.observe(h));
}

/* ---------- events ---------- */
app.addEventListener("click", e => {
  const seg = e.target.closest(".switch button");
  if (seg) { roadView = seg.dataset.v; app.innerHTML = viewRoadmap(); const f = app.querySelector(`.switch button[data-v="${roadView}"]`); if (f) f.focus(); return; }
  const toc = e.target.closest(".toc a");
  if (toc) { e.preventDefault(); const t = document.getElementById(toc.dataset.s); if (t) t.scrollIntoView({ behavior: "smooth" }); return; }
  const cp = e.target.closest("[data-copy]");
  if (cp) { const txt = cp.closest(".code").querySelector("pre").textContent; try { navigator.clipboard.writeText(txt).then(() => { cp.textContent = "Copied"; setTimeout(() => cp.textContent = "Copy", 1400); }, () => { cp.textContent = "Select & copy"; }); } catch (err) { cp.textContent = "Select & copy"; } return; }
  const opt = e.target.closest(".opt");
  if (opt) {
    const qd = opt.closest(".q"), qz = opt.closest(".quiz"), bank = quizBank[qz.id]; if (!bank || qd.classList.contains("done")) return;
    const q = bank.qs[+qd.dataset.i], j = +opt.dataset.j;
    if (bank.exam) { qd.querySelectorAll(".opt").forEach(o => o.classList.remove("picked")); opt.classList.add("picked"); qd.dataset.pick = j; return; }
    qd.classList.add("done");
    qd.querySelectorAll(".opt").forEach((o, k) => { if (k === q.a) o.classList.add("right"); else if (k === j) o.classList.add("wrong"); });
    return;
  }
  const sub = e.target.closest("[data-submit]");
  if (sub) {
    const qz = document.getElementById(sub.dataset.submit), bank = quizBank[qz.id], qds = [...qz.querySelectorAll(".q")];
    const miss = qds.filter(d => d.dataset.pick === undefined).length;
    const s = document.getElementById(qz.id + "-s");
    if (miss) { s.textContent = `${miss} question${miss > 1 ? "s" : ""} still open.`; return; }
    let ok = 0;
    qds.forEach(d => { const q = bank.qs[+d.dataset.i], j = +d.dataset.pick; if (j === q.a) ok++; d.classList.add("done"); d.querySelectorAll(".opt").forEach((o, k) => { o.classList.remove("picked"); if (k === q.a) o.classList.add("right"); else if (k === j) o.classList.add("wrong"); }); });
    const pct = Math.round(ok / qds.length * 100);
    s.innerHTML = `<b>${pct}%</b> <span style="margin-left:10px">${ok} of ${qds.length} correct. ${pct >= 70 ? "Passed, the module is done." : "Not passed yet. Read the explanations and try again."}</span>`;
    sub.textContent = "Start again"; sub.removeAttribute("data-submit"); sub.onclick = () => route();
  }
});
window.addEventListener("hashchange", route);
route();
}
