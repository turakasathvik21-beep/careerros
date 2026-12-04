export type StudentStage =
  | "Class 10 Graduate"
  | "Intermediate / Class 11–12"
  | "B.Tech / Undergraduate"
  | "Final Year / Job Seeker";

export type MilestoneType = "learning" | "project" | "opportunity" | "credential";

export interface RoadmapMilestone {
  id: string;
  title: string;
  type: MilestoneType;
  estimatedHours: number;
  resourceName: string;
  completed: boolean;
}

export interface RoadmapStage {
  id: string;
  phaseLabel: string;
  title: string;
  timeframe: string;
  focusSummary: string;
  milestones: RoadmapMilestone[];
}

export interface CareerPathway {
  id: string;
  title: string;
  category: string;
  fitReason: string;
  recommendedStreamOrDegree: string;
  dayInLife: string;
  coreSkills: string[];
  alternativeTrack: string;
  firstWeekAction: string;
}

export interface DiscoveryResult {
  summary: string;
  recommendedStream: string;
  pathways: CareerPathway[];
}

export interface SkillGapItem {
  id: string;
  name: string;
  category: string;
  currentLevel: "Exploring" | "Building" | "Job-Ready";
  targetLevel: string;
  nextResource: string;
}

export interface ProjectStep {
  stepNumber: number;
  title: string;
  detail: string;
  estimatedHours: number;
}

export interface ProjectBlueprint {
  problemStatement: string;
  techStack: string[];
  buildSteps: ProjectStep[];
  portfolioPitch: string;
}

export interface ProjectIdea {
  id: string;
  title: string;
  summary: string;
  stageFit: string;
  skillsUsed: string[];
  estimatedHours: number;
  status: "Idea" | "In Progress" | "Shipped";
  blueprint?: ProjectBlueprint;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  kind: "Hackathon" | "Internship" | "Scholarship" | "Competition";
  eligibility: string;
  deadline: string;
  status: "Open" | "Closing Soon" | "Saved" | "Applied";
  url: string;
  whyItFits: string;
}

export interface WeeklyTask {
  id: string;
  dayLabel: string;
  title: string;
  category: "Learn" | "Build" | "Opportunity" | "Reflect";
  durationHours: number;
  whyItMatters: string;
  completed: boolean;
}

export interface WeeklyPlan {
  weekFocusTitle: string;
  agentRationale: string;
  totalHours: number;
  tasks: WeeklyTask[];
}

export interface AgentMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  suggestedActions?: Array<{
    title: string;
    category: "Learn" | "Build" | "Opportunity";
    durationHours: number;
  }>;
}

export interface StudentWorkspace {
  id: string;
  name: string;
  stage: StudentStage;
  location: string;
  avatarUrl: string;
  headline: string;
  targetCareer: string;
  recommendedStream: string;
  hoursPerWeek: number;
  interests: string[];
  strengths: string[];
  currentSkills: string[];
  discovery: DiscoveryResult;
  roadmap: RoadmapStage[];
  skillGaps: SkillGapItem[];
  projects: ProjectIdea[];
  opportunities: OpportunityItem[];
  weeklyPlan: WeeklyPlan;
  agentHistory: AgentMessage[];
}
