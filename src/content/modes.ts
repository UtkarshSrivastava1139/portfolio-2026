import type { ContentSource } from "./types";

export type HeroModeId = "builder" | "researcher" | "leader";

export interface HeroMode {
  id: HeroModeId;
  label: string;
  hookLine: string;
  hookLineOptions: readonly string[];
  resultIds: readonly string[];
  source: ContentSource;
}

export const modes: readonly HeroMode[] = [
  {
    id: "builder",
    label: "Builder",
    hookLine: "I build AI systems, and the platforms people actually use them on.",
    hookLineOptions: [],
    resultIds: ["EN-HACK4DELHI", "ROOTS-YESIST", "SKILLSYNC-TEAM-RESULT"],
    source: "draft"
  },
  {
    id: "researcher",
    label: "Researcher",
    hookLine: "I turn engineering questions into testable research.",
    hookLineOptions: [
      "I study how intelligent systems work beyond the lab.",
      "I investigate how AI systems behave under real constraints."
    ],
    resultIds: ["IEEE-EDGE-AI-PAPER", "MARL-PAPER"],
    source: "draft"
  },
  {
    id: "leader",
    label: "Community",
    hookLine: "I organise student teams, events, and sessions that help peers ship.",
    hookLineOptions: [
      "I bring people together to make ideas happen.",
      "I lead student teams from plans to real events."
    ],
    resultIds: ["EDC-MEMBERS", "EDC-EVENTS", "IEX-AMBASSADORS"],
    source: "draft"
  }
];