// Plays the scripted conversation. Click the prompt bar: the prepared answer types itself, sends, and Callie replies.
import { ELEMENTS, QUESTIONS } from "../data/questions.js";
import { PERSONA, WELCOME, OPENING, TURNS, NOTICED, CLOSING, RULE_TEXT } from "../data/walkthrough.js";
import { summarize, answersFromTurns } from "./engine.js";

const $ = (s) => document.querySelector(s);
const log = $("#log"), prompt = $("#prompt"), promptText = $("#promptText"), hint = $("#hint");
const areas = $("#areas"), restart = $("#restart"), skip = $("#skip");
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fast = new URLSearchParams(location.search).has("fast") || still;

let turn = 0;        // index of the next prepared answer
let busy = false;    // an answer or a reply is playing
let hurry = false;   // a click during playback finishes it at once
let run = 0;         // increases on restart so old timers stop

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const wait = (ms) => new Promise((r) => setTimeout(r, fast || hurry ? 0 : ms));
const toBottom = () => { log.scrollTop = log.scrollHeight; };

// Which of the five areas does the next question belong to?
function areaAt(i) {
  for (let k = i; k < TURNS.length; k++) {
    const q = TURNS[k].covers.find((c) => c.q);
    if (q) return QUESTIONS.find((x) => x.id === q.q).element;
  }
  return null;
}
function renderAreas(done) {
  const now = done ? null : areaAt(turn);
  const order = ELEMENTS.map((e) => e.id);
  areas.innerHTML = ELEMENTS.map((e) => {
    const cls = done || (now && order.indexOf(e.id) < order.indexOf(now)) ? "done" : e.id === now && turn > 3 ? "now" : "";
    return `<li class="${cls}"${cls === "now" ? ' aria-current="step"' : ""}>${esc(e.name)}</li>`;
  }).join("");
  const cur = areas.querySelector(".now");
  if (cur) cur.scrollIntoView({ block: "nearest", inline: "center", behavior: fast ? "auto" : "smooth" });
}

function bubble(who) {
  const row = document.createElement("div");
  row.className = "msg " + who;
  row.innerHTML = (who === "callie" ? '<span class="avatar" aria-hidden="true">C</span>' : "") + '<div class="bubble"></div>';
  log.appendChild(row);
  toBottom();
  return row.querySelector(".bubble");
}

// Callie "thinks", then her reply appears a few words at a time.
async function callieSays(text, mine) {
  const b = bubble("callie");
  b.innerHTML = '<span class="dots" aria-label="Callie is typing"><i></i><i></i><i></i></span>';
  await wait(650 + Math.min(text.length * 3, 600));
  if (mine !== run) return;
  b.textContent = "";
  const words = text.split(" ");
  for (let i = 0; i < words.length; i++) {
    if (mine !== run) return;
    b.textContent += (i ? " " : "") + words[i];
    toBottom();
    await wait(26);
  }
}

// The prepared answer types itself into the prompt bar, then sends.
async function typeAnswer(text, mine) {
  promptText.className = "prompt-text typing";
  promptText.textContent = "";
  for (let i = 0; i < text.length; i++) {
    if (mine !== run) return;
    if (fast || hurry) { promptText.textContent = text; break; }
    promptText.textContent += text[i];
    await wait(text[i] === " " ? 22 : 14);
  }
  await wait(320);
}

function setPrompt(state) {
  promptText.className = "prompt-text placeholder";
  if (state === "ready") {
    prompt.disabled = false;
    promptText.textContent = turn === 0 ? "Click to respond" : "Click to send the next answer";
    hint.textContent = turn === 0
      ? `You are playing ${PERSONA.name}, ${PERSONA.role.toLowerCase()} at ${PERSONA.agency}. Each click sends her next answer.`
      : `Answer ${turn + 1} of ${TURNS.length}`;
  } else if (state === "wait") {
    prompt.disabled = true;
    promptText.textContent = "Callie is replying";
    hint.textContent = "";
  } else {
    prompt.disabled = true;
    promptText.textContent = "End of the walkthrough";
    hint.textContent = "Use Start over to play it again.";
  }
}

