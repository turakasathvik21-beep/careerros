import React, { useState } from "react";
import { Check, Loader2, RefreshCw } from "lucide-react";
import type { RoadmapStage, SkillGapItem, StudentWorkspace } from "../types/career";
import { generateCareerRoadmap } from "../services/careerApi";

interface RoadmapSkillsViewProps {
  workspace: StudentWorkspace;
  onToggleMilestone: (stageId: string, milestoneId: string) => void;
  onReplaceRoadmap: (stages: RoadmapStage[]) => void;
  onCycleSkillLevel: (skillId: string) => void;
  onOpenAgent: (prompt: string) => void;
}

export const RoadmapSkillsView: React.FC<RoadmapSkillsViewProps> = ({
  workspace,
  onToggleMilestone,
  onReplaceRoadmap,
  onCycleSkillLevel,
  onOpenAgent,
}) => {
  const [filterType, setFilterType] = useState<string>("all");
  const [isRebuilding, setIsRebuilding] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const allMilestones = workspace.roadmap.flatMap((s) => s.milestones);
  const completedCount = allMilestones.filter((m) => m.completed).length;

  const handleRebuildRoadmap = async () => {
    setIsRebuilding(true);
    setErrorMsg(null);
    try {
      const data = await generateCareerRoadmap({
        studentName: workspace.name,
        stage: workspace.stage,
        targetCareer: workspace.targetCareer,
        currentSkills: workspace.currentSkills,
        hoursPerWeek: workspace.hoursPerWeek,
      });

      const normalized: RoadmapStage[] = (data.stages || []).map((st, sIdx) => ({
        ...st,
        id: st.id || `stage-${Date.now()}-${sIdx}`,
        milestones: (st.milestones || []).map((m, mIdx) => ({
          ...m,
          id: m.id || `ms-${Date.now()}-${sIdx}-${mIdx}`,
          type: (["learning", "project", "opportunity", "credential"].includes(m.type)
            ? m.type
            : "learning") as "learning" | "project" | "opportunity" | "credential",
          completed: false,
        })),
      }));

      if (normalized.length > 0) {
        onReplaceRoadmap(normalized);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unable to regenerate roadmap right now.");
    } finally {
      setIsRebuilding(false);
    }
  };

  const levelStyles: Record<SkillGapItem["currentLevel"], string> = {
    Exploring: "text-amber-800 font-medium",
    Building: "text-blue-700 font-medium",
    "Job-Ready": "text-emerald-800 font-medium",
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-blue-700">
            Blocks 02 &amp; 03 · Career Roadmap &amp; Skill Gaps
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Step-by-Step Path to {workspace.targetCareer}
          </h1>
          <p className="mt-2 text-sm text-slate-700 leading-relaxed">
            Progress: <span className="font-mono tabular-nums font-semibold text-slate-900">{completedCount} of {allMilestones.length}</span> milestones complete. Check off steps as you grow or ask your AI Career Agent to adapt any phase.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div role="group" aria-label="Filter roadmap milestones" className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {[
              { id: "all", label: "All" },
              { id: "learning", label: "Learning" },
              { id: "project", label: "Projects" },
              { id: "opportunity", label: "Opportunities" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filterType === tab.id}
                onClick={() => setFilterType(tab.id)}
                className={`min-h-[34px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filterType === tab.id
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRebuildRoadmap}
            disabled={isRebuilding}
            className="min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isRebuilding ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {isRebuilding ? "Regenerating..." : "Rebuild Roadmap with AI"}
          </button>
        </div>
      </div>

      <div aria-live="polite">
        {errorMsg && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {errorMsg}
          </div>
        )}
      </div>

      <div className="space-y-5">
        {workspace.roadmap.map((stage) => {
          const visibleMilestones =
            filterType === "all"
              ? stage.milestones
              : stage.milestones.filter((m) => m.type === filterType);

          if (visibleMilestones.length === 0) return null;

          const stageDone = stage.milestones.filter((m) => m.completed).length;

          return (
            <section
              key={stage.id}
              aria-labelledby={`stage-heading-${stage.id}`}
              className="bg-white border border-slate-200 rounded-xl p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs font-medium text-slate-600">
                    {stage.phaseLabel} · {stage.timeframe}
                  </p>
                  <h2 id={`stage-heading-${stage.id}`} className="mt-1 text-lg font-semibold text-slate-900">
                    {stage.title}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                  {stageDone} / {stage.milestones.length} done
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                {stage.focusSummary}
              </p>

              <ul className="mt-4 divide-y divide-slate-200">
                {visibleMilestones.map((milestone) => (
                  <li
                    key={milestone.id}
                    className="py-3.5 first:pt-2 last:pb-0 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={milestone.completed}
                        onClick={() => onToggleMilestone(stage.id, milestone.id)}
                        aria-label={`Mark "${milestone.title}" as ${milestone.completed ? "incomplete" : "complete"}`}
                        className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          milestone.completed
                            ? "bg-blue-700 border-blue-700 text-white"
                            : "bg-white border-slate-400 hover:border-blue-600"
                        }`}
                      >
                        {milestone.completed && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      </button>

                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            milestone.completed
                              ? "line-through text-slate-500"
                              : "text-slate-900"
                          }`}
                        >
                          {milestone.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                          {milestone.type} · {milestone.resourceName}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0 pt-0.5">
                      {milestone.estimatedHours} hrs
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {/* Block 3: Skill Gap Matrix Table */}
      <section aria-labelledby="skill-gap-heading" className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 id="skill-gap-heading" className="text-lg font-semibold text-slate-900">
              Skill-Gap &amp; Learning Tracker
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Click any current status to update your readiness level as you learn.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onOpenAgent(
                `Look at my current skills (${workspace.currentSkills.join(", ")}) and my target career (${workspace.targetCareer}). Give me a 2-week plan to close my biggest skill gap.`
              )
            }
            className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
          >
            Ask Agent to Plan Next Skill
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <caption className="sr-only">Skill gaps and recommended learning resources</caption>
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th scope="col" className="py-2.5 pr-4">Skill Area</th>
                <th scope="col" className="py-2.5 px-4">Category</th>
                <th scope="col" className="py-2.5 px-4">Current Status</th>
                <th scope="col" className="py-2.5 px-4">Target Benchmark</th>
                <th scope="col" className="py-2.5 pl-4">Recommended Resource</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {workspace.skillGaps.map((skill) => (
                <tr key={skill.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 pr-4 font-medium text-slate-900">{skill.name}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{skill.category}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => onCycleSkillLevel(skill.id)}
                      aria-label={`Change readiness for ${skill.name} from ${skill.currentLevel}`}
                      className={`text-xs hover:underline ${levelStyles[skill.currentLevel]}`}
                    >
                      {skill.currentLevel}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700">{skill.targetLevel}</td>
                  <td className="py-3 pl-4 text-xs text-slate-700">{skill.nextResource}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
