import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Compass, Loader2 } from "lucide-react";
import type { CareerPathway, DiscoveryResult, StudentStage, StudentWorkspace } from "../types/career";
import { generateCareerRoadmap, runCareerDiscovery } from "../services/careerApi";

interface DiscoverViewProps {
  workspace: StudentWorkspace;
  onApplyDiscovery: (
    discovery: DiscoveryResult,
    meta: { stage: StudentStage; interests: string[]; strengths: string[] }
  ) => void;
  onAdoptPathway: (pathway: CareerPathway, generatedStages?: StudentWorkspace["roadmap"]) => void;
}

const STAGE_OPTIONS: StudentStage[] = [
  "Class 10 Graduate",
  "Intermediate / Class 11–12",
  "B.Tech / Undergraduate",
  "Final Year / Job Seeker",
];

const INTEREST_PRESETS = [
  "How mobile apps work",
  "Building LLM & AI tools",
  "Solving math & logic puzzles",
  "Sketching UI layouts & design",
  "Robotics & electronics",
  "Economics, finance & startups",
  "Biology, health & biotech",
  "Writing & explaining ideas",
];

const STRENGTH_PRESETS = [
  "Mathematics",
  "Logical reasoning",
  "Visual thinking",
  "React & TypeScript",
  "Fast prototyping",
  "Public speaking",
  "Curiosity & self-learning",
  "Writing & research",
];

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  workspace,
  onApplyDiscovery,
  onAdoptPathway,
}) => {
  const [stage, setStage] = useState<StudentStage>(workspace.stage);
  const [interests, setInterests] = useState<string[]>(workspace.interests);
  const [customInterest, setCustomInterest] = useState("");
  const [strengths, setStrengths] = useState<string[]>(workspace.strengths);
  const [learningStyle, setLearningStyle] = useState("Hands-on projects and visual guides");
  const [goalUncertainty, setGoalUncertainty] = useState(
    stage === "Class 10 Graduate"
      ? "Which Class 11 stream and future degree should I choose without closing good options?"
      : "Which specific career track, skills, and portfolio projects fit me best right now?"
  );

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [adoptingId, setAdoptingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    if (list.includes(item)) {
      if (list.length > 1) setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleAddCustomInterest = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInterest.trim();
    if (trimmed && !interests.includes(trimmed)) {
      setInterests([...interests, trimmed]);
      setCustomInterest("");
    }
  };

  const handleRunDiscovery = async () => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const result = await runCareerDiscovery({
        stage,
        interests,
        strengths,
        learningStyle,
        goalUncertainty,
      });
      onApplyDiscovery(result, { stage, interests, strengths });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to analyze career pathways.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAdopt = async (pathway: CareerPathway) => {
    setAdoptingId(pathway.id);
    setErrorMsg(null);
    try {
      const roadmapData = await generateCareerRoadmap({
        studentName: workspace.name,
        stage,
        targetCareer: pathway.title,
        currentSkills: workspace.currentSkills,
        hoursPerWeek: workspace.hoursPerWeek,
      });
      const stagesWithCompletion = (roadmapData.stages || []).map((st, sIdx) => ({
        ...st,
        id: st.id || `stage-${Date.now()}-${sIdx}`,
        milestones: (st.milestones || []).map((m, mIdx) => ({
          ...m,
          id: m.id || `m-${Date.now()}-${sIdx}-${mIdx}`,
          type: (["learning", "project", "opportunity", "credential"].includes(m.type)
            ? m.type
            : "learning") as "learning" | "project" | "opportunity" | "credential",
          completed: false,
        })),
      }));
      onAdoptPathway(pathway, stagesWithCompletion);
    } catch (err) {
      onAdoptPathway(pathway);
      setErrorMsg(
        err instanceof Error ? err.message : "Switched pathway, but roadmap refresh had an issue."
      );
    } finally {
      setAdoptingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-blue-700">Block 01 · Discover Your Career</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          Stream &amp; Career Discovery Compass
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
          Answer what genuinely sparks your curiosity. CareerOS analyzes your stage, strengths, and
          questions to map clear streams, degrees, and emerging roles—without locking you in blindly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 5 cols: Calibration Form */}
        <section aria-labelledby="discover-form-heading" className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <h2 id="discover-form-heading" className="sr-only">Career Discovery Assessment</h2>

          <fieldset>
            <legend className="block text-xs font-semibold text-slate-800 mb-2">
              Current Academic Stage
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {STAGE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={stage === opt}
                  onClick={() => setStage(opt)}
                  className={`min-h-[40px] px-3 py-2 text-left text-xs font-medium rounded-lg border transition-colors ${
                    stage === opt
                      ? "bg-blue-50 border-blue-700 text-blue-900"
                      : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="block text-xs font-semibold text-slate-800 mb-2">
              What sparks your curiosity?
            </legend>
            <div className="flex flex-wrap gap-2">
              {Array.from(new Set([...INTEREST_PRESETS, ...interests])).map((item) => {
                const selected = interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleItem(interests, setInterests, item)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      selected
                        ? "bg-slate-900 border-slate-900 text-white"
                        : "bg-white border-slate-300 text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <form onSubmit={handleAddCustomInterest} className="mt-3 flex gap-2">
              <label htmlFor="discover-custom-interest" className="sr-only">
                Add custom interest
              </label>
              <input
                id="discover-custom-interest"
                type="text"
                value={customInterest}
                onChange={(e) => setCustomInterest(e.target.value)}
                placeholder="Add another interest (e.g., Space tech, UI animation)"
                className="flex-1 min-h-[40px] px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
              <button
                type="submit"
                className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
              >
                Add
              </button>
            </form>
          </fieldset>

          <fieldset>
            <legend className="block text-xs font-semibold text-slate-800 mb-2">
              Natural Strengths
            </legend>
            <div className="flex flex-wrap gap-2">
              {Array.from(new Set([...STRENGTH_PRESETS, ...strengths])).map((item) => {
                const selected = strengths.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleItem(strengths, setStrengths, item)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      selected
                        ? "bg-blue-700 border-blue-700 text-white"
                        : "bg-white border-slate-300 text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="discover-learning-style" className="block text-xs font-semibold text-slate-800 mb-2">
              Preferred Way of Learning
            </label>
            <select
              id="discover-learning-style"
              value={learningStyle}
              onChange={(e) => setLearningStyle(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            >
              <option value="Hands-on projects and visual guides">
                Hands-on projects and visual guides
              </option>
              <option value="Structured courses, math theory, and problem sets">
                Structured courses, math theory, and problem sets
              </option>
              <option value="Team hackathons and peer collaboration">
                Team hackathons and peer collaboration
              </option>
              <option value="Short daily experiments and real-world case studies">
                Short daily experiments and real-world case studies
              </option>
            </select>
          </div>

          <div>
            <label htmlFor="discover-question" className="block text-xs font-semibold text-slate-800 mb-2">
              Your Biggest Question Right Now
            </label>
            <textarea
              id="discover-question"
              rows={2}
              value={goalUncertainty}
              onChange={(e) => setGoalUncertainty(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div aria-live="polite">
            {errorMsg && (
              <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                {errorMsg}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleRunDiscovery}
            disabled={isAnalyzing}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Analyzing Streams &amp; Pathways...
              </>
            ) : (
              <>
                <Compass className="w-4 h-4" aria-hidden="true" />
                Discover Personalized Pathways
              </>
            )}
          </button>
        </section>

        {/* Right 7 cols: Recommended Stream & Career Pathways */}
        <div className="lg:col-span-7 space-y-6">
          <section aria-labelledby="recommended-stream-heading" className="bg-white border border-slate-200 rounded-xl p-6">
            <p className="text-xs font-medium text-slate-600">Recommended Academic Focus</p>
            <h2 id="recommended-stream-heading" className="mt-1 text-lg font-semibold text-slate-900">
              {workspace.discovery.recommendedStream}
            </h2>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              {workspace.discovery.summary}
            </p>
          </section>

          <div className="space-y-4">
            {workspace.discovery.pathways.map((pathway, idx) => {
              const isActive = workspace.targetCareer === pathway.title;
              const isAdopting = adoptingId === pathway.id;
              return (
                <article
                  key={pathway.id || idx}
                  className={`bg-white border rounded-xl p-6 transition-colors ${
                    isActive ? "border-blue-700" : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-slate-600">
                        0{idx + 1}. {pathway.category}
                        {isActive ? " · Active Career Goal" : ""}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-slate-900">
                        {pathway.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdopt(pathway)}
                      disabled={isAdopting}
                      className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-slate-900 text-white hover:bg-slate-800"
                      }`}
                    >
                      {isAdopting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          Building Roadmap...
                        </>
                      ) : isActive ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Active Track
                        </>
                      ) : (
                        <>
                          Select &amp; Build Roadmap
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>

                  <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                    {pathway.fitReason}
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">Stream / Degree Route</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">
                        {pathway.recommendedStreamOrDegree}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">Alternative Pathway</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">
                        {pathway.alternativeTrack}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">Day in the Life</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">{pathway.dayInLife}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">First Week Starter Step</p>
                      <p className="mt-1 text-slate-700 leading-relaxed">
                        {pathway.firstWeekAction}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-xs text-slate-600">
                    Core skills: {pathway.coreSkills.join(" · ")}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