function summaryCard() {
  const s = summarize(answersFromTurns(TURNS));
  const row = (cls, label, q) => `<li><span class="tag ${cls}">${label}</span><span>${esc(q.short)}</span></li>`;
  const card = document.createElement("section");
  card.className = "summary";
  card.setAttribute("aria-label", "Readiness summary");
  card.innerHTML = `
    <h2>${esc(PERSONA.agency)}: where you stand</h2>
    <p class="sub">A summary of what you told me, across the five areas.</p>
    <div class="first">
      <p class="label">Your first step</p>
      <p>${esc(s.firstStep.text)}</p>
      <p class="why">A rule you can send today: &ldquo;${esc(RULE_TEXT)}&rdquo;</p>
    </div>
    <p class="legend"><span><span class="tag in">In place</span></span><span><span class="tag do">Started</span></span><span><span class="tag do not">Not yet</span></span><span><span class="tag find">To find out</span></span></p>
    ${s.elements.map((el) => `
      <div class="area"><h3>${esc(el.name)}</h3><ul class="items">
        ${el.inPlace.map((q) => row("in", "In place", q)).join("")}
        ${el.started.map((q) => row("do", "Started", q)).join("")}
        ${el.notYet.map((q) => row("do not", "Not yet", q)).join("")}
        ${el.toFindOut.map((q) => row("find", "To find out", q)).join("")}
      </ul></div>`).join("")}
    <div class="block"><p class="label">Two things worth knowing</p><ul>${NOTICED.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>
    <div class="block"><p class="label">Where to go next</p><ul>
      ${s.resources.filter((r) => r.key !== "NONE").map((r) => `<li>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a>` : esc(r.name)} <span class="status">${r.toolkit ? "Coming in the AI Toolkit for EMS Leaders" : "Published federal guidance"}</span></li>`).join("")}
    </ul></div>
    <p class="fine">This is not a score, a certification or legal advice. Confirm legal questions with your attorney.</p>`;
  log.appendChild(card);
  card.scrollIntoView({ block: "start", behavior: fast ? "auto" : "smooth" });
}

async function finish(mine) {
  renderAreas(true);
  await wait(500);
  if (mine !== run) return;
  summaryCard();
  await wait(900);
  if (mine !== run) return;
  const b = bubble("callie");
  b.textContent = CLOSING;
  // Keep the top of the summary in view: the reader starts there, not at the closing line.
  log.querySelector(".summary").scrollIntoView({ block: "start", behavior: "auto" });
  setPrompt("end");
  skip.hidden = true;
}

async function play() {
  if (busy) { hurry = true; return; }
  if (turn >= TURNS.length) return;
  busy = true; hurry = false;
  const mine = run, t = TURNS[turn];
  const w = log.querySelector(".welcome");
  if (w && turn === 0) w.classList.add("small");
  await typeAnswer(t.answer, mine);
  if (mine !== run) return;
  bubble("user").textContent = t.answer;
  setPrompt("wait");
  prompt.disabled = false; // stays clickable so a click can finish the reply at once
  turn++;
  renderAreas(false);
  restart.hidden = false;
  await callieSays(t.callie, mine);
  if (mine !== run) return;
  busy = false; hurry = false;
  if (turn >= TURNS.length) return finish(mine);
  setPrompt("ready");
  prompt.focus({ preventScroll: true });
}

async function start() {
  run++; turn = 0; busy = true; hurry = false;
  const mine = run;
  log.innerHTML = `<div class="welcome"><div class="mark" aria-hidden="true">C</div><h2>${esc(WELCOME.title)}</h2><p>${esc(WELCOME.lead)}</p></div>`;
  restart.hidden = true; skip.hidden = false;
  renderAreas(false);
  setPrompt("wait");
  await callieSays(OPENING, mine);
  if (mine !== run) return;
  busy = false;
  setPrompt("ready");
}

function skipToSummary() {
  run++; busy = true;
  const mine = run;
  log.innerHTML = "";
  bubble("callie").textContent = OPENING;
  for (const t of TURNS) { bubble("user").textContent = t.answer; bubble("callie").textContent = t.callie; }
  turn = TURNS.length; restart.hidden = false;
  hurry = true;
  finish(mine).then(() => { busy = false; hurry = false; });
}

document.querySelector("#sideAreas").innerHTML = ELEMENTS.map((e) => `<li>${esc(e.name)}</li>`).join("");
prompt.addEventListener("click", play);
restart.addEventListener("click", start);
skip.addEventListener("click", skipToSummary);
start();
