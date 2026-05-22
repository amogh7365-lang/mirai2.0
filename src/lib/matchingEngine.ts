import { Opportunity } from "@/data/opportunities";

// Mock User Profile data (In phase 2, this will be fetched from Firebase/User Store)
export const mockUserProfile = {
  skills: {
    "React": 85,
    "TypeScript": 70,
    "Node.js": 40,
    "APIs": 60,
    "Next.js": 80,
    "CSS": 75,
    "UX Design": 50,
    "Innovation": 80,
    "LLMs": 30
  },
  projectsCompleted: ["frontend", "api", "auth", "oss"],
  consistencyScore: 85 // out of 100
};

export interface MatchResult {
  opportunity: Opportunity;
  readinessScore: number;
  skillGaps: string[];
  matchedSkills: { name: string; value: number }[];
}

export function calculateReadiness(opp: Opportunity, userProfile: typeof mockUserProfile): MatchResult {
  let totalWeight = 0;
  let earnedScore = 0;
  const skillGaps: string[] = [];
  const matchedSkills: { name: string; value: number }[] = [];

  // 1. Calculate Skill Match
  opp.requiredSkills.forEach(reqSkill => {
    totalWeight += reqSkill.weight;
    const userSkillLevel = userProfile.skills[reqSkill.name as keyof typeof userProfile.skills] || 0;
    
    // Weighted contribution
    const contribution = (userSkillLevel / 100) * reqSkill.weight;
    earnedScore += contribution;

    matchedSkills.push({ name: reqSkill.name, value: userSkillLevel });

    // If user has less than 50% proficiency in a heavily weighted skill, it's a gap
    if (userSkillLevel < 50 && reqSkill.weight >= 60) {
      skillGaps.push(reqSkill.name);
    }
  });

  let baseSkillScore = (earnedScore / totalWeight) * 100; // 0-100

  // 2. Project Relevance Bonus
  let projectBonus = 0;
  opp.projectsPreferred.forEach(proj => {
    if (userProfile.projectsCompleted.includes(proj)) {
      projectBonus += 5; // +5 points per matching project category
    }
  });

  // 3. Consistency Bonus
  const consistencyBonus = (userProfile.consistencyScore / 100) * 10; // Up to 10 points

  // Final Algorithm
  let finalScore = baseSkillScore * 0.75 + projectBonus + consistencyBonus;
  
  // Cap at 99 (always room for improvement)
  finalScore = Math.min(Math.round(finalScore), 99);

  return {
    opportunity: opp,
    readinessScore: finalScore,
    skillGaps,
    matchedSkills
  };
}

export function rankOpportunities(opps: Opportunity[], userProfile: typeof mockUserProfile): MatchResult[] {
  const matches = opps.map(opp => calculateReadiness(opp, userProfile));
  // Sort descending by readiness score
  return matches.sort((a, b) => b.readinessScore - a.readinessScore);
}
