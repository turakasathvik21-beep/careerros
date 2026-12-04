import React, { useState } from "react";
import {
  ArrowUpRight,
  CalendarPlus,
  Code2,
  Loader2,
  Plus,
  Search,
} from "lucide-react";
import type {
  OpportunityItem,
  ProjectBlueprint,
  ProjectIdea,
  StudentWorkspace,
  WeeklyTask,
} from "../types/career";
import { generateProjectBlueprint } from "../services/careerApi";

interface BuildOpportunitiesViewProps {
  workspace: StudentWorkspace;
  onCycleProjectStatus: (projectId: string) => void;
  onSaveProjectBlueprint: (projectId: string, blueprint: ProjectBlueprint) => void;
  onAddProject: (project: ProjectIdea) => void;
  onUpdateOpportunityStatus: (oppId: string, status: OpportunityItem["status"]) => void;
  onAddTaskToWeeklyPlan: (task: WeeklyTask) => void;
}

export const BuildOpportunitiesView: React.FC<BuildOpportunitiesViewProps> = ({
  workspace,
  onCycleProjectStatus,
  onSaveProjectBlueprint,
  onAddProject,
  onUpdateOpportunityStatus,
  onAddTaskToWeeklyPlan,
}) => {
  const [oppFilter, setOppFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [coachingId, setCoachingId] = useState<string | null>(null);
  const [blueprintError, setBlueprintError] = useState<string | null>(null);
  const [addedOppIds, setAddedOppIds] = useState<Record<string, boolean>>({});

  // Add project form state
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjTitle, setNewProjTitle] = useState("");
  const [newProjSummary, setNewProjSummary] = useState("");

  const handleGenerateBlueprint = async (project: ProjectIdea) => {
    setCoachingId(project.id);
    setBlueprintError(null);
    try {
      const blueprint = await generateProjectBlueprint({
        projectTitle: project.title,
        studentStage: workspace.stage,
        currentSkills: workspace.currentSkills,
        targetCareer: workspace.targetCareer,
      });
      onSaveProjectBlueprint(project.id, blueprint);
    } catch (err) {
      setBlueprintError(
        err instanceof Error ? err.message : "Could not generate project blueprint."
      );
    } finally {
      setCoachingId(null);
    }
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjTitle.trim()) return;
    const item: ProjectIdea = {
      id: `proj-${Date.now()}`,
      title: newProjTitle.trim(),
      summary:
        newProjSummary.trim() ||
        "Custom portfolio project aligned with your current career roadmap.",
      stageFit: workspace.stage,
      skillsUsed: workspace.currentSkills.slice(0, 3),
      estimatedHours: 10,
      status: "Idea",
    };
    onAddProject(item);
    setNewProjTitle("");
    setNewProjSummary("");
    setShowAddProject(false);
  };

  const handleAddOpportunityToPlan = (opp: OpportunityItem) => {
    onAddTaskToWeeklyPlan({
      id: `wt-opp-${opp.id}-${Date.now()}`,
      dayLabel: "This Week",
      title: `Prepare & submit entry for ${opp.title}`,
      category: "Opportunity",
      durationHours: 2,
      whyItMatters: `${opp.kind} deadline: ${opp.deadline}. ${opp.whyItFits}`,
      completed: false,
    });
    setAddedOppIds((prev) => ({ ...prev, [opp.id]: true }));
  };

  const filteredOpps = workspace.opportunities.filter((opp) => {
    const matchesKind = oppFilter === "All" || opp.kind === oppFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      opp.title.toLowerCase().includes(q) ||
      opp.organizer.toLowerCase().includes(q) ||
      opp.whyItFits.toLowerCase().includes(q);
    return matchesKind && matchesSearch;
  });

  const projectStatusStyle: Record<ProjectIdea["status"], string> = {
    Idea: "text-slate-600",
    "In Progress": "text-blue-700 font-medium",
    Shipped: "text-emerald-700 font-medium",
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-blue-700">
          Blocks 04 &amp; 05 · Build Portfolio &amp; Discover Opportunities
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          Projects &amp; Real-World Opportunities
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          Turn your skills into tangible GitHub projects, then apply them in hackathons,
          scholarships, and internships matched to your exact academic stage.
        </p>
      </div>

      {/* Block 4: Build & Showcase */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Portfolio Project Studio
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Request an AI step-by-step build blueprint for any project before writing code.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddProject((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Project Idea
          </button>
        </div>

        {showAddProject && (
          <form
            onSubmit={handleCreateProject}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={newProjTitle}
                onChange={(e) => setNewProjTitle(e.target.value)}
                placeholder="Project title (e.g., Campus Lost & Found Tracker)"
                className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
              <input
                type="text"
                value={newProjSummary}
                onChange={(e) => setNewProjSummary(e.target.value)}
                placeholder="1-line goal or problem it solves"
                className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddProject(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
              >
                Save Project
              </button>
            </div>
          </form>
        )}

        {blueprintError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {blueprintError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {workspace.projects.map((project) => {
            const isLoading = coachingId === project.id;
            return (
              <article
                key={project.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        {project.stageFit} ·{" "}
                        <span className="font-mono tabular-nums">{project.estimatedHours}h</span>
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-slate-900">
                        {project.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onCycleProjectStatus(project.id)}
                      className={`text-xs hover:underline shrink-0 ${projectStatusStyle[project.status]}`}
                    >
                      {project.status}
                    </button>
                  </div>

                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {project.summary}
                  </p>
                  <p className="mt-3 text-xs text-slate-500">
                    Stack: {project.skillsUsed.join(" · ")}
                  </p>

                  {project.blueprint && (
                    <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
                      <p className="text-xs font-semibold text-slate-900">
                        AI Build Blueprint
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {project.blueprint.problemStatement}
                      </p>
                      <ol className="space-y-2">
                        {project.blueprint.buildSteps.map((st) => (
                          <li key={st.stepNumber} className="text-xs text-slate-700">
                            <span className="font-semibold text-slate-900">
                              {st.stepNumber}. {st.title}
                            </span>{" "}
                            <span className="font-mono tabular-nums text-slate-500">
                              ({st.estimatedHours}h)
                            </span>{" "}
                            — {st.detail}
                          </li>
                        ))}
                      </ol>
                      <p className="text-xs text-slate-600 pt-1">
                        <span className="font-semibold text-slate-800">GitHub Pitch:</span>{" "}
                        {project.blueprint.portfolioPitch}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleGenerateBlueprint(project)}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Code2 className="w-3.5 h-3.5" />
                    )}
                    {project.blueprint ? "Refresh Build Plan" : "Generate AI Build Plan"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onAddTaskToWeeklyPlan({
                        id: `wt-proj-${project.id}-${Date.now()}`,
                        dayLabel: "This Week",
                        title: `Build milestone: ${project.title}`,
                        category: "Build",
                        durationHours: 2,
                        whyItMatters: "Moves your portfolio project from plan to working GitHub demo.",
                        completed: false,
                      })
                    }
                    className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
                  >
                    + Schedule 2h This Week
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Block 5: Discover Opportunities */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Opportunity &amp; Deadline Radar
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hackathons, scholarships, competitions, and internships filtered for {workspace.stage}.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search opportunities..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 w-full sm:w-52"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
              {["All", "Hackathon", "Competition", "Scholarship", "Internship"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setOppFilter(tab)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    oppFilter === tab
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {filteredOpps.map((opp) => (
            <div
              key={opp.id}
              className="py-4 first:pt-2 last:pb-0 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-1 max-w-2xl">
                <p className="text-xs text-slate-500">
                  {opp.kind} · {opp.organizer} · Eligibility: {opp.eligibility}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-sm font-semibold text-slate-900">{opp.title}</h3>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      opp.status === "Closing Soon"
                        ? "text-amber-700 font-medium"
                        : opp.status === "Applied"
                        ? "text-emerald-700 font-medium"
                        : "text-slate-500"
                    }`}
                  >
                    {opp.deadline} ({opp.status})
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{opp.whyItFits}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleAddOpportunityToPlan(opp)}
                  disabled={addedOppIds[opp.id]}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:text-emerald-700 transition-colors whitespace-nowrap"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  {addedOppIds[opp.id] ? "Added to Plan" : "Add to Weekly Plan"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateOpportunityStatus(
                      opp.id,
                      opp.status === "Applied" ? "Saved" : "Applied"
                    )
                  }
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    opp.status === "Applied"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {opp.status === "Applied" ? "Applied" : "Mark Applied"}
                </button>

                <a
                  href={opp.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
                >
                  Visit
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}

          {filteredOpps.length === 0 && (
            <p className="py-6 text-sm text-slate-500 text-center">
              No opportunities match this filter. Try switching back to All or clearing search.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
