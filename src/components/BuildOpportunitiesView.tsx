import React, { useState } from "react";
import {
  ArrowUpRight,
  CalendarPlus,
  Check,
  Code2,
  Copy,
  FileText,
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
import {
  generateProjectBlueprint,
  generateResumeIdentity,
} from "../services/careerApi";

interface BuildOpportunitiesViewProps {
  workspace: StudentWorkspace;
  onCycleProjectStatus: (projectId: string) => void;
  onSaveProjectBlueprint: (projectId: string, blueprint: ProjectBlueprint) => void;
  onAddProject: (project: ProjectIdea) => void;
  onUpdateOpportunityStatus: (oppId: string, status: OpportunityItem["status"]) => void;
  onAddTaskToWeeklyPlan: (task: WeeklyTask) => void;
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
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
  const [scheduledProjIds, setScheduledProjIds] = useState<Record<string, boolean>>({});

  // Add project form state
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjTitle, setNewProjTitle] = useState("");
  const [newProjSummary, setNewProjSummary] = useState("");

  // Block 6: Professional Identity & Resume Pitch state
  const [identityPitch, setIdentityPitch] = useState<{
    linkedinHeadline: string;
    aboutSummary: string;
    resumeBullets: string[];
  } | null>(null);
  const [isGeneratingIdentity, setIsGeneratingIdentity] = useState(false);
  const [identityError, setIdentityError] = useState<string | null>(null);
  const [copiedPitch, setCopiedPitch] = useState(false);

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

  const handleGenerateIdentity = async () => {
    setIsGeneratingIdentity(true);
    setIdentityError(null);
    try {
      const completedMilestones = workspace.roadmap
        .flatMap((s) => s.milestones)
        .filter((m) => m.completed)
        .map((m) => m.title);

      const result = await generateResumeIdentity({
        studentName: workspace.name,
        stage: workspace.stage,
        targetCareer: workspace.targetCareer,
        projects: workspace.projects.map((p) => `${p.title} (${p.status})`),
        completedMilestones,
      });
      setIdentityPitch(result);
    } catch (err) {
      setIdentityError(
        err instanceof Error ? err.message : "Could not generate resume pitch."
      );
    } finally {
      setIsGeneratingIdentity(false);
    }
  };

  const handleCopyIdentity = async () => {
    if (!identityPitch) return;
    const text = `${identityPitch.linkedinHeadline}\n\n${identityPitch.aboutSummary}\n\n${identityPitch.resumeBullets.map((b) => `- ${b}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    } catch {
      // Clipboard fallback omitted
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
    Idea: "text-slate-700",
    "In Progress": "text-blue-700 font-medium",
    Shipped: "text-emerald-800 font-medium",
  };

  return (
    <div className="space-y-10">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-blue-700">
          Blocks 04, 05 &amp; 06 · Build Portfolio, Opportunities &amp; Pitch
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          Projects, Opportunities &amp; Career Identity
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
          Turn your skills into tangible GitHub projects, apply them in hackathons and
          internships, and translate your work into crisp resume and LinkedIn bullets.
        </p>
      </div>

      {/* Block 4: Build & Showcase */}
      <section aria-labelledby="projects-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 id="projects-heading" className="text-lg font-semibold text-slate-900">
              Portfolio Project Studio
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Request an AI step-by-step build blueprint for any project before writing code.
            </p>
          </div>
          <button
            type="button"
            aria-expanded={showAddProject}
            onClick={() => setShowAddProject((prev) => !prev)}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Project Idea
          </button>
        </div>

        {showAddProject && (
          <form
            onSubmit={handleCreateProject}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-project-title" className="block text-xs font-medium text-slate-700 mb-1">
                  Project Title
                </label>
                <input
                  id="new-project-title"
                  type="text"
                  required
                  value={newProjTitle}
                  onChange={(e) => setNewProjTitle(e.target.value)}
                  placeholder="e.g., Campus Lost & Found Tracker"
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label htmlFor="new-project-summary" className="block text-xs font-medium text-slate-700 mb-1">
                  Goal or Problem Solved
                </label>
                <input
                  id="new-project-summary"
                  type="text"
                  value={newProjSummary}
                  onChange={(e) => setNewProjSummary(e.target.value)}
                  placeholder="1-line description"
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddProject(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900"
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

        <div aria-live="polite">
          {blueprintError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {blueprintError}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {workspace.projects.map((project) => {
            const isLoading = coachingId === project.id;
            const isScheduled = scheduledProjIds[project.id];
            return (
              <article
                key={project.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-600">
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
                      aria-label={`Change status for ${project.title} from ${project.status}`}
                      className={`text-xs hover:underline shrink-0 ${projectStatusStyle[project.status]}`}
                    >
                      {project.status}
                    </button>
                  </div>

                  <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">
                    {project.summary}
                  </p>
                  <p className="mt-3 text-xs text-slate-600">
                    Stack: {project.skillsUsed.join(" · ")}
                  </p>

                  {project.blueprint && (
                    <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
                      <p className="text-xs font-semibold text-slate-900">
                        AI Build Blueprint
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {project.blueprint.problemStatement}
                      </p>
                      <ol className="space-y-2">
                        {project.blueprint.buildSteps.map((st) => (
                          <li key={st.stepNumber} className="text-xs text-slate-700">
                            <span className="font-semibold text-slate-900">
                              {st.stepNumber}. {st.title}
                            </span>{" "}
                            <span className="font-mono tabular-nums text-slate-600">
                              ({st.estimatedHours}h)
                            </span>{" "}
                            — {st.detail}
                          </li>
                        ))}
                      </ol>
                      <p className="text-xs text-slate-700 pt-1">
                        <span className="font-semibold text-slate-900">GitHub Pitch:</span>{" "}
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
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {project.blueprint ? "Refresh Build Plan" : "Generate AI Build Plan"}
                  </button>

                  <button
                    type="button"
                    disabled={isScheduled}
                    onClick={() => {
                      onAddTaskToWeeklyPlan({
                        id: `wt-proj-${project.id}-${Date.now()}`,
                        dayLabel: "This Week",
                        title: `Build milestone: ${project.title}`,
                        category: "Build",
                        durationHours: 2,
                        whyItMatters: "Moves your portfolio project from plan to working GitHub demo.",
                        completed: false,
                      });
                      setScheduledProjIds((prev) => ({ ...prev, [project.id]: true }));
                    }}
                    className="text-xs font-medium text-blue-700 hover:underline disabled:text-emerald-800 whitespace-nowrap"
                  >
                    {isScheduled ? "Scheduled This Week" : "+ Schedule 2h This Week"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Block 6: Professional Identity & Resume Pitch */}
      <section aria-labelledby="identity-heading" className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 id="identity-heading" className="text-lg font-semibold text-slate-900">
              Resume &amp; LinkedIn Pitch Builder
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Synthesizes your real completed milestones and projects into internship-ready bullets.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateIdentity}
            disabled={isGeneratingIdentity}
            className="min-h-[38px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isGeneratingIdentity ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {isGeneratingIdentity ? "Drafting Identity..." : "Generate Resume & LinkedIn Pitch"}
          </button>
        </div>

        <div aria-live="polite">
          {identityError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {identityError}
            </div>
          )}

          {identityPitch && (
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-600">LinkedIn Headline</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {identityPitch.linkedinHeadline}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyIdentity}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 shrink-0"
                >
                  {copiedPitch ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy All
                    </>
                  )}
                </button>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-600">About Summary</p>
                <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                  {identityPitch.aboutSummary}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-600">Resume Impact Bullets</p>
                <ul className="mt-1.5 space-y-1.5 list-disc pl-5 text-sm text-slate-700">
                  {identityPitch.resumeBullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Block 5: Discover Opportunities */}
      <section aria-labelledby="opportunities-heading" className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 id="opportunities-heading" className="text-lg font-semibold text-slate-900">
              Opportunity &amp; Deadline Radar
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Hackathons, scholarships, competitions, and internships filtered for {workspace.stage}.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <label htmlFor="opportunity-search" className="sr-only">
                Search opportunities
              </label>
              <input
                id="opportunity-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search opportunities..."
                className="min-h-[36px] pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 w-full sm:w-52"
              />
            </div>

            <div role="group" aria-label="Filter opportunities by category" className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
              {["All", "Hackathon", "Competition", "Scholarship", "Internship"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={oppFilter === tab}
                  onClick={() => setOppFilter(tab)}
                  className={`min-h-[32px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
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
          {filteredOpps.map((opp) => {
            const safeUrl = isSafeHttpUrl(opp.url);
            return (
              <div
                key={opp.id}
                className="py-4 first:pt-2 last:pb-0 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <p className="text-xs text-slate-600">
                    {opp.kind} · {opp.organizer} · Eligibility: {opp.eligibility}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-sm font-semibold text-slate-900">{opp.title}</h3>
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        opp.status === "Closing Soon"
                          ? "text-amber-800 font-medium"
                          : opp.status === "Applied"
                          ? "text-emerald-800 font-medium"
                          : "text-slate-600"
                      }`}
                    >
                      {opp.deadline} ({opp.status})
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{opp.whyItFits}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAddOpportunityToPlan(opp)}
                    disabled={addedOppIds[opp.id]}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 disabled:text-emerald-800 transition-colors whitespace-nowrap"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    {addedOppIds[opp.id] ? "Added to Plan" : "Add to Weekly Plan"}
                  </button>

                  <button
                    type="button"
                    aria-pressed={opp.status === "Applied"}
                    onClick={() =>
                      onUpdateOpportunityStatus(
                        opp.id,
                        opp.status === "Applied" ? "Saved" : "Applied"
                      )
                    }
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      opp.status === "Applied"
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {opp.status === "Applied" ? "Applied" : "Mark Applied"}
                  </button>

                  {safeUrl && (
                    <a
                      href={opp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
                    >
                      Visit
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}

          {filteredOpps.length === 0 && (
            <p className="py-6 text-sm text-slate-600 text-center">
              No opportunities match this filter. Try switching back to All or clearing search.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
