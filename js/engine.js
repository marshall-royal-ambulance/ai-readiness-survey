// Turns a set of answers into the gap summary. No page code here, so it can be tested on its own.
import { ELEMENTS, QUESTIONS, RESOURCES } from "../data/questions.js";

export const STATUS_LABEL = { in: "In place", partly: "Started", notyet: "Not yet", unsure: "To find out" };

export function answersFromTurns(turns) {
  const answers = {};
  for (const t of turns) for (const c of t.covers) if (c.q) answers[c.q] = c.status;
  return answers;
}

export function summarize(answers) {
  const elements = ELEMENTS.map((el) => {
    const qs = QUESTIONS.filter((q) => q.element === el.id && answers[q.id]);
    return {
      ...el,
      inPlace: qs.filter((q) => answers[q.id] === "in"),
      worthDoing: qs.filter((q) => answers[q.id] === "partly" || answers[q.id] === "notyet"),
      started: qs.filter((q) => answers[q.id] === "partly"),
      notYet: qs.filter((q) => answers[q.id] === "notyet"),
      toFindOut: qs.filter((q) => answers[q.id] === "unsure"),
    };
  });

  // Rule: the first step is the first gap in the highest-priority element that has one.
  // Patient information comes first because that harm cannot be undone.
  const byPriority = [...elements].sort((a, b) => a.priority - b.priority);
  const withGap = byPriority.find((el) => el.worthDoing.length) || byPriority.find((el) => el.toFindOut.length);
  const firstQ = withGap ? withGap.worthDoing[0] || withGap.toFindOut[0] : null;

  // Resources: each gap or unknown points to one resource; list each resource once with the areas it serves.
  const resources = [];
  for (const el of elements) {
    for (const q of [...el.worthDoing, ...el.toFindOut]) {
      let r = resources.find((x) => x.key === q.resource);
      if (!r) resources.push((r = { key: q.resource, ...RESOURCES[q.resource], questions: [] }));
      r.questions.push(q.id);
    }
  }
  return { elements, firstStep: firstQ ? { id: firstQ.id, element: withGap.name, text: firstQ.firstStep } : null, resources };
}
