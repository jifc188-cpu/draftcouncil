// DraftCouncil — multi-agent draft advisor (MVP rule engine).
//
// Architecture (mirrors the workflow story we tell on Devpost):
//   Scout   -> counter-matchup analysis from data.js relations
//   Analyst -> team composition curves & scores (phase, engage, tank, damage mix)
//   Coach   -> reads Scout + Analyst findings (handoff), ranks next picks,
//              and calls a game plan
// Everything is deterministic and data-driven: change the draft and every
// speech changes. No API keys, no network — the council works offline.

"use strict";

const byId = new Map(CHAMPIONS.map((c) => [c.id, c]));
const state = {
  ally: [null, null, null, null, null],   // index = ROLES index
  enemy: [null, null, null, null, null],
  picking: null,                          // { team, index } | null
  pickerRole: "ALL",
  debating: false,
};

const $ = (sel) => document.querySelector(sel);
const esc = (s) => s.replace(/[&<>"']/g, (m) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const pickedIds = () => new Set([...state.ally, ...state.enemy].filter(Boolean));
const teamChamps = (team) => state[team].filter(Boolean).map((id) => byId.get(id));
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const round1 = (n) => Math.round(n * 10) / 10;

/* ================= draft board UI ================= */

function slotHTML(team, i) {
  const id = state[team][i];
  const role = ROLES[i];
  const active = state.picking && state.picking.team === team && state.picking.index === i;
  if (!id) {
    return `<button class="slot${active ? " active" : ""}" data-team="${team}" data-index="${i}">
      <span class="role">${ROLE_LABEL[role]}</span>
      <span class="empty-label">— click to pick —</span></button>`;
  }
  const c = byId.get(id);
  return `<button class="slot filled${active ? " active" : ""}" data-team="${team}" data-index="${i}">
    <span class="role">${ROLE_LABEL[role]}</span>
    <span><span class="champ-name">${esc(c.name)}</span>
    <div class="champ-meta">${c.damage} · ${c.roles.map((r) => ROLE_LABEL[r]).join(" / ")} · ${esc(c.blurb)}</div></span>
    <span class="clear-x" data-clear="${team}:${i}" title="Clear slot" role="button" aria-label="Clear ${esc(c.name)}">✕</span>
  </button>`;
}

function renderBoard() {
  $("#ally-slots").innerHTML = ROLES.map((_, i) => slotHTML("ally", i)).join("");
  $("#enemy-slots").innerHTML = ROLES.map((_, i) => slotHTML("enemy", i)).join("");
  document.querySelectorAll(".slot").forEach((el) => {
    el.addEventListener("click", (ev) => {
      const clear = ev.target.closest("[data-clear]");
      if (clear) {
        ev.stopPropagation();
        const [team, idx] = clear.dataset.clear.split(":");
        state[team][Number(idx)] = null;
        renderBoard(); renderPicker();
        return;
      }
      openPicker(el.dataset.team, Number(el.dataset.index));
    });
  });
}

/* ================= champion picker ================= */

function openPicker(team, index) {
  state.picking = { team, index };
  state.pickerRole = ROLES[index];
  $("#picker").classList.remove("hidden");
  $("#picker-search").value = "";
  renderBoard(); renderPicker();
  $("#picker").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function closePicker() {
  state.picking = null;
  $("#picker").classList.add("hidden");
  renderBoard();
}

function renderPicker() {
  if (!state.picking) return;
  const { team, index } = state.picking;
  $("#picker-title").textContent =
    `Pick ${team === "ally" ? "your" : "enemy"} ${ROLE_LABEL[ROLES[index]]}`;
  const filters = ["ALL", ...ROLES];
  $("#picker-filters").innerHTML = filters.map((r) =>
    `<button class="filter-btn${state.pickerRole === r ? " on" : ""}" data-filter="${r}">${
      r === "ALL" ? "All" : ROLE_LABEL[r]}</button>`).join("");
  document.querySelectorAll("[data-filter]").forEach((b) =>
    b.addEventListener("click", () => { state.pickerRole = b.dataset.filter; renderPicker(); }));

  const q = $("#picker-search").value.trim().toLowerCase();
  const taken = pickedIds();
  const current = state[team][index];
  const list = CHAMPIONS
    .filter((c) => state.pickerRole === "ALL" || c.roles.includes(state.pickerRole))
    .filter((c) => !q || c.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));

  $("#picker-grid").innerHTML = list.length ? list.map((c) => {
    const isTaken = taken.has(c.id) && c.id !== current;
    return `<button class="champ-card" data-champ="${c.id}" ${isTaken ? "disabled" : ""}>
      <div class="cname">${esc(c.name)}</div>
      <div class="cmeta">${c.roles.map((r) => ROLE_LABEL[r]).join(" / ")} · ${c.damage}<br>
      Early ${c.phase.early} · Mid ${c.phase.mid} · Late ${c.phase.late}</div>
      ${isTaken ? '<div class="taken">Already drafted</div>' : ""}
    </button>`;
  }).join("") : '<p class="hint">No champions match that search.</p>';

  document.querySelectorAll("[data-champ]").forEach((b) =>
    b.addEventListener("click", () => {
      state[team][index] = b.dataset.champ;
      closePicker();
    }));
}

/* ================= analysis engine ================= */

function teamStats(champs) {
  const n = champs.length || 1;
  const dmg = { AD: 0, AP: 0, Hybrid: 0 };
  for (const c of champs) dmg[c.damage] += c.damage === "Hybrid" ? 1 : 1;
  return {
    count: champs.length,
    early: avg(champs.map((c) => c.phase.early)),
    mid: avg(champs.map((c) => c.phase.mid)),
    late: avg(champs.map((c) => c.phase.late)),
    engage: Math.max(0, ...champs.map((c) => c.engage)),
    engageAvg: avg(champs.map((c) => c.engage)),
    tank: avg(champs.map((c) => c.tank)),
    cc: avg(champs.map((c) => c.cc)),
    mobility: avg(champs.map((c) => c.mobility)),
    adShare: champs.length ? (dmg.AD + dmg.Hybrid * 0.5) / n : 0,
    apShare: champs.length ? (dmg.AP + dmg.Hybrid * 0.5) / n : 0,
  };
}

// Lane-by-lane counter read. Returns findings Scout can narrate.
function counterFindings() {
  const findings = [];
  for (let i = 0; i < 5; i++) {
    const a = state.ally[i] && byId.get(state.ally[i]);
    const e = state.enemy[i] && byId.get(state.enemy[i]);
    if (a && e) {
      if (a.counters.includes(e.id)) findings.push({ kind: "win", role: ROLES[i], a, e });
      else if (e.counters.includes(a.id)) findings.push({ kind: "lose", role: ROLES[i], a, e });
      else findings.push({ kind: "even", role: ROLES[i], a, e });
    } else if (e && !a) {
      findings.push({ kind: "open-vs", role: ROLES[i], e });
    } else if (a && !e) {
      findings.push({ kind: "open-ally", role: ROLES[i], a });
    }
  }
  // Cross-lane threats: enemy champions that counter several of ours.
  const ally = teamChamps("ally");
  for (const e of teamChamps("enemy")) {
    const victims = ally.filter((a) => e.counters.includes(a.id));
    if (victims.length >= 2) findings.push({ kind: "threat", e, victims });
  }
  // Synergy pairs already locked in on our side.
  for (const a of ally) {
    for (const s of a.synergies) {
      if (state.ally.includes(s) && a.id < s) {
        findings.push({ kind: "synergy", a, b: byId.get(s) });
      }
    }
  }
  return findings;
}

// Score every undrafted champion for a given open role on our team.
function recommend(role) {
  const taken = pickedIds();
  const ally = teamChamps("ally");
  const enemy = teamChamps("enemy");
  const stats = teamStats(ally);
  const laneEnemy = state.enemy[ROLES.indexOf(role)]
    ? byId.get(state.enemy[ROLES.indexOf(role)]) : null;

  const scored = CHAMPIONS
    .filter((c) => !taken.has(c.id))
    .map((c) => {
      let score = 50;
      const reasons = [];
      const risks = [];

      if (c.roles.includes(role)) { score += 14; }
      else if (role !== "SUPPORT" && c.roles.length) { score -= 18; risks.push(`off-role pick — ${c.name} is usually played ${c.roles.map((r) => ROLE_LABEL[r]).join("/")}`); }

      if (laneEnemy) {
        if (c.counters.includes(laneEnemy.id)) {
          score += 16;
          reasons.push(`counters ${laneEnemy.name} in lane — ${c.blurb}`);
        } else if (laneEnemy.counters.includes(c.id)) {
          score -= 14;
          risks.push(`${laneEnemy.name} tends to punish ${c.name} in this matchup`);
        }
      }
      const counteredEnemies = enemy.filter((e) => c.counters.includes(e.id) && e !== laneEnemy);
      if (counteredEnemies.length) {
        score += 5 * counteredEnemies.length;
        reasons.push(`also threatens ${counteredEnemies.map((e) => e.name).join(", ")}`);
      }
      const synergyAllies = ally.filter((a) => c.synergies.includes(a.id) || a.synergies.includes(c.id));
      if (synergyAllies.length) {
        score += 7 * synergyAllies.length;
        reasons.push(`synergizes with ${synergyAllies.map((a) => a.name).join(" + ")}`);
      }
      const enemyCounters = enemy.filter((e) => e.counters.includes(c.id));
      if (enemyCounters.length >= 2) {
        score -= 6 * enemyCounters.length;
        risks.push(`${enemyCounters.map((e) => e.name).join(" and ")} both prey on ${c.name}`);
      }
      // Fill composition gaps.
      if (ally.length >= 2) {
        if (stats.apShare < 0.25 && (c.damage === "AP" || c.damage === "Hybrid")) {
          score += 10; reasons.push("fixes our damage mix — we are almost pure AD right now");
        }
        if (stats.adShare < 0.25 && (c.damage === "AD" || c.damage === "Hybrid")) {
          score += 10; reasons.push("fixes our damage mix — we are almost pure AP right now");
        }
        if (stats.engage < 6 && c.engage >= 8) {
          score += 10; reasons.push("gives us a real engage button, which the comp currently lacks");
        }
        if (stats.tank < 3.5 && c.tank >= 7) {
          score += 8; reasons.push("adds the frontline our carries are missing");
        }
        if (stats.late < 5.5 && c.phase.late >= 8) {
          score += 6; reasons.push("insurance if the game goes long — our late curve is thin");
        }
        if (stats.early < 5.5 && c.phase.early >= 8) {
          score += 6; reasons.push("early pressure to stop the enemy snowballing their lanes");
        }
      }
      if (c.mobility <= 3 && enemy.some((e) => e.engage >= 9)) {
        risks.push("low mobility into hard engage — positioning has to be perfect");
        score -= 4;
      }
      if (!reasons.length) reasons.push(c.blurb[0].toUpperCase() + c.blurb.slice(1));
      return { champ: c, score: Math.round(score), reasons: reasons.slice(0, 3), risks };
    })
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, 3);
}

/* ================= council narration ================= */

const nameList = (champs) => champs.length ? champs.map((c) => c.name).join(", ") : "nobody yet";

function scoutSpeech(findings) {
  const ally = teamChamps("ally"), enemy = teamChamps("enemy");
  const lines = [];
  lines.push(`Board read: we have ${nameList(ally)}; they have ${nameList(enemy)}.`);
  const wins = findings.filter((f) => f.kind === "win");
  const losses = findings.filter((f) => f.kind === "lose");
  const evens = findings.filter((f) => f.kind === "even");
  for (const f of wins) {
    lines.push(`✅ ${ROLE_LABEL[f.role]}: ${f.a.name} counters ${f.e.name}. Play for lane priority and convert it into river control — ${f.a.blurb}.`);
  }
  for (const f of losses) {
    lines.push(`⚠️ ${ROLE_LABEL[f.role]}: ${f.e.name} counters our ${f.a.name}. This lane needs jungle cover or a lane swap plan; do not fight on their terms.`);
  }
  for (const f of evens) {
    lines.push(`➖ ${ROLE_LABEL[f.role]}: ${f.a.name} vs ${f.e.name} is skill-and-jungle dependent. First gank decides it.`);
  }
  for (const f of findings.filter((x) => x.kind === "threat")) {
    lines.push(`🚨 Watch ${f.e.name}: it preys on ${f.victims.map((v) => v.name).join(" and ")}. Track its cooldowns before every objective.`);
  }
  for (const f of findings.filter((x) => x.kind === "synergy")) {
    lines.push(`🤝 Locked-in synergy: ${f.a.name} + ${f.b.name}. Draft around this pair, not against it.`);
  }
  const openVs = findings.filter((f) => f.kind === "open-vs");
  for (const f of openVs) {
    lines.push(`🎯 Our ${ROLE_LABEL[f.role]} is still open against their ${f.e.name} — a counter-pick window. Coach, spend it wisely.`);
  }
  if (!ally.length && !enemy.length) {
    lines.push("Empty board. Give me at least one pick on either side and I will start reading matchups; until then, blind-pick something safe with few counters.");
  } else if (!wins.length && !losses.length && !evens.length && !openVs.length) {
    lines.push("No direct lane matchups are set yet — the counter story will sharpen as more picks lock in.");
  }
  return lines.join("\n");
}

function analystSpeech() {
  const ally = teamChamps("ally"), enemy = teamChamps("enemy");
  const a = teamStats(ally), e = teamStats(enemy);
  const lines = [];
  const curve = (s) => `early ${round1(s.early)} / mid ${round1(s.mid)} / late ${round1(s.late)}`;
  lines.push(`Power curves — us: ${curve(a)}; them: ${curve(e)} (0–10 scale).`);

  const phaseVerdict = (label, us, them) => {
    const d = us - them;
    if (Math.abs(d) < 0.6) return `${label} is roughly even`;
    return d > 0 ? `${label} favors us (+${round1(d)})` : `${label} favors them (+${round1(-d)})`;
  };
  if (ally.length && enemy.length) {
    lines.push(`Phase read: ${phaseVerdict("early game", a.early, e.early)}, ` +
      `${phaseVerdict("mid game", a.mid, e.mid)}, ${phaseVerdict("late game", a.late, e.late)}.`);
    if (a.late - e.late >= 1) lines.push("📈 We outscale. Stall, trade objectives, and let the clock draft for us.");
    if (e.late - a.late >= 1) lines.push("⏰ They outscale. Every minute without a lead is a minute donated — force plays before 25 minutes.");
    if (a.early - e.early >= 1) lines.push("🔥 Our early lanes should generate first dragon and first tower; if we are even at 14 minutes, we misplayed the draft's gift.");
    if (e.early - a.early >= 1) lines.push("🛡️ Survive the first 14 minutes. Give the first dragon if you must; do not give kills with it.");
  }

  const gaps = [];
  if (ally.length >= 2) {
    if (a.engage < 6) gaps.push("no reliable engage — we can only fight when they walk into us");
    if (a.tank < 3.5) gaps.push("no frontline — our carries are the frontline");
    if (a.cc < 4) gaps.push("thin crowd control — picks will be hard to lock down");
    if (a.apShare < 0.25) gaps.push("damage is almost pure AD — one armor stack shuts us down");
    if (a.adShare < 0.25) gaps.push("damage is almost pure AP — one magic-resist stack shuts us down");
    if (a.mobility < 4) gaps.push("low team mobility — side lanes will be hard to answer");
  }
  lines.push(gaps.length
    ? `Composition gaps on our side: ${gaps.join("; ")}.`
    : ally.length >= 2
      ? "Composition check: engage, frontline, CC and damage mix all pass. No structural holes."
      : "Pick at least two champions on our side and I will audit engage, frontline, CC and damage mix.");

  if (enemy.length >= 2) {
    const eGaps = [];
    if (e.engage < 6) eGaps.push("they lack engage — poke and disengage beats them");
    if (e.tank < 3.5) eGaps.push("they are all squishy — burst and picks punish them");
    if (e.apShare < 0.25) eGaps.push("they are nearly pure AD — armor is premium value");
    if (e.adShare < 0.25) eGaps.push("they are nearly pure AP — magic resist is premium value");
    if (eGaps.length) lines.push(`Exploit: ${eGaps.join("; ")}.`);
  }
  return { text: lines.join("\n"), stats: a };
}

function coachSpeech(findings, analyst, recs, role) {
  const ally = teamChamps("ally"), enemy = teamChamps("enemy");
  const lines = [];
  const wins = findings.filter((f) => f.kind === "win").length;
  const losses = findings.filter((f) => f.kind === "lose").length;
  lines.push(`Hearing Scout (${wins} winning, ${losses} losing lane${losses === 1 ? "" : "s"}) and Analyst (our curve peaks ${analyst.stats.mid >= analyst.stats.late ? "mid" : "late"}), here is the call.`);

  if (role && recs.length) {
    const top = recs[0];
    lines.push(`🎯 Next pick (${ROLE_LABEL[role]}): ${top.champ.name}. ${top.reasons[0][0].toUpperCase() + top.reasons[0].slice(1)}.`);
    if (top.risks.length) lines.push(`But know the cost: ${top.risks[0]}.`);
  } else if (!role) {
    lines.push("🎯 Draft is complete on our side — no pick to call. The plan below is how we win with what we have.");
  }

  // Game plan from curves and composition.
  const a = analyst.stats, e = teamStats(enemy);
  const plan = [];
  if (ally.length && enemy.length) {
    if (a.early > e.early + 0.6) plan.push("invade and stack early dragons; convert lane priority into a gold lead before their comp turns on");
    if (a.late > e.late + 0.6) plan.push("play for scaling: concede early skirmishes, protect our carries' farm, fight only at item spikes");
    if (a.engage >= 8) plan.push("group for picks around vision — our engage chain is the win condition");
    if (a.engage < 6 && ally.length >= 3) plan.push("avoid forced 5v5s; split the map and make them come to us");
    if (enemy.some((c) => c.mobility >= 9 && c.tank <= 3)) plan.push("save point-and-click CC for their diver; exhaust and peel over damage");
    if (ally.some((c) => c.phase.late >= 10)) {
      const scaler = ally.find((c) => c.phase.late >= 10);
      plan.push(`funnel resources into ${scaler.name} — the late game runs through them`);
    }
  }
  if (!plan.length) plan.push("play standard: farm lanes, ward river before objectives, fight only with numbers or cooldown advantage");
  lines.push(`📋 Game plan: ${plan.join("; ")}.`);
  lines.push("Remember: this council advises, you decide. If your comfort pick differs, comfort wins games too.");
  return lines.join("\n");
}

/* ================= streaming debate ================= */

const AGENTS = [
  { key: "scout", icon: "🔭", name: "Scout", job: "counter matchups & threats" },
  { key: "analyst", icon: "📊", name: "Analyst", job: "comp curves & structural gaps" },
  { key: "coach", icon: "🧠", name: "Coach", job: "next pick & game plan (reads Scout + Analyst)" },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function streamText(el, text) {
  const span = document.createElement("span");
  span.className = "cursor";
  el.appendChild(span);
  const tokens = text.split(/(?<=\s)/); // word-ish chunks
  let shown = "";
  for (const tok of tokens) {
    shown += tok;
    span.textContent = shown;
    // Faster for long speeches; keeps total debate snappy for demos.
    await sleep(text.length > 700 ? 9 : 16);
  }
  span.classList.remove("cursor");
}

function scoreBarsHTML(stats) {
  const rows = [
    ["Early game", stats.early], ["Mid game", stats.mid], ["Late game", stats.late],
    ["Engage", stats.engage], ["Frontline", stats.tank * 1.4], ["Crowd control", stats.cc * 1.3],
  ];
  return `<div class="scorebars">${rows.map(([label, v]) => {
    const pct = Math.max(0, Math.min(100, v * 10));
    return `<div class="scorebar"><span class="label">${label}</span>
      <span class="track"><span class="fill${v < 4.5 ? " weak" : ""}" style="width:${pct}%"></span></span>
      <span class="val">${round1(Math.min(10, v))}</span></div>`;
  }).join("")}</div>`;
}

function verdictHTML(recs, role) {
  if (!role) {
    return `<div class="verdict-box"><h3>⚖️ Council Verdict</h3>
      <p class="sub">Your draft is complete. Clear a slot if you want a counter-pick recommendation.</p></div>`;
  }
  const cards = recs.map((r, i) => `
    <div class="rec${i === 0 ? " top" : ""}">
      <span class="score">${r.score}</span>
      <div class="rank">${i === 0 ? "★ Council pick" : `Alternative ${i}`}</div>
      <div class="rname">${esc(r.champ.name)}</div>
      <div class="rmeta">${r.champ.roles.map((x) => ROLE_LABEL[x]).join(" / ")} · ${r.champ.damage} · ${esc(r.champ.blurb)}</div>
      <ul>${r.reasons.map((x) => `<li>${esc(x[0].toUpperCase() + x.slice(1))}</li>`).join("")}</ul>
      ${r.risks.length ? `<p class="risk"><strong>Risk:</strong> ${esc(r.risks.join("; "))}.</p>` : ""}
    </div>`).join("");
  return `<div class="verdict-box">
    <h3>⚖️ Council Verdict — next pick: ${ROLE_LABEL[role]}</h3>
    <p class="sub">Ranked by counter value, synergy, and the composition gaps Analyst flagged. Score is relative, not a win probability.</p>
    <div class="rec-grid">${cards}</div></div>`;
}

async function convene() {
  if (state.debating) return;
  state.debating = true;
  const btn = $("#convene");
  btn.disabled = true;
  btn.textContent = "🏛️ Council in session…";
  closePicker();

  const council = $("#council");
  council.classList.remove("hidden");
  const debate = $("#debate");
  const verdict = $("#verdict");
  debate.innerHTML = "";
  verdict.innerHTML = "";
  council.scrollIntoView({ behavior: "smooth", block: "start" });

  const findings = counterFindings();
  const analyst = analystSpeech();
  const openIndex = state.ally.findIndex((x) => !x);
  const role = openIndex >= 0 ? ROLES[openIndex] : null;
  const recs = role ? recommend(role) : [];
  const speeches = {
    scout: scoutSpeech(findings),
    analyst: analyst.text,
    coach: coachSpeech(findings, analyst, recs, role),
  };

  for (const agent of AGENTS) {
    const card = document.createElement("article");
    card.className = `speech ${agent.key}`;
    card.innerHTML = `<div class="avatar" aria-hidden="true">${agent.icon}</div>
      <div class="speech-body">
        <div class="speech-head"><span class="who">${agent.name}</span>
        <span class="job">${agent.job}</span></div>
        <div class="speech-text"></div>
        ${agent.key === "analyst" && teamChamps("ally").length ? scoreBarsHTML(analyst.stats) : ""}
      </div>`;
    debate.appendChild(card);
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    await sleep(260);
    await streamText(card.querySelector(".speech-text"), speeches[agent.key]);
    await sleep(220);
  }

  verdict.innerHTML = verdictHTML(recs, role);
  verdict.scrollIntoView({ behavior: "smooth", block: "nearest" });
  btn.disabled = false;
  btn.textContent = "⚖️ Convene the Council";
  state.debating = false;
}

/* ================= presets & wiring ================= */

function setDraft(allyIds, enemyIds) {
  state.ally = allyIds.slice();
  state.enemy = enemyIds.slice();
  closePicker();
  renderBoard();
}

const PRESET = {
  ally: ["aatrox", "sejuani", null, "jinx", "lulu"],
  enemy: ["ksante", "vi", "ahri", "kaisa", "nautilus"],
};

function randomDraft() {
  const pool = CHAMPIONS.slice().sort(() => Math.random() - 0.5);
  const used = new Set();
  const pickFor = (role) => {
    const c = pool.find((x) => !used.has(x.id) && x.roles.includes(role))
      || pool.find((x) => !used.has(x.id));
    used.add(c.id);
    return c.id;
  };
  const ally = ROLES.map(pickFor);
  const enemy = ROLES.map(pickFor);
  // Leave one ally slot open so the council has a pick to call.
  ally[Math.floor(Math.random() * 5)] = null;
  setDraft(ally, enemy);
}

$("#convene").addEventListener("click", convene);
$("#preset").addEventListener("click", () => setDraft(PRESET.ally, PRESET.enemy));
$("#random").addEventListener("click", randomDraft);
$("#clear").addEventListener("click", () => setDraft([null, null, null, null, null], [null, null, null, null, null]));
$("#picker-close").addEventListener("click", closePicker);
$("#picker-search").addEventListener("input", renderPicker);

renderBoard();
