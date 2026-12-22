import certBharatMandapamImg from "../assets/life/certs/cert-bharat-mandapam.webp";
import certCybertraceImg from "../assets/life/certs/cert-cybertrace.webp";
import certFlipkartGridImg from "../assets/life/certs/cert-flipkart-grid.webp";
import certGssocImg from "../assets/life/certs/cert-gssoc.webp";
import certHack4DelhiImg from "../assets/life/certs/cert-hack4delhi.webp";
import certHackWithUpImg from "../assets/life/certs/cert-hackwithup.webp";
import certIcsetiAuthorImg from "../assets/life/certs/cert-icseti-author.webp";
import certIitgAnalyticsImg from "../assets/life/certs/cert-iitg-analytics.webp";
import certYesist12Img from "../assets/life/certs/cert-yesist12.webp";
import ieeeYesistMalaysiaImg from "../assets/life/ieee-yesist-malaysia.webp";
import newAiSummitFlagsImg from "../assets/life/new-ai-summit-flags.webp";
import newAiSummitGoogleImg from "../assets/life/new-ai-summit-google.webp";
import newBharatMandapamSoloImg from "../assets/life/new-bharat-mandapam-solo.webp";
import newFoundersPitActionImg from "../assets/life/new-founders-pit-action.webp";
import newFoundersPitAwardImg from "../assets/life/new-founders-pit-award.webp";
import newHack4DelhiTeamImg from "../assets/life/new-hack4delhi-team.webp";
import newHackWithUpInnoplanImg from "../assets/life/new-hackwithup-innoplan.webp";
import newIcsetiPresentImg from "../assets/life/new-icseti-present.webp";
import newIeeeBotsBuildImg from "../assets/life/new-ieee-bots-build.webp";
import newIeeeBotsHardwareImg from "../assets/life/new-ieee-bots-hardware.webp";
import newIeeeDayGroupImg from "../assets/life/new-ieee-day-group.webp";
import newIeeeDayStageImg from "../assets/life/new-ieee-day-stage.webp";
import newIeeeDayTalkImg from "../assets/life/new-ieee-day-talk.webp";
import newIndiaInnovatesHallImg from "../assets/life/new-india-innovates-hall.webp";
import newMicrosoftTeamImg from "../assets/life/new-microsoft-team.webp";
import newNceaSsemPresentImg from "../assets/life/new-ncea-ssem-present.webp";
import newNceaSsemStandeeImg from "../assets/life/new-ncea-ssem-standee.webp";
import newPosterIeeeCsImg from "../assets/life/new-poster-ieee-cs-ambassador.webp";
import newPosterIeeextreme20Img from "../assets/life/new-poster-ieeextreme20.webp";
import newYesistPitchImg from "../assets/life/new-yesist-pitch.webp";
import newYesistSoloImg from "../assets/life/new-yesist-solo.webp";
import newYesistTeamCertsImg from "../assets/life/new-yesist-team-certs.webp";
import posterEdcTechHeadImg from "../assets/life/poster-edc-tech-head.webp";
import posterHack4BiharImg from "../assets/life/poster-hack4bihar.webp";
import posterIeeeWebmasterImg from "../assets/life/poster-ieee-webmaster.webp";

export type LifeIconName =
  | "trophy"
  | "calendar"
  | "globe"
  | "star"
  | "users"
  | "code"
  | "award";

export interface LifeImageSlide {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  year: string;
  place: string;
  story: string;
  iconName: LifeIconName;
  objectPos?: string;
}

export interface LifeStatSlide {
  title: string;
  value: string;
  subtitle: string;
}

export type LifeBentoItem =
  | {
      id: string;
      type: "image-carousel";
      colSpan: string;
      rowSpan: string;
      interval: number;
      eyebrow?: string;
      slides: readonly LifeImageSlide[];
    }
  | {
      id: string;
      type: "stat-carousel";
      colSpan: string;
      rowSpan: string;
      interval: number;
      variant: "signal" | "basalt";
      slides: readonly LifeStatSlide[];
    }
  | {
      id: string;
      type: "quote";
      colSpan: string;
      rowSpan: string;
      text: string;
      author: string;
      note?: string;
    };

