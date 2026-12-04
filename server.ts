import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function handleGeminiError(res: express.Response, error: unknown, fallbackMsg: string) {
  console.error("Gemini API error:", error);
  const message = error instanceof Error ? error.message : fallbackMsg;
  const status = message.includes("API_KEY_INVALID") || message.includes("GEMINI_API_KEY")
    ? 400
    : message.includes("PERMISSION_DENIED")
    ? 403
    : message.includes("RESOURCE_EXHAUSTED")
    ? 429
    : 500;
  res.status(status).json({ error: message });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Block 1: AI Career & Stream Discovery
  app.post("/api/career/discover", async (req, res) => {
    try {
      const { stage, interests, strengths, learningStyle, goalUncertainty } = req.body ?? {};
      const ai = getGeminiClient();

      const prompt = `You are a thoughtful, realistic academic and career advisor for Indian and global students.
Analyze this student's profile and recommend 3 distinct, concrete career paths tailored to their exact stage:
- Current Stage: ${stage || "Completed Class 10"}
- Interests & Curiosities: ${Array.isArray(interests) ? interests.join(", ") : interests || "Problem solving, technology, visual design"}
- Strengths: ${Array.isArray(strengths) ? strengths.join(", ") : strengths || "Mathematics, curiosity"}
- Preferred Learning Style: ${learningStyle || "Hands-on building"}
- Biggest Question: ${goalUncertainty || "Which stream and career path fits me best?"}

Provide practical, non-generic pathways (e.g., if Class 10, specify exact stream like MPC / BiPC / Commerce + Math / Applied Arts + Design, entrance exams or portfolio tracks, emerging roles, and a realistic first milestone they can do this week).`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: "A 2-sentence encouraging, grounded synthesis of what fits the student best.",
              },
              recommendedStream: {
                type: Type.STRING,
                description: "Clear immediate academic stream or focus area recommendation.",
              },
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
                    coreSkills: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    alternativeTrack: { type: Type.STRING },
                    firstWeekAction: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const data = JSON.parse((response.text ?? "{}").trim());
      res.json(data);
    } catch (error) {
      handleGeminiError(res, error, "Failed to generate career discovery recommendations.");
    }
  });

  // Block 2 + 3: AI Career Roadmap & Skill Gap Generator
  app.post("/api/career/roadmap", async (req, res) => {
    try {
      const { studentName, stage, targetCareer, currentSkills, hoursPerWeek } = req.body ?? {};
      const ai = getGeminiClient();

      const prompt = `Build a practical, step-by-step career roadmap for ${studentName || "this student"}.
- Current Stage: ${stage || "Class 10 Graduate"}
- Target Career Goal: ${targetCareer || "AI & Product Software Engineer"}
- Current Skills: ${Array.isArray(currentSkills) ? currentSkills.join(", ") : currentSkills || "Basic Python, school math"}
- Weekly Study Capacity: ${hoursPerWeek || 10} hours/week

Structure 4 clear progressive phases starting from their exact stage today all the way to their first internship or job. Each phase must include concrete milestones, skills to master, and 1 specific free/accessible resource title.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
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
                          type: { type: Type.STRING, description: "learning | project | opportunity | credential" },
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
        },
      });

      const data = JSON.parse((response.text ?? "{}").trim());
      res.json(data);
    } catch (error) {
      handleGeminiError(res, error, "Failed to build career roadmap.");
    }
  });

  // Block 4: AI Project Architecture & GitHub Planner
  app.post("/api/career/project-coach", async (req, res) => {
    try {
      const { projectTitle, studentStage, currentSkills, targetCareer } = req.body ?? {};
      const ai = getGeminiClient();

      const prompt = `Create a practical, beginner-friendly yet portfolio-worthy project execution plan for:
- Project Idea: ${projectTitle}
- Student Stage: ${studentStage}
- Current Skills: ${Array.isArray(currentSkills) ? currentSkills.join(", ") : currentSkills}
- Target Career: ${targetCareer}

Provide a crisp 1-paragraph problem statement, a 4-step build plan, key tech stack choices, and a 2-sentence GitHub README/resume impact bullet.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              problemStatement: { type: Type.STRING },
              techStack: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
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
        },
      });

      const data = JSON.parse((response.text ?? "{}").trim());
      res.json(data);
    } catch (error) {
      handleGeminiError(res, error, "Failed to generate project blueprint.");
    }
  });

  // Block 8: Personal AI Career Agent — Weekly Action Plan Synthesis
  app.post("/api/career/weekly-plan", async (req, res) => {
    try {
      const { profile, pendingMilestones, trackedOpportunities, hoursPerWeek } = req.body ?? {};
      const ai = getGeminiClient();

      const prompt = `You are the Personal AI Career Agent inside CareerOS. Your job is to connect a student's learning roadmap, project building, and real-world opportunities into one realistic, non-overwhelming weekly action plan.

Student Context:
- Name: ${profile?.name || "Student"}
- Stage: ${profile?.stage || "Class 10 Graduate"}
- Target Goal: ${profile?.targetCareer || "Software & AI Engineering"}
- Weekly Hours Available: ${hoursPerWeek || profile?.hoursPerWeek || 10} hours
- Pending Roadmap Milestones: ${JSON.stringify((pendingMilestones || []).slice(0, 6))}
- Tracked Opportunities / Deadlines: ${JSON.stringify((trackedOpportunities || []).slice(0, 4))}

Generate a balanced 5-task weekly action plan that mixes Learning, Building, and Opportunity/Career prep, staying strictly within their ${hoursPerWeek || 10} hour budget. Explain the reasoning clearly so the student stays in control of their decisions.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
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
                    category: { type: Type.STRING, description: "Learn | Build | Opportunity | Reflect" },
                    durationHours: { type: Type.NUMBER },
                    whyItMatters: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const data = JSON.parse((response.text ?? "{}").trim());
      res.json(data);
    } catch (error) {
      handleGeminiError(res, error, "Failed to generate weekly career action plan.");
    }
  });

  // Block 8: Personal AI Career Companion Conversation (Context-Aware)
  app.post("/api/career/agent", async (req, res) => {
    try {
      const { message, history, studentContext } = req.body ?? {};
      if (!message || typeof message !== "string") {
        res.status(400).json({ error: "A message string is required." });
        return;
      }

      const ai = getGeminiClient();

      const systemInstruction = `You are the Personal AI Career Companion in CareerOS.
You actively know this student's evolving journey:
${JSON.stringify(studentContext || {}, null, 2)}

Guidelines:
- Give concrete, step-by-step guidance tailored specifically to their stage (Class 10, Intermediate, or B.Tech/College), target career, completed progress, and upcoming deadlines.
- Keep your student in control: explain trade-offs clearly and offer 2 actionable next-step suggestions they can add to their weekly plan or roadmap if they choose.
- Be warm, clear, practical, and concise (3-5 short sentences or clean bullet points). Never invent fake scores or vague buzzwords.`;

      const formattedHistory = Array.isArray(history)
        ? history.slice(-8).map((item: { role: string; text: string }) => ({
            role: item.role === "assistant" ? "model" : "user",
            parts: [{ text: item.text }],
          }))
        : [];

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: [
          ...formattedHistory,
          { role: "user", parts: [{ text: message }] },
        ],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              suggestedActions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    category: { type: Type.STRING, description: "Learn | Build | Opportunity" },
                    durationHours: { type: Type.NUMBER },
                  },
                },
              },
            },
          },
        },
      });

      const data = JSON.parse((response.text ?? "{}").trim());
      res.json(data);
    } catch (error) {
      handleGeminiError(res, error, "Career Companion could not respond right now.");
    }
  });

  // Vite middleware in dev, static dist in production
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      const indexPath = path.join(distPath, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerOS server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start CareerOS server:", err);
  process.exit(1);
});
