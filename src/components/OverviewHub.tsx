import React, { useState } from "react";
import {
  ArrowRight,
  Calendar,
  Check,
  Compass,
  FolderGit2,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import type { StudentWorkspace, WeeklyTask } from "../types/career";
import { generateWeeklyActionPlan } from "../services/careerApi";

interface OverviewHubProps {
  workspace: StudentWorkspace;
  onToggleWeeklyTask: (taskId: string) => void;
  onUpdateWeeklyPlan: (plan: StudentWorkspace["weeklyPlan"]) => void;
  onUpdateHoursPerWeek: (hours: number) => void;
  onNavigate: (tab: "discover" | "roadmap" | "opportunities") => void;
  onOpenAgent: (initialPrompt?: string) => void;
}

export const OverviewHub: React.FC<OverviewHubProps> = ({
  workspace,
  onToggleWeeklyTask,
  onUpdateWeeklyPlan,
  onUpdateHoursPerWeek,
  onNavigate,
  onOpenAgent,
}) => {
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [editingHours, setEditingHours] = useState(false);

  const allMilestones = workspace.roadmap.flatMap((stage) => stage.milestones);
  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const pendingMilestones = allMilestones.filter((m) => !m.completed);

  const completedTasks = workspace.weeklyPlan.tasks.filter((t) => t.completed).length;
  const totalTasks = workspace.weeklyPlan.tasks.length;
  const activeOpportunities = workspace.opportunities.filter(
    (o) => o.status === "Open" || o.status === "Closing Soon" || o.status === "Saved"
  );
  const activeProject =
    workspace.projects.find((p) => p.status === "In Progress") || workspace.projects[0];

  const handleRegeneratePlan = async () => {
    setIsGeneratingPlan(true);
    setPlanError(null);
    try {
      const nextPlan = await generateWeeklyActionPlan({
        profile: {
          name: workspace.name,
          stage: workspace.stage,
          targetCareer: workspace.targetCareer,
          hoursPerWeek: workspace.hoursPerWeek,
        },
        pendingMilestones,
        trackedOpportunities: activeOpportunities,
        hoursPerWeek: workspace.hoursPerWeek,
      });

      onUpdateWeeklyPlan({
        weekFocusTitle: nextPlan.weekFocusTitle,
        agentRationale: nextPlan.agentRationale,
        totalHours: nextPlan.totalHours,
        tasks: (nextPlan.tasks || []).map((t: WeeklyTask, idx: number) => ({
          ...t,
          id: t.id || `wt-${Date.now()}-${idx}`,
          completed: false,
        })),
      });
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : "Could not refresh weekly plan.");
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Student Journey Context Strip */}
      <section aria-labelledby="overview-heading" className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-slate-600">
              {workspace.stage} · {workspace.location}
            </p>
            <h1 id="overview-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              {workspace.name}&rsquo;s Career Companion
            </h1>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Target path: <span className="font-semibold text-slate-900">{workspace.targetCareer}</span>
              {" · "}Recommended track: {workspace.recommendedStream}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("discover")}
              className="min-h-[40px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Recalibrate Interests
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenAgent(
                  `I'm at ${workspace.stage} aiming for ${workspace.targetCareer}. What should I prioritize this week?`
                )
              }
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Ask Career Agent
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 4-Column Metric Strip */}
        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-slate-600">Roadmap Milestones</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
              {completedMilestones} / {allMilestones.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">completed across {workspace.roadmap.length} phases</p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600">Weekly Action Plan</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
              {completedTasks} / {totalTasks}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">tasks done this week</p>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="weekly-hours-slider" className="text-xs font-medium text-slate-600">
                Study Budget
              </label>
              <button
                type="button"
                aria-expanded={editingHours}
                onClick={() => setEditingHours((prev) => !prev)}
                className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1"
              >
                <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
                {editingHours ? "Done" : "Adjust"}
              </button>
            </div>
            {editingHours ? (
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="weekly-hours-slider"
                  type="range"
                  min={4}
                  max={25}
                  value={workspace.hoursPerWeek}
                  aria-valuetext={`${workspace.hoursPerWeek} hours per week`}
                  onChange={(e) => onUpdateHoursPerWeek(Number(e.target.value))}
                  className="w-24 accent-blue-700"
                />
                <span className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                  {workspace.hoursPerWeek}h/wk
                </span>
              </div>
            ) : (
              <>
                <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
                  {workspace.hoursPerWeek} hrs/wk
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {workspace.weeklyPlan.totalHours} hrs scheduled now
                </p>
              </>
            )}
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600">Tracked Opportunities</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums font-mono">
              {activeOpportunities.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {activeOpportunities[0]?.deadline || "No urgent deadlines"}
            </p>
          </div>
        </div>
      </section>

      {/* Main Split: Block 8 Weekly Action Plan (Left) + Connected Next Moves (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section aria-labelledby="weekly-plan-heading" className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-slate-200">
            <div className="space-y-1">
              <p className="text-xs font-medium text-blue-700">
                Personal AI Career Agent · Weekly Plan
              </p>
              <h2 id="weekly-plan-heading" className="text-lg font-semibold text-slate-900">
                {workspace.weeklyPlan.weekFocusTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleRegeneratePlan}
              disabled={isGeneratingPlan}
              className="min-h-[36px] inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {isGeneratingPlan ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {isGeneratingPlan ? "Updating Plan..." : "Adapt Plan with AI"}
            </button>
          </div>

          <p className="mt-4 text-sm text-slate-700 leading-relaxed">
            {workspace.weeklyPlan.agentRationale}
          </p>

          <div aria-live="polite">
            {planError && (
              <div role="alert" className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                {planError}
              </div>
            )}
          </div>

          <ul className="mt-5 divide-y divide-slate-200">
            {workspace.weeklyPlan.tasks.map((task) => (
              <li
                key={task.id}
                className="py-4 first:pt-2 last:pb-0 flex items-start gap-3.5"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={task.completed}
                  onClick={() => onToggleWeeklyTask(task.id)}
                  aria-label={`Mark "${task.title}" as ${task.completed ? "incomplete" : "complete"}`}
                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                    task.completed
                      ? "bg-blue-700 border-blue-700 text-white"
                      : "bg-white border-slate-400 hover:border-blue-600"
                  }`}
                >
                  {task.completed && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p
                      className={`text-sm font-medium ${
                        task.completed ? "line-through text-slate-500" : "text-slate-900"
                      }`}
                    >
                      {task.title}
                    </p>
                    <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                      {task.dayLabel} · {task.durationHours}h · {task.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {task.whyItMatters}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Right 5 cols: Connected Building Blocks Summary */}
        <div className="lg:col-span-5 space-y-6">
          <section aria-labelledby="next-milestones-heading" className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-900">
                <Compass className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <h2 id="next-milestones-heading" className="text-base font-semibold">Next Roadmap Milestones</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("roadmap")}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                Full Roadmap
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-200">
              {pendingMilestones.slice(0, 3).map((m) => (
                <div key={m.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium text-slate-900">{m.title}</p>
                  <p className="mt-1 text-xs text-slate-600">
                    {m.resourceName} · <span className="font-mono tabular-nums">{m.estimatedHours}h</span>
                  </p>
                </div>
              ))}
              {pendingMilestones.length === 0 && (
                <p className="text-sm text-emerald-800 font-medium">
                  All current milestones completed. Generate next phase in Roadmap.
                </p>
              )}
            </div>
          </section>

          {activeProject && (
            <section aria-labelledby="active-project-heading" className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900">
                  <FolderGit2 className="w-4 h-4 text-blue-700" aria-hidden="true" />
                  <h2 id="active-project-heading" className="text-base font-semibold">Active Portfolio Build</h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("opportunities")}
                  className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
                >
                  Open Studio
                </button>
              </div>

              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                {activeProject.title}
              </h3>
              <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                {activeProject.summary}
              </p>
              <p className="mt-3 text-xs text-slate-600">
                {activeProject.status} · {activeProject.skillsUsed.join(" · ")} ·{" "}
                <span className="font-mono tabular-nums">{activeProject.estimatedHours}h</span>
              </p>
            </section>
          )}

          <section aria-labelledby="upcoming-opps-heading" className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-900">
                <Calendar className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <h2 id="upcoming-opps-heading" className="text-base font-semibold">Upcoming Opportunities</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("opportunities")}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                Explore All
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-200">
              {activeOpportunities.slice(0, 3).map((opp) => (
                <div key={opp.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-slate-900">{opp.title}</p>
                    <span
                      className={`text-xs font-mono tabular-nums shrink-0 ${
                        opp.status === "Closing Soon"
                          ? "text-amber-800 font-medium"
                          : "text-slate-600"
                      }`}
                    >
                      {opp.deadline}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {opp.kind} · {opp.organizer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