export const lifeMicroStats = [
  { value: "120+", label: "EDC members led" },
  { value: "250+", label: "Students mentored" },
  { value: "Top 30", label: "YESIST'12 global" },
  { value: "2", label: "IEEE papers" },
] as const;

/**
 * Curated bento grid for /life using optimized images from Selected pics.
 */
export const lifeBento: readonly LifeBentoItem[] = [
  {
    id: "stages",
    type: "image-carousel",
    colSpan: "md:col-span-2",
    rowSpan: "md:row-span-2",
    interval: 5200,
    eyebrow: "Stages & finals",
    slides: [
      {
        src: ieeeYesistMalaysiaImg,
        alt: "Representing India at the IEEE YESIST'12 2025 Grand Finale in Malaysia",
        title: "IEEE YESIST'12 Finals",
        subtitle: "Malaysia · Top 30 / 3,000+",
        year: "Aug 2025",
        place: "UKM, Malaysia",
        story:
          "Led our team at the IEEE YESIST'12 Grand Finale in Malaysia with ROOTS, representing India among 30 global finalist teams selected from 3,000+ entries.",
        iconName: "globe",
        objectPos: "object-top",
      },
      {
        src: newYesistPitchImg,
        alt: "Pitching ROOTS live at the IEEE YESIST'12 2025 Grand Finale in Malaysia",
        title: "YESIST'12 Live Pitch",
        subtitle: "Malaysia · Grand Finale presentation",
        year: "Aug 2025",
        place: "UKM, Malaysia",
        story:
          "Presenting ROOTS live to the judging panel at Universiti Kebangsaan Malaysia during the global finale.",
        iconName: "star",
        objectPos: "object-top",
      },
      {
        src: newIndiaInnovatesHallImg,
        alt: "Full plenary hall at India Innovates 2026 inside Bharat Mandapam",
        title: "India Innovates 2026",
        subtitle: "Bharat Mandapam · Hack4Delhi Top 30",
        year: "Mar 2026",
        place: "Bharat Mandapam, New Delhi",
        story:
          "Inside the plenary hall at Bharat Mandapam where e-Nivaran was exhibited among the Top 30 teams from 1,500+ entries at Hack4Delhi 2026.",
        iconName: "trophy",
      },
      {
        src: newIcsetiPresentImg,
        alt: "Presenting the ICSETI 2026 offline Edge-AI research paper",
        title: "ICSETI 2026 Paper",
        subtitle: "IEEE Xplore · Primary Author",
        year: "Feb 2026",
        place: "JSS Academy, Noida",
        story:
          "Presenting our primary-author IEEE paper proposing a low-cost offline Edge-AI architecture for smart classrooms in low-connectivity regions.",
        iconName: "award",
        objectPos: "object-top",
      },
      {
        src: newNceaSsemPresentImg,
        alt: "Presenting the MARL satellite swarm coordination paper at NCEA-SSEM 2026",
        title: "NCEA-SSEM 2026",
        subtitle: "Accepted & presented · MARL",
        year: "2026",
        place: "National Student Conference",
        story:
          "Presenting our second research paper on communication-aware decentralized multi-agent reinforcement learning for satellite swarms (accepted and presented, not published).",
        iconName: "star",
        objectPos: "object-top",
      },
      {
        src: newFoundersPitActionImg,
        alt: "Live judging and operations floor at Founder's Pit EDC JSSUN",
        title: "Founder's Pit Floor",
        subtitle: "EDC JSSUN · 270+ participants",
        year: "2026",
        place: "JSS University, Noida",
        story:
          "Running event operations and live judging flows for Founder's Pit 2026 across 75+ teams powered by our custom event platform.",
        iconName: "users",
        objectPos: "object-top",
      },
      {
        src: newIeeeDayStageImg,
        alt: "Speaking on the red-curtain auditorium stage at IEEE Day",
        title: "IEEE Day Stage",
        subtitle: "Auditorium session",
        year: "Oct 2025",
        place: "JSS University, Noida",
        story:
          "Addressing students from the auditorium stage on shipping projects early and growing through student communities.",
        iconName: "calendar",
      },
    ],
  },
  {
    id: "rooms",
    type: "image-carousel",
    colSpan: "md:col-span-1",
    rowSpan: "md:row-span-2",
    interval: 6400,
    eyebrow: "Rooms & visits",
    slides: [
      {
        src: newBharatMandapamSoloImg,
        alt: "Portrait in front of the golden Nataraja statue and Bharat Mandapam",
        title: "Bharat Mandapam",
        subtitle: "India Innovates 2026",
        year: "Mar 2026",
        place: "New Delhi",
        story:
          "Standing outside Bharat Mandapam for the India Innovates showcase with e-Nivaran after placing Top 30 at Hack4Delhi.",
        iconName: "trophy",
        objectPos: "object-[50%_20%]",
      },
      {
        src: newAiSummitFlagsImg,
        alt: "Portrait in front of international flags at AI Impact Summit 2026",
        title: "AI Impact Summit",
        subtitle: "Global AI showcase",
        year: "2026",
        place: "New Delhi",
        story:
          "Attending the India AI Impact Summit 2026 to explore how policy, research, and production AI teams are moving forward.",
        iconName: "globe",
        objectPos: "object-[50%_20%]",
      },
      {
        src: newAiSummitGoogleImg,
        alt: "Beside the Google display at AI Impact Summit 2026",
        title: "Summit Floor",
        subtitle: "Google booth · AI Summit",
        year: "2026",
        place: "AI Impact Summit",
        story:
          "Checking out live AI demos and tooling showcases across the exhibition floor.",
        iconName: "star",
        objectPos: "object-top",
      },
      {
        src: newYesistSoloImg,
        alt: "Solo portrait at the IEEE YESIST'12 2025 Grand Finale banner in Malaysia",
        title: "UKM Malaysia",
        subtitle: "IEEE YESIST'12 Finals",
        year: "Aug 2025",
        place: "Malaysia",
        story:
          "My first international competition stage, carrying ROOTS from campus idea to a global finale.",
        iconName: "globe",
        objectPos: "object-top",
      },
      {
        src: newNceaSsemStandeeImg,
        alt: "Next to the NCEA-SSEM 2026 National Student Conference standee",
        title: "NCEA-SSEM Conference",
        subtitle: "Research presenter",
        year: "2026",
        place: "JSS University, Noida",
        story:
          "Conference day presenting undergraduate work in AI and multi-agent coordination.",
        iconName: "award",
        objectPos: "object-top",
      },
      {
        src: newIeeeDayTalkImg,
        alt: "Speaking to students during IEEE Day 2025",
        title: "IEEE Day Talk",
        subtitle: "Campus session",
        year: "Oct 2025",
        place: "JSS University, Noida",
        story:
          "One of those quiet moments sharing lessons with students just getting started.",
        iconName: "calendar",
        objectPos: "object-top",
      },
    ],
  },
  {
    id: "stat-signal",
    type: "stat-carousel",
    colSpan: "md:col-span-1",
    rowSpan: "md:row-span-1",
    interval: 4300,
    variant: "signal",
    slides: [
      {
        title: "Events Organised",
        value: "30+",
        subtitle: "Organised & volunteered across EDC, IEEE & campus",
      },
      {
        title: "Hackathon Finalist",
        value: "10+",
        subtitle: "Global and national stages reached",
      },
      {
        title: "Speaker Sessions",
        value: "5+",
        subtitle: "LinkedIn, IEEE Day, Orientation, R² & CYBER//TRACE",
      },
      {
        title: "Students Mentored",
        value: "250+",
        subtitle: "Through workshops and project guidance",
      },
    ],
  },
  {
    id: "stat-basalt",
    type: "stat-carousel",
    colSpan: "md:col-span-1",
    rowSpan: "md:row-span-1",
    interval: 5600,
    variant: "basalt",
    slides: [
      {
        title: "EDC Leadership",
        value: "120+",
        subtitle: "Members led across 8 teams",
      },
      {
        title: "EDC Initiatives",
        value: "15+",
        subtitle: "Events and organisational drives hosted",
      },
      {
        title: "IEEEXtreme UP",
        value: "50+",
        subtitle: "Student ambassadors co-led",
      },
      {
        title: "Research Papers",
        value: "2",
        subtitle: "1 published on IEEE Xplore, 1 accepted & presented",
      },
    ],
  },
  {
    id: "teams",
    type: "image-carousel",
    colSpan: "md:col-span-2",
    rowSpan: "md:row-span-1",
    interval: 5900,
    eyebrow: "The people behind it",
    slides: [
      {
        src: newHack4DelhiTeamImg,
        alt: "Team working together with laptops at the Hack4Delhi finale table",
        title: "Hack4Delhi Team",
        subtitle: "Building e-Nivaran",
        year: "2026",
        place: "New Delhi",
        story:
          "Shipping, debugging, and pitching civic infrastructure together through long finale hours.",
        iconName: "trophy",
      },
      {
        src: newMicrosoftTeamImg,
        alt: "Group photo with friends and teammates at Microsoft Office",
        title: "Microsoft Office Crew",
        subtitle: "Industry visit",
        year: "Mar 2025",
        place: "Microsoft Office",
        story:
          "Learning together outside the lecture hall with peers who keep pushing the bar higher.",
        iconName: "users",
        objectPos: "object-top",
      },
      {
        src: newIeeeDayGroupImg,
        alt: "Full IEEE Student Branch group standing across the red-curtain stage",
        title: "IEEE Day 2025",
        subtitle: "Full branch stage photo",
        year: "Oct 2025",
        place: "JSS University, Noida",
        story:
          "Everyone who keeps the Student Branch energetic, ambitious, and running every semester.",
        iconName: "calendar",
      },
      {
        src: newIeeeBotsBuildImg,
        alt: "Hands-on building an Arduino robot prototype during IEEE Bot Blitz",
        title: "IEEE Bot Blitz",
        subtitle: "Hands-on hardware build",
        year: "2025",
        place: "JSS University, Noida",
        story:
          "Stepping away from web apps for a day to wire motors, sensors, and debug a real bot on the lab floor.",
        iconName: "code",
      },
      {
        src: newYesistTeamCertsImg,
        alt: "YESIST'12 team holding finalist certificates in Malaysia",
        title: "YESIST'12 Team",
        subtitle: "Grand Finale certificates",
        year: "Aug 2025",
        place: "Malaysia",
        story:
          "The team and mentors behind ROOTS after wrapping the Grand Finale in Malaysia.",
        iconName: "award",
        objectPos: "object-top",
      },
      {
        src: newHackWithUpInnoplanImg,
        alt: "InnoPlan AI open on laptop alongside HackWithUP builder badge",
        title: "HackWithUP Builder",
        subtitle: "InnoPlan AI on the desk",
        year: "Nov 2025",
        place: "HackWithUP 2025",
        story:
          "Late-night snapshot from the finale desk with InnoPlan AI live on screen and the builder pass ready.",
        iconName: "star",
      },
    ],
  },
  {
    id: "posters",
    type: "image-carousel",
    colSpan: "md:col-span-1",
    rowSpan: "md:row-span-1",
    interval: 4700,
    eyebrow: "Roles & covers",
    slides: [
      {
        src: newPosterIeeextreme20Img,
        alt: "IEEEXtreme 20.0 UP Section Student Co-Lead announcement poster",
        title: "IEEEXtreme 20.0",
        subtitle: "UP Section Co-Lead",
        year: "2026",
        place: "IEEE UP Section",
        story:
          "Co-leading the IEEE UP Section Student Ambassador Program across 50+ ambassadors.",
        iconName: "globe",
        objectPos: "object-top",
      },
      {
        src: newPosterIeeeCsImg,
        alt: "IEEE Computer Society SYP TechX Ambassador announcement poster",
        title: "TechX Ambassador",
        subtitle: "IEEE Computer Society",
        year: "2026",
        place: "Region 10 · UP Section",
        story:
          "Promoting IEEE Computer Society programs and student opportunities across chapters.",
        iconName: "star",
        objectPos: "object-top",
      },
      {
        src: posterEdcTechHeadImg,
        alt: "EDC JSS University Technical Head announcement poster",
        title: "Technical Head",
        subtitle: "EDC JSS University",
        year: "May 2025",
        place: "EDC JSSUN",
        story:
          "Progressed from Founding Member to Technical Head before stepping into Vice President in August 2026.",
        iconName: "globe",
        objectPos: "object-top",
      },
      {
        src: posterHack4BiharImg,
        alt: "Hack4Bihar technical contributor poster",
        title: "Hack4Bihar",
        subtitle: "Technical Contributor",
        year: "2025",
        place: "National Hackathon",
        story:
          "Core technical contributor owning registration workflows across 25,000+ visits and 5,000+ registrations.",
        iconName: "trophy",
        objectPos: "object-top",
      },
      {
        src: posterIeeeWebmasterImg,
        alt: "IEEE JSS University Webmaster poster",
        title: "IEEE Webmaster",
        subtitle: "Student Branch EXCOM",
        year: "Oct 2024-Present",
        place: "IEEE JSSUN SB",
        story:
          "Built and maintain the official Student Branch website and digital operations.",
        iconName: "code",
        objectPos: "object-top",
      },
    ],
  },
  {
    id: "quote",
    type: "quote",
    colSpan: "md:col-span-1",
    rowSpan: "md:row-span-1",
    text: "The best way to predict the future is to invent it.",
    author: "Alan Kay",
    note: "Swap with a personal line anytime",
  },
];

