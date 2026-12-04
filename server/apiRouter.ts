import express from "express";
import { GoogleGenAI, Type } from "@google/genai";
import {
  clampHours,
  safeJsonParse,
  sanitizeStringArray,
  sanitizeText,
} from "./validation.ts";

export interface GeminiGateway {
  generateJson: (params: {
    prompt: string;
    systemInstruction?: string;
    contents?: unknown;
    schema: unknown;
  }) => Promise<string | undefined>;
}

function createDefaultGeminiGateway(): GeminiGateway {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  return {
    async generateJson({ prompt, systemInstruction, contents, schema }) {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: (contents ?? prompt) as string,
        config: {
          ...(systemInstruction ? { systemInstruction } : {}),
          responseMimeType: "application/json",
          responseSchema: schema as Record<string, unknown>,
        },
      });
      return response.text;
    },
  };
}

function handleGeminiError(
  res: express.Response,
  error: unknown,
  fallbackMsg: string
) {
  console.error("Gemini API error:", error);
  const message = error instanceof Error ? error.message : fallbackMsg;
  const status =
    message.includes("API_KEY_INVALID") || message.includes("GEMINI_API_KEY")
      ? 400
      : message.includes("PERMISSION_DENIED")
      ? 403
      : message.includes("RESOURCE_EXHAUSTED")
      ? 429
      : 500;
  res.status(status).json({ error: message });
}

