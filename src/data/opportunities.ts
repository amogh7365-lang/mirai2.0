export type OpportunityType = 'internship' | 'hackathon' | 'open-source';

export interface Opportunity {
  id: string;
  type: OpportunityType;
  title: string;
  company: string;
  location: string;
  deadline: string;
  link: string;
  requiredSkills: { name: string; weight: number }[]; // weight determines importance 1-100
  projectsPreferred: string[]; // e.g., 'auth', 'api', 'llm'
  prizeOrSalary?: string;
}

export const mockOpportunities: Opportunity[] = [
  {
    id: "opp-1",
    type: "internship",
    title: "Backend SWE Intern",
    company: "Vercel",
    location: "Remote",
    deadline: "2026-11-01",
    link: "https://vercel.com/careers",
    requiredSkills: [
      { name: "Node.js", weight: 90 },
      { name: "TypeScript", weight: 85 },
      { name: "APIs", weight: 70 },
      { name: "System Design", weight: 60 }
    ],
    projectsPreferred: ["api", "backend", "auth"],
    prizeOrSalary: "$8k/mo"
  },
  {
    id: "opp-2",
    type: "internship",
    title: "AI Engineer Intern",
    company: "Anthropic",
    location: "San Francisco",
    deadline: "2026-10-15",
    link: "https://anthropic.com",
    requiredSkills: [
      { name: "Python", weight: 95 },
      { name: "LLMs", weight: 80 },
      { name: "Data Structures", weight: 70 },
      { name: "PyTorch", weight: 60 }
    ],
    projectsPreferred: ["llm", "ai", "data"],
    prizeOrSalary: "$9k/mo"
  },
  {
    id: "opp-3",
    type: "hackathon",
    title: "Global AI Hackathon",
    company: "Devfolio",
    location: "Online",
    deadline: "2026-09-01",
    link: "https://devfolio.co",
    requiredSkills: [
      { name: "Innovation", weight: 80 },
      { name: "React", weight: 60 },
      { name: "LLMs", weight: 85 },
      { name: "APIs", weight: 50 }
    ],
    projectsPreferred: ["llm", "frontend", "api"],
    prizeOrSalary: "$50k Prize Pool"
  },
  {
    id: "opp-4",
    type: "internship",
    title: "Frontend Intern",
    company: "Stripe",
    location: "Seattle / Remote",
    deadline: "2026-12-01",
    link: "https://stripe.com/jobs",
    requiredSkills: [
      { name: "React", weight: 90 },
      { name: "TypeScript", weight: 85 },
      { name: "UX Design", weight: 60 },
      { name: "CSS", weight: 75 }
    ],
    projectsPreferred: ["frontend", "auth", "payment"],
    prizeOrSalary: "$7.5k/mo"
  },
  {
    id: "opp-5",
    type: "open-source",
    title: "Core Contributor Fellowship",
    company: "Next.js",
    location: "Remote",
    deadline: "Rolling",
    link: "https://nextjs.org",
    requiredSkills: [
      { name: "Next.js", weight: 95 },
      { name: "React", weight: 80 },
      { name: "Open Source", weight: 70 },
      { name: "Performance", weight: 65 }
    ],
    projectsPreferred: ["frontend", "oss", "tooling"],
    prizeOrSalary: "$5k Grant"
  }
];
