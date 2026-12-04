import React, { useEffect, useRef, useState } from "react";
import { Loader2, Plus, Send, X } from "lucide-react";
import type { AgentMessage, StudentWorkspace, WeeklyTask } from "../types/career";
import { buildAgentContext, sendAgentMessage } from "../services/careerApi";

interface AgentCompanionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  workspace: StudentWorkspace;
  initialPrompt?: string;
  onAppendAgentMessages: (messages: AgentMessage[]) => void;
  onAddActionToWeeklyPlan: (task: WeeklyTask) => void;
}

export const AgentCompanionDrawer: React.FC<AgentCompanionDrawerProps> = ({
  isOpen,
  onClose,
  workspace,
  initialPrompt,
  onAppendAgentMessages,
  onAddActionToWeeklyPlan,
}) => {
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedSuggestions, setAddedSuggestions] = useState<Record<string, boolean>>({});
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialPrompt && isOpen) {
      setInput(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [workspace.agentHistory.length, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickPrompts =
    workspace.stage === "Class 10 Graduate"
      ? [
          "Should I pick MPC or BiPC if I like coding and design?",
          "What first project can I build with only basic Python?",
          "How do I balance Class 11 exams with hackathons?",
        ]
      : [
          "Which project will help me get a summer internship fastest?",
          "How should I split 12 hrs/week between DSA and building?",
          "Review my upcoming deadlines and pick my top focus.",
        ];

  const handleSend = async (textOverride?: string) => {
    const promptText = (textOverride ?? input).trim();
    if (!promptText || isSending) return;

    const userMsg: AgentMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: promptText,
      timestamp: "Just now",
    };

    onAppendAgentMessages([userMsg]);
    if (!textOverride) setInput("");
    setIsSending(true);
    setErrorMsg(null);

    try {
      const response = await sendAgentMessage({
        message: promptText,
        history: [...workspace.agentHistory, userMsg],
        studentContext: buildAgentContext(workspace),
      });

      const assistantMsg: AgentMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: response.reply,
        timestamp: "Just now",
        suggestedActions: response.suggestedActions,
      };
      onAppendAgentMessages([assistantMsg]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not reach Career Agent.");
    } finally {
      setIsSending(false);
    }
  };

  const handleAddSuggestion = (
    key: string,
    action: { title: string; category: "Learn" | "Build" | "Opportunity"; durationHours: number }
  ) => {
    onAddActionToWeeklyPlan({
      id: `wt-ai-${Date.now()}`,
      dayLabel: "This Week",
      title: action.title,
      category: action.category,
      durationHours: action.durationHours || 1,
      whyItMatters: "Suggested by your Personal AI Career Agent based on your active goals.",
      completed: false,
    });
    setAddedSuggestions((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="agent-drawer-title"
        className="w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col shadow-xl"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">Block 08 · Connected Companion</p>
            <h2 id="agent-drawer-title" className="text-base font-semibold text-slate-900">
              Career Agent for {workspace.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Career Agent"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 text-xs text-slate-700">
          Knows: {workspace.stage} · {workspace.targetCareer} ·{" "}
          <span className="font-mono tabular-nums">{workspace.hoursPerWeek}h/wk</span>
        </div>

        <div
          aria-live="polite"
          aria-label="Conversation history"
          className="flex-1 overflow-y-auto px-5 py-4 space-y-4"
        >
          {workspace.agentHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-blue-700 text-white"
                    : "bg-slate-100 text-slate-900"
                }`}
              >
                {msg.text}
              </div>

              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="mt-2 w-full max-w-[90%] space-y-1.5">
                  <p className="text-xs font-medium text-slate-600">
                    Optional actions you can add to your weekly plan:
                  </p>
                  {msg.suggestedActions.map((act, idx) => {
                    const key = `${msg.id}-${idx}`;
                    const isAdded = addedSuggestions[key];
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-800 truncate">
                            {act.title}
                          </p>
                          <p className="text-xs text-slate-600 font-mono tabular-nums">
                            {act.category} · {act.durationHours}h
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddSuggestion(key, act)}
                          disabled={isAdded}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded border border-blue-200 disabled:text-emerald-800 disabled:border-emerald-200 shrink-0"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                          {isAdded ? "Added" : "Add"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {isSending && (
            <div className="flex items-center gap-2 text-xs text-slate-600 py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-700" aria-hidden="true" />
              Thinking through your roadmap and deadlines...
            </div>
          )}

          {errorMsg && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        <div className="px-5 py-2.5 border-t border-slate-200 flex flex-wrap gap-1.5 bg-slate-50">
          {quickPrompts.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => handleSend(qp)}
              disabled={isSending}
              className="px-2.5 py-1 text-xs text-slate-700 bg-white border border-slate-300 rounded-md hover:border-blue-600 transition-colors text-left"
            >
              {qp}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 border-t border-slate-200 flex items-center gap-2"
        >
          <label htmlFor="agent-message-input" className="sr-only">
            Message your Career Agent
          </label>
          <input
            ref={inputRef}
            id="agent-message-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about streams, skills, projects, or deadlines..."
            className="flex-1 min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            aria-label="Send message"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 transition-colors shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </aside>
    </div>
  );
};