export interface LifeChapter {
  year: string;
  title: string;
  place: string;
  takeaway: string;
  src: string;
  alt: string;
  objectPos?: string;
}

export const lifeChapters: readonly LifeChapter[] = [
  {
    year: "2024-25",
    title: "Bots, lab builds & IEEE SB",
    place: "JSS University, Noida",
    takeaway: "Hands-on hardware sprints at IEEE Bot Blitz alongside maintaining the branch website.",
    src: newIeeeBotsHardwareImg,
    alt: "Close-up of the Arduino robot prototype built during IEEE Bot Blitz",
  },
  {
    year: "Aug 2025",
    title: "Representing India",
    place: "Malaysia · IEEE YESIST'12",
    takeaway: "Led ROOTS to the Grand Finale: Top 30 selected from 3,000+ teams worldwide.",
    src: ieeeYesistMalaysiaImg,
    alt: "Representing India at the IEEE YESIST'12 2025 Grand Finale in Malaysia",
    objectPos: "object-top",
  },
  {
    year: "Nov 2025",
    title: "HackWithUP & builder nights",
    place: "Chandigarh University TBI",
    takeaway: "Grand Finalist desk running InnoPlan AI live between Microsoft visits and campus talks.",
    src: newHackWithUpInnoplanImg,
    alt: "InnoPlan AI open on laptop with HackWithUP builder pass",
  },
  {
    year: "Mar 2026",
    title: "Bharat Mandapam showcase",
    place: "New Delhi · India Innovates",
    takeaway: "Exhibited e-Nivaran after placing Top 30 among 1,500+ teams at Hack4Delhi 2026.",
    src: newBharatMandapamSoloImg,
    alt: "Standing outside Bharat Mandapam by the Nataraja statue",
    objectPos: "object-[50%_20%]",
  },
  {
    year: "2026",
    title: "Research & Founder's Pit",
    place: "ICSETI · NCEA-SSEM · EDC",
    takeaway: "Two IEEE papers presented (one published on IEEE Xplore) and Founder's Pit run for 270+ students.",
    src: newFoundersPitAwardImg,
    alt: "Receiving recognition on stage at Founder's Pit EDC JSSUN",
    objectPos: "object-top",
  },
];

