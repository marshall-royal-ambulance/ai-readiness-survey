// Writes the two review documents from the data files, so the documents and the page cannot drift apart.
import { writeFileSync } from "node:fs";
import { ELEMENTS, QUESTIONS, RESOURCES, SOURCES, CONTEXT, V1_CHANGES } from "../data/questions.js";
import { PERSONA, OPENING, TURNS, NOTICED, CLOSING, RULE_TEXT } from "../data/walkthrough.js";
import { summarize, answersFromTurns, STATUS_LABEL } from "../js/engine.js";

const res = (k) => `${RESOURCES[k].name} (${RESOURCES[k].status})`;
let q = `# Readiness questionnaire, version 2

Draft for Collaborative review, December 8, 2026. Generated from \`data/questions.js\`, the same file the walkthrough page reads.

## What changed from the December 2 draft

- **Built on the group's definition.** The ${QUESTIONS.length} questions are organized on the five elements of readiness Steve set out on November 10. The earlier draft's five steps are gone.
- **Two elements filled in.** The earlier draft had no questions on securing the network and little on budget. This version has ${QUESTIONS.filter(x=>x.element==="security").length} and ${QUESTIONS.filter(x=>x.element==="budget").length}.
- **A gap summary, not levels.** Each answer is recorded as in place, started, not yet or to find out. The result lists them by area, then names one first step. There is no score.
- **Sources checked.** Every source was read again on December 5. Three attributions were wrong and are corrected. ${QUESTIONS.filter(x=>x.from==="Proposed").length} questions are new and marked Proposed.
- **Seven earlier questions are out.** Six are about running a first project, which comes after readiness as Steve defined it, or belong in the policy template. One moves to the vendor questionnaire. The table at the end accounts for all 23 and the gate question.

## How a result is produced

1. Each answer is recorded as **In place**, **Started**, **Not yet** or **To find out**.
2. Started and Not yet are the gaps. To find out is what the leader was unsure of. None is a failing.
3. **One first step** is chosen by a fixed order: patient information, then who is using AI, then policy, then security, then budget. It is the first gap in the first area that has one. Patient information comes first because that harm cannot be undone.
4. Each gap points to one resource.

The order in step 3 is proposed, not agreed.

## Where each gap points

| Resource | Status | Questions |
|---|---|---|
${Object.keys(RESOURCES).map(k=>`| ${RESOURCES[k].name} | ${RESOURCES[k].status} | ${QUESTIONS.filter(x=>x.resource===k).map(x=>x.id).join(", ")} |`).join("\n")}

Two things for the group to see here. None of the three toolkit resources exists yet. And the toolkit has no resource for security or for most of budget, two of Steve's five elements.

## Opening questions (not part of the summary)

${CONTEXT.map(c=>`- **${c.id}.** ${c.text}`).join("\n")}

`;
for (const el of ELEMENTS) {
  q += `## ${el.name}\n\nSteve's element: ${el.defined}.\n\n`;
  for (const x of QUESTIONS.filter(y => y.element === el.id)) {
    q += `**${x.id}. ${x.text}**${x.from==="Proposed"?" *Proposed*":""}\n\n`
      + `- Short label: ${x.short}\n- In place looks like: ${x.inPlace}\n- Why we ask: ${x.why}\n- Source: ${x.sources.join("; ")}\n`
      + `- A gap points to: ${res(x.resource)}\n- If this is the first step: ${x.firstStep}\n- From: ${x.from}\n\n`;
  }
}
q += `## What happened to each December 2 question\n\n| Dec 2 | Outcome | Now | Note |\n|---|---|---|---|\n${V1_CHANGES.map(r=>`| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} |`).join("\n")}\n\n`;
q += `## Sources\n\n${Object.entries(SOURCES).map(([k,v])=>`- **${k}**: ${v}`).join("\n")}\n\nThe AMA governance toolkit cited in the December 2 draft sits behind a sign-in and was not read, so no question rests on it. The two federal security sources are written for healthcare organizations generally, not for EMS, and the Joint Commission guidance is written for hospitals and health systems.\n`;
writeFileSync("foundation/READINESS-QUESTIONNAIRE-v2.md", q);

const s = summarize(answersFromTurns(TURNS));
const ids = (a) => a.map(x => x.id).join(", ") || "none";
let w = `# Walkthrough script

Draft for Collaborative review, December 8, 2026. Generated from \`data/walkthrough.js\`, the same file the walkthrough page plays. Every line is written in advance. No AI is running.

## The persona

${PERSONA.profile}

The agency and the person are invented. The profile follows the audience the group named on November 10: a smaller agency without technical staff, led by someone who uses AI daily and has no written policy.

## The conversation

Each of the leader's answers is followed by the question it answers and how it is recorded.

**Callie:** ${OPENING}

`;
TURNS.forEach((t) => {
  const tag = t.covers.map(c => c.q ? `${c.q}: ${STATUS_LABEL[c.status]}` : c.c).join("; ");
  w += `**Maria:** ${t.answer}\n\n> ${tag}\n\n**Callie:** ${t.callie}\n\n`;
});
w += `## The summary Callie shows\n\n`;
for (const el of s.elements) {
  w += `**${el.name}**\n\n`;
  for (const x of el.inPlace) w += `- In place: ${x.short} (${x.id})\n`;
  for (const x of el.started) w += `- Started: ${x.short} (${x.id})\n`;
  for (const x of el.notYet) w += `- Not yet: ${x.short} (${x.id})\n`;
  for (const x of el.toFindOut) w += `- To find out: ${x.short} (${x.id})\n`;
  w += `\n`;
}
w += `**Two things worth knowing**\n\n${NOTICED.map(n=>`- ${n}`).join("\n")}\n\n`;
w += `**Your first step**\n\n${s.firstStep.text} (${s.firstStep.id}, ${s.firstStep.element})\n\nA rule you can send today: "${RULE_TEXT}"\n\n`;
w += `**Where to go for each**\n\n${s.resources.map(r=>`- ${r.name} (${r.status}): ${r.questions.join(", ")}`).join("\n")}\n\n`;
w += `This is a summary of what you told me. It is not a score, a certification or legal advice. Confirm legal questions with your counsel.\n\n**Callie:** ${CLOSING}\n`;
writeFileSync("foundation/WALKTHROUGH-SCRIPT.md", w);
console.log("written", q.length, w.length);
