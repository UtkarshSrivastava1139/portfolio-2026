import type { ProfileContent } from "./types";

export const profile: ProfileContent = {
  source: "draft",
  name: "Utkarsh Srivastava",
  monogram: "US",
  positioning: "Computer Science undergraduate with experience building applied AI systems, agentic workflows, full-stack platforms and research prototypes.",
  education: { label: "Education", value: "B.Tech in Computer Science & Engineering (Data Science), JSS University, Noida | 2024–2028", source: "cv" },
  cgpa: { label: "CGPA", value: "8.87/10", source: "cv" },
  location: { label: "Location", value: "Noida, India", source: "draft" },
  portfolio: { label: "Portfolio", value: "https://www.utkarshsrivastava.tech/", source: "draft" },
  linkedin: { label: "LinkedIn", value: "https://www.linkedin.com/in/utkarshsri1139/", source: "draft" },
  github: { label: "GitHub", value: "https://github.com/UtkarshSrivastava1139", source: "draft" },
  email: { label: "Email", value: "utkarshsri1139@gmail.com", source: "draft" },
  resume: { label: "Résumé", value: "/Utkarsh_Srivastava_Resume.pdf", source: "draft" },
  skills: [
    { category: "Programming", items: ["Python", "C++", "JavaScript", "TypeScript", "SQL"], source: "cv" },
    { category: "Frontend", items: ["React", "Next.js", "Vite", "Tailwind CSS"], source: "cv" },
    { category: "Backend & APIs", items: ["Node.js", "Express.js", "FastAPI", "REST APIs", "WebSockets"], source: "cv" },
    { category: "Databases & ORM", items: ["PostgreSQL", "MongoDB", "Supabase", "Prisma"], source: "cv" },
    { category: "AI / ML", items: ["PyTorch", "TensorFlow", "TensorFlow Lite", "YOLOv8", "Scikit-learn", "NLP", "Computer Vision"], source: "cv" },
    { category: "Generative AI", items: ["LLM APIs", "RAG", "AI agents", "multi-agent workflows", "prompt engineering", "model integration and orchestration"], source: "cv" },
    { category: "Developer tools/platforms", items: ["Git", "GitHub", "Postman", "Vercel", "Linux", "Windows"], source: "cv" }
  ],
  experience: [
    { organisation: "AptCoder", title: "AI/ML Intern", period: "Summer 2026 · Four weeks", source: "cv", highlights: ["Completed a four-week AI/ML programme covering ML fundamentals, NLP, preprocessing, model evaluation and deployment.", "Built and deployed an SMS Spam & Phishing Detector using Python, Scikit-learn and Logistic Regression.", "Built a web interface and REST API; serialised the model using Joblib and deployed on Render."] },
    { organisation: "StarkSeek", title: "Software Engineering Intern", period: "December 2024–October 2025 · Part-time · Remote", source: "cv", highlights: ["Revamped the StarkSeek website, taking primary responsibility for frontend development.", "Refactored frontend architecture, improved component organisation and introduced reusable shared components.", "Integrated frontend forms with the existing Django backend.", "Served as a core technical contributor and organising-team member for Hack4Bihar, taking major responsibility for technical execution."] },
    { organisation: "Gaurav Go Technologies", title: "Game Development Intern", period: "June–July 2025 · University-facilitated training internship · Remote", source: "cv", highlights: ["Completed a one-month hands-on game-development programme centred on Unreal Engine 5, C++ and gameplay programming.", "Collaborated on two substantial team-developed games using Unreal Engine 5 and C++/Blueprint-based development."] }
  ],
  leadership: [
    { organisation: "Entrepreneurship Development Cell (EDC), JSS University", title: "Founding Member | Technical Head → Vice President", period: "April 2025–Present", source: "cv", highlights: ["Lead 120+ members across eight cross-functional teams.", "Led the organisation in hosting 15+ events and initiatives.", "Approximately 250+ students mentored through workshops, sessions and project-development guidance."] },
    { organisation: "CSE Technical Council, JSS University", title: "Founding Student Coordinator", period: "20 September 2025–Present", source: "cv", highlights: ["Established the CSE Technical Council under the guidance of the HoD, working with fellow student coordinators of its cells.", "Helped build a student-led ecosystem with AI Innovation Cell, Competitive Programming Cell, Design & Creativity Team and Research Activity Cell."] },
    { organisation: "Research Activity Cell (RAC), CSE Technical Council", title: "Student Coordinator", period: "20 September 2025–Present", source: "cv", highlights: ["Led research and technical learning initiatives, including R² Cohort 2026, a seven-week undergraduate research programme engaging around 30 students.", "Supported research fundamentals, domain exploration, team formation, mentorship and project presentations."] },
    { organisation: "IEEE JSS University Student Branch", title: "Webmaster & Executive Committee Member", period: "October 2024–Present", source: "cv", highlights: ["Built and continue to maintain the Student Branch website and support digital and technical operations.", "Volunteered in and coordinated 25+ branch events and activities.", "Contributed to the Executive Committee's collective membership growth from approximately 48 to 95 members."] },
    { organisation: "IEEEXtreme 20.0 · IEEE Uttar Pradesh Section", title: "Student Ambassador Program Co-Lead", period: "2026–Present", source: "cv", highlights: ["Coordinate 50+ student ambassadors across Uttar Pradesh."] },
    { organisation: "IEEE Computer Society", title: "SYP TechX Ambassador", period: "2026–Present", source: "cv", highlights: ["Promote Computer Society initiatives and opportunities among students and branches."] },
    { organisation: "IEEE YESIST'12 2027", title: "Innovation Track Volunteer · Global Team", period: "2026–Present · Current", source: "draft", highlights: ["Selected as a volunteer for the global team supporting the Innovation Track of IEEE YESIST'12 2027."] }
  ],
  awards: [
    { title: "5th Place · RADIX Talent Match Hackathon, Talencia Global: 5th among 100+ teams with SkillSync.", source: "cv" },
    { title: "Global Finalist · IEEE YESIST'12 2025: Top 30 among 3,000+ teams; represented India at the Grand Finale in Malaysia.", source: "cv" },
    { title: "Hack4Delhi 2026: Top 30 among 1,500+ teams; e-Nivaran exhibited at Bharat Mandapam.", source: "cv" },
    { title: "Flipkart GRiD 8.0: National Semifinalist.", source: "cv" },
    { title: "Lenovo LEAP Hackathon 2026: Grand Finale shortlisted.", source: "cv" },
    { title: "Smart India Hackathon: Internal-round selection at JSS University.", source: "cv" },
    { title: "Convergex Hackathon 2024: Top 5.", source: "cv" },
    { title: "BizTech Ideathon 2025, NDIM: Top 10.", source: "cv" },
    { title: "HackWithUP National Hackathon 2025: Grand Finalist.", source: "cv" },
    { title: "Project Presentation, JSS University: 1st Prize.", source: "cv" },
    { title: "Poster Presentation, JSS University: 2nd Prize.", source: "cv" },
    { title: "IEEEXtreme 19.0: Top 10% globally among 19,000+ participants.", source: "cv" }
  ],
  languages: [
    { language: "English", proficiency: "Full Professional Proficiency", source: "cv" },
    { language: "Hindi", proficiency: "Native or Bilingual Proficiency", source: "cv" }
  ]
};
