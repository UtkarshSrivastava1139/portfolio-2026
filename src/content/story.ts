import type { StoryBeat } from "./types";

export const story: readonly StoryBeat[] = [
  {
    id: "already-building",
    title: "Already building",
    body: "I was making websites before my first semester, including freelance sites for schools. College did not introduce me to development; it gave structure to something I was already doing. Since then, I have kept moving from an idea to a working product, learning by building and putting the result in front of people.",
    room: "/work",
    evidenceIds: [],
    source: "draft"
  },
  {
    id: "community-changed-me",
    title: "Community changed me",
    body: "I joined IEEE in 2024 and later helped build student communities through EDC, the CSE Technical Council and the Research Activity Cell. Taking responsibility for teams, events and student initiatives changed how I work: engineering became as much about listening, coordinating and helping others move forward as writing code.",
    room: "/about",
    evidenceIds: ["EDC-MEMBERS", "EDC-EVENTS"],
    source: "draft"
  },
  {
    id: "systems-that-met-real-rooms",
    title: "Systems that met real rooms",
    body: "I have built systems that had to work beyond a demo: a civic complaint platform tested by the public, event infrastructure used by student organisations, and a national hackathon website handling registrations. Those projects taught me to care about the unglamorous parts too: workflows, reliability, clear feedback and what happens after launch.",
    room: "/work",
    evidenceIds: ["EN-VISITS", "HACK4BIHAR-VISITS"],
    source: "draft"
  },
  {
    id: "questions-worth-a-paper",
    title: "Questions worth a paper",
    body: "Research gave me a different way to approach engineering: start with a question, examine constraints and explain what the evidence can actually support. I became the primary author of a published IEEE paper on offline Edge-AI for rural classrooms, and co-authored a separate satellite-swarm MARL study that was accepted and presented at NCEA-SSEM 2026.",
    room: "/about",
    evidenceIds: ["IEEE-EDGE-AI-PAPER", "MARL-PAPER"],
    source: "draft"
  },
  {
    id: "building-whats-next",
    title: "Building what's next",
    body: "My current focus is applied AI, agentic workflows and full-stack systems that solve concrete problems. I want to keep working close to users: understanding what they need, shaping the technical approach, building it, integrating it and improving it from feedback. I am also working toward creating a product of my own.",
    room: "/contact",
    evidenceIds: [],
    source: "draft"
  }
];