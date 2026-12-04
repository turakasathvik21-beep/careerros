import React, { useEffect, useState } from "react";
import {
  Compass,
  FolderGit2,
  LayoutDashboard,
  Map,
  Menu,
  MessageSquare,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { PRESET_STUDENT_JOURNEYS } from "./data/studentJourneys";
import type {
  AgentMessage,
  CareerPathway,
  DiscoveryResult,
  OpportunityItem,
  ProjectBlueprint,
  ProjectIdea,
  RoadmapStage,
  StudentStage,
  StudentWorkspace,
  WeeklyTask,
} from "./types/career";
import { OverviewHub } from "./components/OverviewHub";
import { DiscoverView } from "./components/DiscoverView";
import { RoadmapSkillsView } from "./components/RoadmapSkillsView";
import { BuildOpportunitiesView } from "./components/BuildOpportunitiesView";
import { AgentCompanionDrawer } from "./components/AgentCompanionDrawer";
import { OnboardingModal } from "./components/OnboardingModal";

type ActiveTab = "overview" | "discover" | "roadmap" | "opportunities";

const STORAGE_KEY = "careeros_workspaces_v1";
const ACTIVE_ID_KEY = "careeros_active_id_v1";

class WorkspaceErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="p-8 max-w-xl mx-auto mt-12 bg-white border border-slate-200 rounded-xl space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            Something interrupted this view
          </h2>
          <p className="text-sm text-slate-700">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: "" })}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
          >
            Reload View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function StudentAvatar({
  name,
  avatarUrl,
  sizeClass = "w-9 h-9",
}: {
  name: string;
  avatarUrl: string;
  sizeClass?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (!avatarUrl || imgFailed) {
    return (
      <div
        aria-hidden="true"
        className={`${sizeClass} rounded-full bg-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center shrink-0`}
      >
        {initials || "ST"}
      </div>
    );
  }

  return (
    <img
      src={avatarUrl}
      alt={`${name} profile portrait`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${sizeClass} rounded-full object-cover border border-slate-200 shrink-0`}
    />
  );
}

export default function App() {
  const [workspaces, setWorkspaces] = useState<StudentWorkspace[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return PRESET_STUDENT_JOURNEYS;
  });

  const [activeId, setActiveId] = useState<string>(() => {
    try {
      const savedId = localStorage.getItem(ACTIVE_ID_KEY);
      if (savedId) return savedId;
    } catch {
      // Ignore
    }
    return PRESET_STUDENT_JOURNEYS[0].id;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [agentInitialPrompt, setAgentInitialPrompt] = useState<string | undefined>(undefined);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspaces));
      localStorage.setItem(ACTIVE_ID_KEY, activeId);
    } catch {
      // Ignore quota errors
    }
  }, [workspaces, activeId]);

  const activeWorkspace =
    workspaces.find((w) => w.id === activeId) || workspaces[0];

  const updateActiveWorkspace = (
    updater: (prev: StudentWorkspace) => StudentWorkspace
  ) => {
    setWorkspaces((prevList) =>
      prevList.map((w) => (w.id === activeWorkspace.id ? updater(w) : w))
    );
  };

  const handleToggleWeeklyTask = (taskId: string) => {
    updateActiveWorkspace((w) => ({
      ...w,
      weeklyPlan: {
        ...w.weeklyPlan,
        tasks: w.weeklyPlan.tasks.map((t) =>
          t.id === taskId ? { ...t, completed: !t.completed } : t
        ),
      },
    }));
  };

  const handleUpdateWeeklyPlan = (plan: StudentWorkspace["weeklyPlan"]) => {
    updateActiveWorkspace((w) => ({ ...w, weeklyPlan: plan }));
  };

  const handleUpdateHoursPerWeek = (hours: number) => {
    updateActiveWorkspace((w) => ({ ...w, hoursPerWeek: hours }));
  };

  const handleApplyDiscovery = (
    discovery: DiscoveryResult,
    meta: { stage: StudentStage; interests: string[]; strengths: string[] }
  ) => {
    updateActiveWorkspace((w) => ({
      ...w,
      stage: meta.stage,
      interests: meta.interests,
      strengths: meta.strengths,
      recommendedStream: discovery.recommendedStream,
      discovery,
    }));
  };

  const handleAdoptPathway = (
    pathway: CareerPathway,
    generatedStages?: RoadmapStage[]
  ) => {
    updateActiveWorkspace((w) => ({
      ...w,
      targetCareer: pathway.title,
      recommendedStream: pathway.recommendedStreamOrDegree,
      roadmap:
        generatedStages && generatedStages.length > 0 ? generatedStages : w.roadmap,
    }));
    setActiveTab("roadmap");
  };

  const handleToggleMilestone = (stageId: string, milestoneId: string) => {
    updateActiveWorkspace((w) => ({
      ...w,
      roadmap: w.roadmap.map((st) =>
        st.id === stageId
          ? {
              ...st,
              milestones: st.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : st
      ),
    }));
  };

  const handleReplaceRoadmap = (stages: RoadmapStage[]) => {
    updateActiveWorkspace((w) => ({ ...w, roadmap: stages }));
  };

  const handleCycleSkillLevel = (skillId: string) => {
    const order: Array<"Exploring" | "Building" | "Job-Ready"> = [
      "Exploring",
      "Building",
      "Job-Ready",
    ];
    updateActiveWorkspace((w) => ({
      ...w,
      skillGaps: w.skillGaps.map((sk) => {
        if (sk.id !== skillId) return sk;
        const next = order[(order.indexOf(sk.currentLevel) + 1) % order.length];
        return { ...sk, currentLevel: next };
      }),
    }));
  };

  const handleCycleProjectStatus = (projectId: string) => {
    const order: Array<ProjectIdea["status"]> = ["Idea", "In Progress", "Shipped"];
    updateActiveWorkspace((w) => ({
      ...w,
      projects: w.projects.map((p) => {
        if (p.id !== projectId) return p;
        const next = order[(order.indexOf(p.status) + 1) % order.length];
        return { ...p, status: next };
      }),
    }));
  };

  const handleSaveProjectBlueprint = (
    projectId: string,
    blueprint: ProjectBlueprint
  ) => {
    updateActiveWorkspace((w) => ({
      ...w,
      projects: w.projects.map((p) =>
        p.id === projectId ? { ...p, blueprint } : p
      ),
    }));
  };

  const handleAddProject = (project: ProjectIdea) => {
    updateActiveWorkspace((w) => ({
      ...w,
      projects: [project, ...w.projects],
    }));
  };

  const handleUpdateOpportunityStatus = (
    oppId: string,
    status: OpportunityItem["status"]
  ) => {
    updateActiveWorkspace((w) => ({
      ...w,
      opportunities: w.opportunities.map((o) =>
        o.id === oppId ? { ...o, status } : o
      ),
    }));
  };

  const handleAddTaskToWeeklyPlan = (task: WeeklyTask) => {
    updateActiveWorkspace((w) => ({
      ...w,
      weeklyPlan: {
        ...w.weeklyPlan,
        totalHours: Number((w.weeklyPlan.totalHours + task.durationHours).toFixed(1)),
        tasks: [task, ...w.weeklyPlan.tasks],
      },
    }));
  };

  const handleAppendAgentMessages = (messages: AgentMessage[]) => {
    updateActiveWorkspace((w) => ({
      ...w,
      agentHistory: [...w.agentHistory, ...messages],
    }));
  };

  const handleCreateCustomWorkspace = (newWorkspace: StudentWorkspace) => {
    setWorkspaces((prev) => [newWorkspace, ...prev]);
    setActiveId(newWorkspace.id);
    setActiveTab("overview");
  };

  const handleResetDemo = () => {
    setWorkspaces(PRESET_STUDENT_JOURNEYS);
    setActiveId(PRESET_STUDENT_JOURNEYS[0].id);
    setActiveTab("overview");
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ACTIVE_ID_KEY);
    } catch {
      // Ignore
    }
  };

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "overview", label: "Weekly Action Hub", icon: LayoutDashboard },
    { id: "discover", label: "Discover Path", icon: Compass },
    { id: "roadmap", label: "Roadmap & Skills", icon: Map },
    { id: "opportunities", label: "Build & Opportunities", icon: FolderGit2 },
  ];

  const tabTitles: Record<ActiveTab, string> = {
    overview: "Weekly Action Hub",
    discover: "Discover Path",
    roadmap: "Roadmap & Skills",
    opportunities: "Build & Opportunities",
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-white border-r border-slate-200">
      <div className="p-5 space-y-6">
        <div className="flex items-center justify-between">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            CareerOS
          </span>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Workspace sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full min-h-[40px] flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-blue-50 text-blue-800"
                    : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${isActive ? "text-blue-700" : "text-slate-500"}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-5 border-t border-slate-200 space-y-3">
          <p className="text-xs font-semibold text-slate-600">Student Journeys</p>
          <div className="space-y-1.5" role="group" aria-label="Switch student journey">
            {workspaces.map((w) => {
              const selected = w.id === activeWorkspace.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setActiveId(w.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 p-2 rounded-lg text-left border transition-colors ${
                    selected
                      ? "bg-slate-50 border-slate-300"
                      : "bg-white border-transparent hover:bg-slate-50"
                  }`}
                >
                  <StudentAvatar name={w.name} avatarUrl={w.avatarUrl} />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {w.name}
                    </p>
                    <p className="text-xs text-slate-600 truncate">{w.stage}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setOnboardingOpen(true);
              setMobileNavOpen(false);
            }}
            className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-800 bg-blue-50/70 border border-blue-200 rounded-lg hover:bg-blue-100/70 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            New Student Journey
          </button>
        </div>
      </div>

      <div className="p-5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
        <span>Saved locally</span>
        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-900 font-medium"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-700 focus:text-white focus:rounded-lg focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside aria-label="Workspace navigation" className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-50">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileNavOpen}
              className="lg:hidden min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 truncate">
              <span className="font-medium text-slate-900 whitespace-nowrap shrink-0">
                {activeWorkspace.name}
              </span>
              <span aria-hidden="true">/</span>
              <span className="truncate">{tabTitles[activeTab]}</span>
            </nav>
          </div>

          <button
            type="button"
            aria-expanded={agentOpen}
            onClick={() => {
              setAgentInitialPrompt(undefined);
              setAgentOpen(true);
            }}
            className="min-h-[38px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            Career Agent
          </button>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 px-4 sm:px-8 py-8 max-w-6xl w-full mx-auto focus:outline-none">
          <WorkspaceErrorBoundary>
            {activeTab === "overview" && (
              <OverviewHub
                workspace={activeWorkspace}
                onToggleWeeklyTask={handleToggleWeeklyTask}
                onUpdateWeeklyPlan={handleUpdateWeeklyPlan}
                onUpdateHoursPerWeek={handleUpdateHoursPerWeek}
                onNavigate={(tab) => setActiveTab(tab)}
                onOpenAgent={(prompt) => {
                  setAgentInitialPrompt(prompt);
                  setAgentOpen(true);
                }}
              />
            )}

            {activeTab === "discover" && (
              <DiscoverView
                workspace={activeWorkspace}
                onApplyDiscovery={handleApplyDiscovery}
                onAdoptPathway={handleAdoptPathway}
              />
            )}

            {activeTab === "roadmap" && (
              <RoadmapSkillsView
                workspace={activeWorkspace}
                onToggleMilestone={handleToggleMilestone}
                onReplaceRoadmap={handleReplaceRoadmap}
                onCycleSkillLevel={handleCycleSkillLevel}
                onOpenAgent={(prompt) => {
                  setAgentInitialPrompt(prompt);
                  setAgentOpen(true);
                }}
              />
            )}

            {activeTab === "opportunities" && (
              <BuildOpportunitiesView
                workspace={activeWorkspace}
                onCycleProjectStatus={handleCycleProjectStatus}
                onSaveProjectBlueprint={handleSaveProjectBlueprint}
                onAddProject={handleAddProject}
                onUpdateOpportunityStatus={handleUpdateOpportunityStatus}
                onAddTaskToWeeklyPlan={handleAddTaskToWeeklyPlan}
              />
            )}
          </WorkspaceErrorBoundary>
        </main>
      </div>

      <AgentCompanionDrawer
        isOpen={agentOpen}
        onClose={() => setAgentOpen(false)}
        workspace={activeWorkspace}
        initialPrompt={agentInitialPrompt}
        onAppendAgentMessages={handleAppendAgentMessages}
        onAddActionToWeeklyPlan={handleAddTaskToWeeklyPlan}
      />

      <OnboardingModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onCreateWorkspace={handleCreateCustomWorkspace}
      />
    </div>
  );
}