export interface FeaturedCertificate {
  id: string;
  title: string;
  org: string;
  year: string;
  category: string;
  src: string;
  alt: string;
}

export const featuredCertificates: readonly FeaturedCertificate[] = [
  {
    id: "yesist12-finalist",
    title: "IEEE YESIST'12 Grand Finalist",
    org: "Top 30 / 3,000+ · Malaysia",
    year: "2025",
    category: "Global Finale",
    src: certYesist12Img,
    alt: "IEEE YESIST'12 2025 Grand Finale Finalist certificate",
  },
  {
    id: "hack4delhi-top30",
    title: "Hack4Delhi Top 30 Merit",
    org: "Government of Delhi · 1,500+ teams",
    year: "2026",
    category: "National",
    src: certHack4DelhiImg,
    alt: "Hack4Delhi Top 30 certificate of merit",
  },
  {
    id: "bharat-mandapam",
    title: "India Innovates Exhibition",
    org: "Bharat Mandapam, New Delhi",
    year: "2026",
    category: "Showcase",
    src: certBharatMandapamImg,
    alt: "India Innovates Bharat Mandapam participation certificate",
  },
  {
    id: "flipkart-grid",
    title: "Flipkart GRiD 8.0",
    org: "National Semi-Finalist · Prompt the Future",
    year: "Sep 2026",
    category: "National",
    src: certFlipkartGridImg,
    alt: "Flipkart GRiD 8.0 National Semi-Finalist certificate",
  },
  {
    id: "icseti-primary-author",
    title: "ICSETI 2026 Primary Author",
    org: "IEEE Xplore Published Paper",
    year: "2026",
    category: "Research",
    src: certIcsetiAuthorImg,
    alt: "ICSETI 2026 primary author certificate",
  },
  {
    id: "iitg-analytics",
    title: "Summer Analytics 2026",
    org: "IIT Guwahati · C&A Club (6 weeks, DS & ML)",
    year: "2026",
    category: "Program",
    src: certIitgAnalyticsImg,
    alt: "IIT Guwahati Summer Analytics 2026 certificate",
  },
  {
    id: "hackwithup-finalist",
    title: "HackWithUP Grand Finalist",
    org: "Chandigarh University TBI",
    year: "2025",
    category: "Hackathon",
    src: certHackWithUpImg,
    alt: "HackWithUP Grand Finalist certificate",
  },
  {
    id: "cybertrace-2026",
    title: "CYBER//TRACE 2026",
    org: "CSE Technical Council · RAC, JSSUN",
    year: "Oct 2026",
    category: "Organiser",
    src: certCybertraceImg,
    alt: "CYBER//TRACE 2026 certificate of appreciation",
  },
  {
    id: "gssoc-contributor",
    title: "GSSoC Extended Contributor",
    org: "GirlScript Summer of Code",
    year: "2024",
    category: "Open Source",
    src: certGssocImg,
    alt: "GSSoC 2024 Extended Contributor badge",
  },
];

export const outsideLaptopShelf = [
  {
    id: "soundtrack",
    eyebrow: "Music & cinema",
    title: "Soundtrack & sci-fi",
    detail: "Curating favorite playlists, films, and inspirations beyond code.",
    status: "Updating soon",
  },
  {
    id: "field-frames",
    eyebrow: "Travel & friends",
    title: "Unfiltered frames",
    detail: "More candid trips, everyday shots, and favorite memories coming soon.",
    status: "Adding photos",
  },
  {
    id: "off-screen",
    eyebrow: "Daily reset",
    title: "Off the keyboard",
    detail: "Notes on routines, hobbies, and what keeps curiosity going.",
    status: "In progress",
  },
] as const;
