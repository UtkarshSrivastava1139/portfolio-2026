import type { ResearchContent } from "./types";

export const research: readonly ResearchContent[] = [
  {
    slug: "edge-ai-smart-classrooms", source: "cv",
    title: "A Low-Cost Offline Edge-AI Reference Architecture for Smart Classrooms in Rural India",
    role: "Primary Author", venue: "ICSETI 2026", status: "Published",
    summary: [
      "Proposed a low-cost, offline Edge-AI reference architecture for rural and resource-constrained classrooms.",
      "Investigated Raspberry Pi-based local inference using TensorFlow Lite and quantised models.",
      "Addressed multimodal classroom interaction through gesture recognition, speech processing and engagement analytics.",
      "Incorporated offline-first processing and privacy-preserving local data architecture.",
      "Proposed approximate deployment cost of US$300 per classroom."
    ],
    doi: "https://doi.org/10.1109/ICSETI.2026.11636417",
    ieeeUrl: "https://ieeexplore.ieee.org/document/11636417/"
  },
  {
    slug: "satellite-swarm-marl", source: "cv",
    title: "Communication-Aware Decentralized Multi-Agent Reinforcement Learning for Autonomous Satellite Swarm Coordination: A Negative Result and Diagnostic Study",
    role: "Co-Author", venue: "NCEA-SSEM 2026 · AI/ML Track", status: "Accepted and Presented",
    summary: [
      "Contributed to research investigating decentralized multi-agent reinforcement learning for satellite coordination under intermittent communication.",
      "Supported implementation and evaluation of IPPO/MAPPO experimental configurations.",
      "Contributed substantially to documentation, manuscript writing, results communication, presentation and submission."
    ],
    publicationNote: "Publication/DOI status is not established; classify as accepted and presented, not published."
  }
];