export function createCareerApiRouter(customGatewayFactory?: () => GeminiGateway) {
  const router = express.Router();
  const getGateway = customGatewayFactory ?? createDefaultGeminiGateway;

  router.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Block 1: AI Career & Stream Discovery
  router.post("/career/discover", async (req, res) => {
    try {
      const body = req.body ?? {};
      const stage = sanitizeText(body.stage, 80, "Class 10 Graduate");
      const interests = sanitizeStringArray(body.interests, 10, 80);
      const strengths = sanitizeStringArray(body.strengths, 10, 80);
      const learningStyle = sanitizeText(
        body.learningStyle,
        140,
        "Hands-on building"
      );
      const goalUncertainty = sanitizeText(
        body.goalUncertainty,
        300,
        "Which stream and career path fits me best?"
      );

      if (interests.length === 0) {
        res.status(400).json({ error: "Please provide at least one interest." });
        return;
      }

      const gateway = getGateway();
      const prompt = `You are a thoughtful, realistic academic and career advisor for Indian and global students.
Analyze this student's profile and recommend 3 distinct, concrete career paths tailored to their exact stage:
- Current Stage: ${stage}
- Interests & Curiosities: ${interests.join(", ")}
- Strengths: ${strengths.length > 0 ? strengths.join(", ") : "Curiosity and problem solving"}
- Preferred Learning Style: ${learningStyle}
- Biggest Question: ${goalUncertainty}

Provide practical, non-generic pathways (e.g., if Class 10, specify exact stream like MPC / BiPC / Commerce + Math / Applied Arts + Design, entrance exams or portfolio tracks, emerging roles, and a realistic first milestone they can do this week).`;

      const text = await gateway.generateJson({
        prompt,
        schema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            recommendedStream: { type: Type.STRING },
            pathways: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  fitReason: { type: Type.STRING },
                  recommendedStreamOrDegree: { type: Type.STRING },
                  dayInLife: { type: Type.STRING },
                  coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  alternativeTrack: { type: Type.STRING },
                  firstWeekAction: { type: Type.STRING },
                },
              },
            },
          },
        },
      });

      const data = safeJsonParse(text, null);
      if (!data) {
        res.status(502).json({ error: "Invalid structured response from AI model." });
        return;
      }
      res.json(data);
    } catch (error) {
      handleGeminiError(
        res,
        error,
        "Failed to generate career discovery recommendations."
      );
    }
  });

  // Block 2 + 3: AI Career Roadmap & Skill Gap Generator
  router.post("/career/roadmap", async (req, res) => {
    try {
      const body = req.body ?? {};
      const studentName = sanitizeText(body.studentName, 80, "this student");
      const stage = sanitizeText(body.stage, 80, "Class 10 Graduate");
      const targetCareer = sanitizeText(
        body.targetCareer,
        120,
        "AI & Product Software Engineer"
      );
      const currentSkills = sanitizeStringArray(body.currentSkills, 12, 60);
      const hoursPerWeek = clampHours(body.hoursPerWeek, 2, 40, 10);

      const gateway = getGateway();
      const prompt = `Build a practical, step-by-step career roadmap for ${studentName}.
- Current Stage: ${stage}
- Target Career Goal: ${targetCareer}
- Current Skills: ${currentSkills.length > 0 ? currentSkills.join(", ") : "School foundations"}
- Weekly Study Capacity: ${hoursPerWeek} hours/week

Structure 4 clear progressive phases starting from their exact stage today all the way to their first internship or job. Each phase must include concrete milestones, skills to master, and 1 specific free/accessible resource title.`;

      const text = await gateway.generateJson({
        prompt,
        schema: {
          type: Type.OBJECT,
          properties: {
            targetCareer: { type: Type.STRING },
            horizonLabel: { type: Type.STRING },
            stages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  phaseLabel: { type: Type.STRING },
                  title: { type: Type.STRING },
                  timeframe: { type: Type.STRING },
                  focusSummary: { type: Type.STRING },
                  milestones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        type: { type: Type.STRING },
                        estimatedHours: { type: Type.NUMBER },
                        resourceName: { type: Type.STRING },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      const data = safeJsonParse(text, null);
      if (!data) {
        res.status(502).json({ error: "Invalid roadmap response from AI model." });
        return;
      }
      res.json(data);
    } catch (error) {
      handleGeminiError(res, error, "Failed to build career roadmap.");
    }
  });

  // Block 4: AI Project Architecture & GitHub Planner
  router.post("/career/project-coach", async (req, res) => {
    try {
      const body = req.body ?? {};
      const projectTitle = sanitizeText(body.projectTitle, 140);
      if (!projectTitle) {
        res.status(400).json({ error: "A projectTitle is required." });
        return;
      }

      const studentStage = sanitizeText(body.studentStage, 80, "Student");
      const currentSkills = sanitizeStringArray(body.currentSkills, 10, 60);
      const targetCareer = sanitizeText(
        body.targetCareer,
        120,
        "Software Engineer"
      );

      const gateway = getGateway();
      const prompt = `Create a practical, beginner-friendly yet portfolio-worthy project execution plan for:
- Project Idea: ${projectTitle}
- Student Stage: ${studentStage}
- Current Skills: ${currentSkills.join(", ") || "Basics"}
- Target Career: ${targetCareer}

Provide a crisp 1-paragraph problem statement, a 4-step build plan, key tech stack choices, and a 2-sentence GitHub README/resume impact bullet.`;

      const text = await gateway.generateJson({
        prompt,
        schema: {
          type: Type.OBJECT,
          properties: {
            problemStatement: { type: Type.STRING },
            techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
            buildSteps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                  estimatedHours: { type: Type.NUMBER },
                },
              },
            },
            portfolioPitch: { type: Type.STRING },
          },
        },
      });

      const data = safeJsonParse(text, null);
      if (!data) {
        res.status(502).json({ error: "Invalid blueprint response from AI model." });
        return;
      }
      res.json(data);
    } catch (error) {
      handleGeminiError(res, error, "Failed to generate project blueprint.");
    }
  });

  // Block 6: Professional Identity — AI Resume & LinkedIn Pitch Generator
  router.post("/career/resume-bullets", async (req, res) => {
    try {
      const body = req.body ?? {};
      const studentName = sanitizeText(body.studentName, 80, "Student");
      const stage = sanitizeText(body.stage, 80, "Student");
      const targetCareer = sanitizeText(body.targetCareer, 120, "Software Engineer");
      const projects = sanitizeStringArray(body.projects, 6, 140);
      const completedMilestones = sanitizeStringArray(
        body.completedMilestones,
        8,
        140
      );

      const gateway = getGateway();
      const prompt = `Generate concise, truthful, high-clarity professional identity copy for ${studentName} (${stage}), targeting ${targetCareer}.
Projects: ${projects.join(" | ") || "Starter portfolio builds"}
Completed Milestones: ${completedMilestones.join(" | ") || "Foundational coursework"}

Return:
1. A crisp 1-line LinkedIn headline suitable for a student.
2. A 3-sentence "About" bio grounded strictly in their real stage and builds (no exaggeration).
3. 3 action-oriented resume bullet points ready to paste into a resume or GitHub README.`;

      const text = await gateway.generateJson({
        prompt,
        schema: {
          type: Type.OBJECT,
          properties: {
            linkedinHeadline: { type: Type.STRING },
            aboutSummary: { type: Type.STRING },
            resumeBullets: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      });

      const data = safeJsonParse(text, null);
      if (!data) {
        res.status(502).json({ error: "Invalid resume pitch response from AI model." });
        return;
      }
      res.json(data);
    } catch (error) {
      handleGeminiError(res, error, "Failed to generate professional identity pitch.");
    }
  });

  // Block 8: Personal AI Career Agent — Weekly Action Plan Synthesis
  router.post("/career/weekly-plan", async (req, res) => {
    try {
      const body = req.body ?? {};
      const profile = body.profile ?? {};
      const name = sanitizeText(profile.name, 80, "Student");
      const stage = sanitizeText(profile.stage, 80, "Class 10 Graduate");
      const targetCareer = sanitizeText(
        profile.targetCareer,
        120,
        "Software & AI Engineering"
      );
      const hoursPerWeek = clampHours(
        body.hoursPerWeek ?? profile.hoursPerWeek,
        2,
        40,
        10
      );

      const pendingMilestones = Array.isArray(body.pendingMilestones)
        ? body.pendingMilestones.slice(0, 6)
        : [];
      const trackedOpportunities = Array.isArray(body.trackedOpportunities)
        ? body.trackedOpportunities.slice(0, 4)
        : [];

      const gateway = getGateway();
      const prompt = `You are the Personal AI Career Agent inside CareerOS. Your job is to connect a student's learning roadmap, project building, and real-world opportunities into one realistic, non-overwhelming weekly action plan.

Student Context:
- Name: ${name}
- Stage: ${stage}
- Target Goal: ${targetCareer}
- Weekly Hours Available: ${hoursPerWeek} hours
- Pending Roadmap Milestones: ${JSON.stringify(pendingMilestones)}
- Tracked Opportunities / Deadlines: ${JSON.stringify(trackedOpportunities)}

Generate a balanced 5-task weekly action plan that mixes Learning, Building, and Opportunity/Career prep, staying strictly within their ${hoursPerWeek} hour budget. Explain the reasoning clearly so the student stays in control of their decisions.`;

      const text = await gateway.generateJson({
        prompt,
        schema: {
          type: Type.OBJECT,
          properties: {
            weekFocusTitle: { type: Type.STRING },
            agentRationale: { type: Type.STRING },
            totalHours: { type: Type.NUMBER },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  dayLabel: { type: Type.STRING },
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  durationHours: { type: Type.NUMBER },
                  whyItMatters: { type: Type.STRING },
                },
              },
            },
          },
        },
      });

      const data = safeJsonParse(text, null);
      if (!data) {
        res.status(502).json({ error: "Invalid weekly plan response from AI model." });
        return;
      }
      res.json(data);
    } catch (error) {
      handleGeminiError(
        res,
        error,
        "Failed to generate weekly career action plan."
      );
    }
  });

  // Block 8: Personal AI Career Companion Conversation
  router.post("/career/agent", async (req, res) => {
    try {
      const body = req.body ?? {};
      const message = sanitizeText(body.message, 1000);
      if (!message) {
        res.status(400).json({ error: "A message string is required." });
        return;
      }

      const history = Array.isArray(body.history)
        ? body.history
            .slice(-8)
            .map((item: { role?: unknown; text?: unknown }) => ({
              role: item.role === "assistant" ? "model" : "user",
              parts: [{ text: sanitizeText(item.text, 800) }],
            }))
        : [];

      const studentContext = body.studentContext ?? {};
      const gateway = getGateway();

      const systemInstruction = `You are the Personal AI Career Companion in CareerOS.
You actively know this student's evolving journey:
${JSON.stringify(studentContext, null, 2)}

Guidelines:
- Give concrete, step-by-step guidance tailored specifically to their stage (Class 10, Intermediate, or B.Tech/College), target career, completed progress, and upcoming deadlines.
- Keep your student in control: explain trade-offs clearly and offer 2 actionable next-step suggestions they can add to their weekly plan or roadmap if they choose.
- Be warm, clear, practical, and concise (3-5 short sentences or clean bullet points). Never invent fake scores or vague buzzwords.`;

      const text = await gateway.generateJson({
        prompt: message,
        systemInstruction,
        contents: [...history, { role: "user", parts: [{ text: message }] }],
        schema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            suggestedActions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  durationHours: { type: Type.NUMBER },
                },
              },
            },
          },
        },
      });

      const data = safeJsonParse(text, null);
      if (!data) {
        res.status(502).json({ error: "Invalid agent response from AI model." });
        return;
      }
      res.json(data);
    } catch (error) {
      handleGeminiError(res, error, "Career Companion could not respond right now.");
    }
  });

  return router;
}
