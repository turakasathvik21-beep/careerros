import type {
  AgentMessage,
  DiscoveryResult,
  OpportunityItem,
  ProjectBlueprint,
  RoadmapMilestone,
  RoadmapStage,
  StudentWorkspace,
  WeeklyPlan,
} from "../types/career";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function runCareerDiscovery(input: {
  stage: string;
  interests: string[];
  strengths: string[];
  learningStyle: string;
  goalUncertainty: string;
}): Promise<DiscoveryResult> {
  return postJson<DiscoveryResult>("/api/career/discover", input);
}

export async function generateCareerRoadmap(input: {
  studentName: string;
  stage: string;
  targetCareer: string;
  currentSkills: string[];
  hoursPerWeek: number;
}): Promise<{ targetCareer: string; horizonLabel: string; stages: RoadmapStage[] }> {
  return postJson("/api/career/roadmap", input);
}

export async function generateProjectBlueprint(input: {
  projectTitle: string;
  studentStage: string;
  currentSkills: string[];
  targetCareer: string;
}): Promise<ProjectBlueprint> {
  return postJson<ProjectBlueprint>("/api/career/project-coach", input);
}

export async function generateResumeIdentity(input: {
  studentName: string;
  stage: string;
  targetCareer: string;
  projects: string[];
  completedMilestones: string[];
}): Promise<{
  linkedinHeadline: string;
  aboutSummary: string;
  resumeBullets: string[];
}> {
  return postJson("/api/career/resume-bullets", input);
}

export async function generateWeeklyActionPlan(input: {
  profile: { name: string; stage: string; targetCareer: string; hoursPerWeek: number };
  pendingMilestones: RoadmapMilestone[];
  trackedOpportunities: OpportunityItem[];
  hoursPerWeek: number;
}): Promise<WeeklyPlan> {
  return postJson<WeeklyPlan>("/api/career/weekly-plan", input);
}

export async function sendAgentMessage(input: {
  message: string;
  history: AgentMessage[];
  studentContext: {
    name: string;
    stage: string;
    targetCareer: string;
    recommendedStream: string;
    hoursPerWeek: number;
    currentSkills: string[];
    completedMilestonesCount: number;
    totalMilestonesCount: number;
    nextPendingMilestones: string[];
    upcomingOpportunities: string[];
    weeklyPlanFocus: string;
  };
}): Promise<{
  reply: string;
  suggestedActions?: Array<{
    title: string;
    category: "Learn" | "Build" | "Opportunity";
    durationHours: number;
  }>;
}> {
  return postJson("/api/career/agent", input);
}

export function buildAgentContext(workspace: StudentWorkspace) {
  const allMilestones = workspace.roadmap.flatMap((s) => s.milestones);
  const completed = allMilestones.filter((m) => m.completed);
  const pending = allMilestones.filter((m) => !m.completed);

  return {
    name: workspace.name,
    stage: workspace.stage,
    targetCareer: workspace.targetCareer,
    recommendedStream: workspace.recommendedStream,
    hoursPerWeek: workspace.hoursPerWeek,
    currentSkills: workspace.currentSkills,
    completedMilestonesCount: completed.length,
    totalMilestonesCount: allMilestones.length,
    nextPendingMilestones: pending.slice(0, 4).map((m) => m.title),
    upcomingOpportunities: workspace.opportunities
      .filter((o) => o.status !== "Applied")
      .slice(0, 3)
      .map((o) => `${o.title} (${o.deadline})`),
    weeklyPlanFocus: workspace.weeklyPlan.weekFocusTitle,
  };
}
