import React, { useEffect, useRef, useState } from "react";
import { Loader2, X } from "lucide-react";
import type { StudentStage, StudentWorkspace } from "../types/career";
import {
  generateCareerRoadmap,
  generateWeeklyActionPlan,
  runCareerDiscovery,
} from "../services/careerApi";
import { PRESET_STUDENT_JOURNEYS } from "../data/studentJourneys";

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateWorkspace: (workspace: StudentWorkspace) => void;
}

const STAGES: StudentStage[] = [
  "Class 10 Graduate",
  "Intermediate / Class 11–12",
  "B.Tech / Undergraduate",
  "Final Year / Job Seeker",
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onCreateWorkspace,
}) => {
  const [name, setName] = useState("");
  const [stage, setStage] = useState<StudentStage>("Class 10 Graduate");
  const [location, setLocation] = useState("Hyderabad, Telangana");
  const [interestsText, setInterestsText] = useState(
    "Technology, solving math puzzles, visual design"
  );
  const [strengthsText, setStrengthsText] = useState("Logical thinking, curiosity");
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [question, setQuestion] = useState(
    "I don't know which stream, skills, or projects to start with."
  );
  const [isBuilding, setIsBuilding] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      nameInputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsBuilding(true);
    setErrorMsg(null);

    const interests = interestsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const strengths = strengthsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const discovery = await runCareerDiscovery({
        stage,
        interests,
        strengths,
        learningStyle: "Hands-on building and guided projects",
        goalUncertainty: question,
      });

      const primaryPath = discovery.pathways[0];
      const targetCareer = primaryPath?.title || "AI & Software Product Builder";

      const roadmapResp = await generateCareerRoadmap({
        studentName: name.trim(),
        stage,
        targetCareer,
        currentSkills: strengths,
        hoursPerWeek,
      });

      const normalizedStages = (roadmapResp.stages || []).map((st, sIdx) => ({
        ...st,
        id: st.id || `c-stage-${sIdx}`,
        milestones: (st.milestones || []).map((m, mIdx) => ({
          ...m,
          id: m.id || `c-ms-${sIdx}-${mIdx}`,
          type: (["learning", "project", "opportunity", "credential"].includes(m.type)
            ? m.type
            : "learning") as "learning" | "project" | "opportunity" | "credential",
          completed: false,
        })),
      }));

      const allMilestones = normalizedStages.flatMap((s) => s.milestones);
      const baseTemplate =
        stage === "Class 10 Graduate" || stage === "Intermediate / Class 11–12"
          ? PRESET_STUDENT_JOURNEYS[0]
          : PRESET_STUDENT_JOURNEYS[1];

      const weeklyPlan = await generateWeeklyActionPlan({
        profile: { name: name.trim(), stage, targetCareer, hoursPerWeek },
        pendingMilestones: allMilestones.slice(0, 5),
        trackedOpportunities: baseTemplate.opportunities,
        hoursPerWeek,
      });

      const newWorkspace: StudentWorkspace = {
        id: `custom-${Date.now()}`,
        name: name.trim(),
        stage,
        location: location.trim() || "India",
        avatarUrl: "",
        headline: `${stage} · Exploring ${targetCareer}`,
        targetCareer,
        recommendedStream: discovery.recommendedStream,
        hoursPerWeek,
        interests,
        strengths,
        currentSkills: strengths,
        discovery,
        roadmap: normalizedStages.length > 0 ? normalizedStages : baseTemplate.roadmap,
        skillGaps: (primaryPath?.coreSkills || ["Foundations", "Project Building"]).map(
          (skill, idx) => ({
            id: `csk-${idx}`,
            name: skill,
            category: "Core Skill",
            currentLevel: "Exploring",
            targetLevel: "Practical starter project ready",
            nextResource: primaryPath?.firstWeekAction || "Guided Starter Curriculum",
          })
        ),
        projects: [
          {
            id: `cproj-1`,
            title: primaryPath?.firstWeekAction || "First Starter Portfolio Project",
            summary: `Hands-on starter build tailored to your ${stage} stage and interest in ${interests[0] || "technology"}.`,
            stageFit: stage,
            skillsUsed: primaryPath?.coreSkills?.slice(0, 3) || strengths,
            estimatedHours: 8,
            status: "Idea",
          },
          ...baseTemplate.projects.slice(0, 1),
        ],
        opportunities: baseTemplate.opportunities,
        weeklyPlan: {
          weekFocusTitle: weeklyPlan.weekFocusTitle,
          agentRationale: weeklyPlan.agentRationale,
          totalHours: weeklyPlan.totalHours,
          tasks: (weeklyPlan.tasks || []).map((t, idx) => ({
            ...t,
            id: t.id || `cwt-${idx}`,
            completed: false,
          })),
        },
        agentHistory: [
          {
            id: `cmsg-1`,
            role: "assistant",
            text: `Welcome, ${name.trim()}. Based on your stage (${stage}) and interests, I built a personalized roadmap toward ${targetCareer} and balanced your first ${hoursPerWeek}-hour weekly plan. Ask me anytime if you want to explore an alternative track.`,
            timestamp: "Just now",
          },
        ],
      };

      onCreateWorkspace(newWorkspace);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not generate your custom journey."
      );
    } finally {
      setIsBuilding(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-modal-title"
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700">No Login Required</p>
            <h2 id="onboarding-modal-title" className="text-lg font-semibold text-slate-900">
              Start Your Own Student Journey
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="onboard-name" className="block text-xs font-medium text-slate-800 mb-1">
                Student Name
              </label>
              <input
                ref={nameInputRef}
                id="onboard-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Karthikeya"
                className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="onboard-location" className="block text-xs font-medium text-slate-800 mb-1">
                City / College
              </label>
              <input
                id="onboard-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="onboard-stage" className="block text-xs font-medium text-slate-800 mb-1">
              Current Stage
            </label>
            <select
              id="onboard-stage"
              value={stage}
              onChange={(e) => setStage(e.target.value as StudentStage)}
              className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 bg-white"
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="onboard-interests" className="block text-xs font-medium text-slate-800 mb-1">
              Interests (comma separated)
            </label>
            <input
              id="onboard-interests"
              type="text"
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="onboard-strengths" className="block text-xs font-medium text-slate-800 mb-1">
                Current Strengths
              </label>
              <input
                id="onboard-strengths"
                type="text"
                value={strengthsText}
                onChange={(e) => setStrengthsText(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="onboard-hours" className="block text-xs font-medium text-slate-800 mb-1">
                Hours Available / Week
              </label>
              <input
                id="onboard-hours"
                type="number"
                min={3}
                max={30}
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                className="w-full min-h-[40px] px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="onboard-question" className="block text-xs font-medium text-slate-800 mb-1">
              What are you most unsure about?
            </label>
            <textarea
              id="onboard-question"
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div aria-live="polite">
            {errorMsg && (
              <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                {errorMsg}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-slate-700 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBuilding}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors"
            >
              {isBuilding && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {isBuilding ? "Building Your CareerOS..." : "Generate My Journey"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
