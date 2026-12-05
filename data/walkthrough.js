// One scripted conversation. Every line is written in advance; no AI is running.
// status: "in" = in place, "partly" = started, "notyet", "unsure" = to find out.

export const PERSONA = {
  name: "Maria Delgado",
  role: "Operations manager",
  agency: "Cedar Hollow Ambulance",
  fictional: true,
  profile:
    "Cedar Hollow Ambulance is a fictional family-owned company with 42 staff and 9 ambulances. It runs mostly interfacility transfers and event standbys, about 8,500 transports a year. Maria Delgado, the operations manager, looks after technology herself, with an outside IT company a few hours a month for the network and email. Dispatch and patient care reports run on software from two different vendors, billing goes to an outside billing company, and scheduling is a spreadsheet and a group text. Maria uses ChatGPT every day on a personal account, knows two supervisors do the same, and has no written rule for any of it.",
};

export const WELCOME = {
  title: "Welcome to the AI in EMS Advisor",
  lead: "Begin your assessment by introducing yourself below.",
};

export const OPENING =
  "Hi, I'm Callie, CAA's AI advisor for EMS leaders. I'm excited to help you. To start, tell me your name and the agency you work for, if you're comfortable sharing. What you tell me stays private within the California Ambulance Association.";

export const TURNS = [
  {
    answer: "Hi Callie. Maria Delgado, operations manager at Cedar Hollow Ambulance.",
    covers: [{ c: "C1" }],
    callie:
      "Good to meet you, Maria. This takes about ten minutes and ends with a short summary and one thing to do first. Please don't share any patient details with me. To start, how big is Cedar Hollow and what kind of transports do you run?",
  },
  {
    answer: "42 people, 9 ambulances. Mostly interfacility transfers plus event standbys. Around 8,500 transports a year.",
    covers: [{ c: "C2" }],
    callie: "Thanks, that helps me keep this practical for a company your size. Who looks after technology at Cedar Hollow?",
  },
  {
    answer: "Me, mostly. We have an outside IT company a few hours a month for the network and email.",
    covers: [{ c: "C3" }],
    callie:
      "That's useful to know. If something I ask is really a question for them, just say so. Without naming brands, what do you use for dispatch, patient care reports, billing and scheduling?",
  },
  {
    answer:
      "Dispatch software and a separate ePCR, two different vendors. Billing goes to an outside billing company. Scheduling is honestly a spreadsheet and a group text.",
    covers: [{ c: "C4" }],
    callie:
      "A spreadsheet and a group text is more common than you'd think from the vendor booths. Now the first of five areas: who's using AI. Have you asked your staff which AI tools they use for work, including on their own phones?",
  },
  {
    answer:
      "I use ChatGPT every day. Letters, policy wording, cleaning up emails. I know two supervisors do too. I haven't asked everyone.",
    covers: [{ q: "Q1", status: "notyet" }],
    callie:
      "So that's you, two supervisors and an unknown number of others. Asking everyone is worth doing, because you can't set rules for tools you don't know about. What about what you already pay for: does your dispatch software, your ePCR or your billing company use AI?",
  },
  {
    answer:
      "Not sure. The ePCR vendor emailed about an AI narrative feature a few months ago. No idea if it's on. Billing company, no clue.",
    covers: [{ q: "Q2", status: "unsure" }],
    callie:
      "Then that goes on your list of things to find out, and it's one email to each of them. AI often arrives inside software you already own, before anyone decides to turn it on. Is there a list anywhere of the AI in use at Cedar Hollow?",
  },
  {
    answer: "No list.",
    covers: [{ q: "Q3", status: "notyet" }],
    callie:
      "Not surprising, since nobody has been asked yet. Next is patient information, which matters most. Is there a rule that no patient details go into public AI tools, even with the name taken out?",
  },
  {
    answer:
      "No rule. One of our EMTs told me he uses ChatGPT to tidy up his narratives. I told him to take the name out first and figured that covered it.",
    covers: [{ q: "Q4", status: "notyet" }],
    callie:
      "It's good that he told you. The national EMS guidance says taking the name out isn't enough: it treats patient information in a public tool as a risk even with the identifying details removed. I'll come back to this at the end. Do you have signed business associate agreements with your ePCR vendor and your billing company?",
  },
  {
    answer: "Pretty sure. The owner signed them years ago, way before any AI stuff.",
    covers: [{ q: "Q5", status: "partly" }],
    callie:
      "Then they're worth pulling out. An agreement that old won't mention AI, so if either of them has added it, the agreement may not cover what it does with your data. Have you ever asked either of them whether your data is used to train their AI?",
  },
  {
    answer: "Never asked.",
    covers: [{ q: "Q6", status: "notyet" }],
    callie:
      "That's one to put to them in the same email, and I'll include it in your summary. One more on this: is anything recording or taking notes with AI, like a meeting notetaker?",
  },
  {
    answer:
      "Dispatch lines are recorded, does that count? Oh, and the owner's Zoom has a notetaker that joins every meeting on its own.",
    covers: [{ q: "Q7", status: "partly" }],
    callie:
      "The notetaker is the one I mean, and it's easy to miss. Recording raises consent questions in California, so it belongs in your rules and is worth a word with your attorney. On rules: is there anything written on when staff may use AI, and who says yes to a new tool?",
  },
  {
    answer: "Nothing written. If someone wanted to bring in a new tool they'd ask me, I guess.",
    covers: [
      { q: "Q8", status: "notyet" },
      { q: "Q9", status: "partly" },
    ],
    callie:
      "So you're the one who decides; it just isn't on paper yet. Have staff had any training on what is and isn't OK to do with AI?",
  },
  {
    answer: "No.",
    covers: [{ q: "Q10", status: "notyet" }],
    callie:
      "That fits with there being no rule to train them on yet. When a crew member uses AI to help write a patient care report, do they know the report is still theirs to check against what happened and sign?",
  },
  {
    answer: "Crews sign every report and QA reviews a sample. But nobody has said anything about AI specifically.",
    covers: [{ q: "Q11", status: "partly" }],
    callie:
      "The habit is already there, which is the hard part. What's missing is saying it for AI. If AI gets something wrong, would staff know who to tell?",
  },
  {
    answer: "They'd tell a supervisor. Nothing formal.",
    covers: [{ q: "Q12", status: "partly" }],
    callie:
      "That can ride on the reporting route you already have. Now security, and I'll keep it to basics. Does everyone have their own login for the systems that hold patient information?",
  },
  {
    answer: "ePCR yes, everyone has their own. The dispatch computer has one login the whole shift shares.",
    covers: [{ q: "Q13", status: "partly" }],
    callie:
      "With a shared login you can't tell who did what, so that's one for your IT company. Is two-step sign-in turned on for email, and is access shut off the day someone leaves?",
  },
  {
    answer:
      "Email has the two-step codes, IT set that up last year. When someone leaves, IT kills their email. ePCR I shut off myself when I remember.",
    covers: [
      { q: "Q14", status: "in" },
      { q: "Q15", status: "partly" },
    ],
    callie:
      "Email is covered, then. The ePCR is the one to tie to the same day, since that's where the patient records are. Do people use AI through accounts the company controls, or their own?",
  },
  {
    answer: "All personal. Mine included.",
    covers: [{ q: "Q16", status: "notyet" }],
    callie:
      "That means the company can't see what's being used or switch it off. Has anyone checked your security since AI came into the picture, in what HIPAA calls a security risk assessment?",
  },
  {
    answer: "I think the IT company did one a couple of years ago? I'd have to ask.",
    covers: [{ q: "Q17", status: "unsure" }],
    callie:
      "Worth asking them. HIPAA expects one, and an older one won't mention AI. Last area, budget. Do you know what an AI tool would cost if its maker had to sign a business associate agreement?",
  },
  {
    answer: "No. I pay 20 bucks a month for mine out of my own pocket.",
    covers: [{ q: "Q18", status: "notyet" }],
    callie:
      "Then the real price is still unknown, and versions built for patient information can be priced very differently, so it's worth one quote. Beyond the subscription, have you counted the staff time for training and switching over, and has anyone been given time to lead it?",
  },
  {
    answer: "Haven't counted anything. And it'd be me leading it, on top of everything else.",
    covers: [
      { q: "Q19", status: "notyet" },
      { q: "Q20", status: "notyet" },
    ],
    callie:
      "So it lands on you. Small organizations name the time to train staff as a real hurdle, so it belongs in the budget next to the subscription. Last question. If AI could take one job off your plate, what would it be?",
  },
  {
    answer:
      "Filling open shifts. I lose hours every week texting people. I'd love those hours back, but I've never measured them.",
    covers: [{ q: "Q21", status: "partly" }],
    callie:
      "That's a clear first task, and it doesn't touch patient information, which makes it a good place to begin. Here's your summary.",
  },
];

// Shown in the summary under "Two things worth knowing". Each connects answers given above.
export const NOTICED = [
  "All the AI in use at Cedar Hollow today runs on personal accounts, so the company can't see it or switch it off.",
  "The habit you most need is already there: crews sign their reports and QA reviews them. It only needs saying for AI.",
];

export const RULE_TEXT =
  "Do not put any patient details into ChatGPT or any other public AI tool, even with the name removed.";

export const CLOSING =
  "That's everything, Maria. The rule in your first step is short enough to send in the group text you already use. And filling open shifts is something you can start exploring now, because it involves no patient information.";
