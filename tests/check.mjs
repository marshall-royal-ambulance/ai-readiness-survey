import assert from "node:assert/strict";
import { ELEMENTS, QUESTIONS, RESOURCES, V1_CHANGES, CONTEXT } from "../data/questions.js";
import { TURNS, OPENING, CLOSING, NOTICED, PERSONA } from "../data/walkthrough.js";
import { summarize, answersFromTurns } from "../js/engine.js";

let n = 0; const ok = (name, fn) => { fn(); n++; console.log("ok  " + name); };

ok("15 to 25 questions (Nov 10)", () => assert.ok(QUESTIONS.length >= 15 && QUESTIONS.length <= 25, String(QUESTIONS.length)));
ok("five elements, unique priorities", () => { assert.equal(ELEMENTS.length, 5); assert.equal(new Set(ELEMENTS.map(e => e.priority)).size, 5); });
ok("every element has at least 3 questions", () => ELEMENTS.forEach(e => assert.ok(QUESTIONS.filter(q => q.element === e.id).length >= 3, e.id)));
ok("question ids unique and sequential", () => QUESTIONS.forEach((q, i) => assert.equal(q.id, "Q" + (i + 1))));
ok("every question complete", () => QUESTIONS.forEach(q => {
  for (const k of ["short", "text", "inPlace", "why", "firstStep", "from"]) assert.ok(q[k] && q[k].length > 4, q.id + " " + k);
  assert.ok(q.sources.length >= 1, q.id + " source"); assert.ok(RESOURCES[q.resource], q.id + " resource");
  assert.ok(ELEMENTS.some(e => e.id === q.element), q.id + " element");
}));
ok("v1 change table accounts for gate + 23", () => {
  assert.equal(V1_CHANGES.length, 24);
  const ids = V1_CHANGES.map(r => r[0]); assert.equal(new Set(ids).size, 24);
  for (let i = 1; i <= 23; i++) assert.ok(ids.includes(String(i)), "v1 " + i);
  for (const [id, verdict, to] of V1_CHANGES) {
    if (verdict === "Kept") { assert.ok(to, id); to.split(", ").forEach(t => assert.ok(QUESTIONS.some(q => q.id === t), id + "->" + t)); }
    else assert.equal(to, "", id);
  }
});
ok("'from' fields agree with the change table", () => {
  for (const q of QUESTIONS) {
    const rows = V1_CHANGES.filter(r => r[2].split(", ").includes(q.id)).map(r => r[0]);
    if (q.from === "Proposed") assert.equal(rows.length, 0, q.id);
    else {
      const named = [...q.from.matchAll(/Q(\d+)/g)].map(m => m[1]).concat(/gate/i.test(q.from) ? ["Gate"] : []);
      assert.deepEqual([...rows].sort(), [...named].sort(), q.id + " from=" + q.from + " table=" + rows);
    }
  }
});

const answers = answersFromTurns(TURNS);
ok("walkthrough covers every question exactly once", () => {
  const seen = TURNS.flatMap(t => t.covers.filter(c => c.q).map(c => c.q));
  assert.equal(seen.length, new Set(seen).size, "duplicate"); assert.deepEqual([...seen].sort(), QUESTIONS.map(q => q.id).sort());
});
ok("walkthrough asks questions in order", () => {
  const seen = TURNS.flatMap(t => t.covers.filter(c => c.q).map(c => +c.q.slice(1)));
  assert.deepEqual(seen, [...seen].sort((a, b) => a - b));
});
ok("walkthrough covers every context item", () => assert.deepEqual(TURNS.flatMap(t => t.covers.filter(c => c.c).map(c => c.c)), CONTEXT.map(c => c.id)));
ok("statuses valid", () => Object.values(answers).forEach(s => assert.ok(["in", "partly", "notyet", "unsure"].includes(s))));

const sentences = s => s.replace(/"[^"]*"/g, "x").split(/(?<=[.?!])\s+/).filter(Boolean).length;
ok("Callie: at most 4 sentences a turn, and every turn but the last ends in a question", () => TURNS.forEach((t, i) => {
  assert.ok(sentences(t.callie) <= 4, `turn ${i + 1}: ${sentences(t.callie)} sentences`);
  if (i < TURNS.length - 1) assert.ok(t.callie.trim().endsWith("?"), `turn ${i + 1} does not end with a question`);
}));
ok("leader answers are short (under 45 words)", () => TURNS.forEach((t, i) => assert.ok(t.answer.split(/\s+/).length < 45, `turn ${i + 1}`)));
ok("statuses: 1 in place, 8 started, 10 not yet, 2 to find out", () => {
  const c = {}; Object.values(answers).forEach(v => c[v] = (c[v] || 0) + 1); assert.deepEqual(c, { notyet: 10, unsure: 2, partly: 8, in: 1 });
});
ok("no em dashes or banned filler in copy", () => {
  const all = [OPENING, CLOSING, ...NOTICED, PERSONA.profile, ...TURNS.flatMap(t => [t.answer, t.callie]), ...QUESTIONS.flatMap(q => [q.text, q.why, q.firstStep, q.inPlace])].join("\n");
  assert.ok(!/—|–/.test(all), "dash"); assert.ok(!/\b(leverage|delve|robust|seamless|journey)\b/i.test(all), "filler");
});

const s = summarize(answers);
ok("first step is the patient information rule (Q4)", () => assert.equal(s.firstStep.id, "Q4"));
ok("summary by hand", () => {
  const got = Object.fromEntries(s.elements.map(e => [e.id, [e.inPlace.map(q => q.id), e.worthDoing.map(q => q.id), e.toFindOut.map(q => q.id)]]));
  assert.deepEqual(got, {
    use: [[], ["Q1", "Q3"], ["Q2"]],
    phi: [[], ["Q4", "Q5", "Q6", "Q7"], []],
    policy: [[], ["Q8", "Q9", "Q10", "Q11", "Q12"], []],
    security: [["Q14"], ["Q13", "Q15", "Q16"], ["Q17"]],
    budget: [[], ["Q18", "Q19", "Q20", "Q21"], []],
  });
});
ok("every gap points to a resource; toolkit holes are visible", () => {
  const keys = s.resources.map(r => r.key); assert.deepEqual([...keys].sort(), ["GP", "NONE", "SEC", "UC", "VQ"]);
});
ok("first-step rule: a clean PHI record moves the first step to 'who is using AI'", () => {
  const a = { ...answers, Q4: "in", Q5: "in", Q6: "in", Q7: "in" }; assert.equal(summarize(a).firstStep.id, "Q1");
});
ok("first-step rule: all in place gives no first step; only unknowns gives a find-out", () => {
  const all = Object.fromEntries(QUESTIONS.map(q => [q.id, "in"])); assert.equal(summarize(all).firstStep, null);
  assert.equal(summarize({ ...all, Q17: "unsure" }).firstStep.id, "Q17");
});
console.log(`\n${n} checks passed`);
