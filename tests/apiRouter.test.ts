import express from "express";
import http from "http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createCareerApiRouter, type GeminiGateway } from "../server/apiRouter";

let server: http.Server;
let baseUrl = "";
let mockResponseText = "{}";
let mockShouldThrow: Error | null = null;

const mockGateway: GeminiGateway = {
  async generateJson() {
    if (mockShouldThrow) {
      throw mockShouldThrow;
    }
    return mockResponseText;
  },
};

beforeAll(async () => {
  const app = express();
  app.use(express.json());
  app.use("/api", createCareerApiRouter(() => mockGateway));

  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (addr && typeof addr !== "string") {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve) => {
    server.close(() => resolve());
  });
});

describe("CareerOS Express API Router", () => {
  it("returns ok on /api/health", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
  });

  it("validates empty interests on /api/career/discover", async () => {
    const res = await fetch(`${baseUrl}/api/career/discover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: "Class 10 Graduate", interests: [] }),
    });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toContain("interest");
  });

  it("returns structured discovery pathways on /api/career/discover", async () => {
    mockShouldThrow = null;
    mockResponseText = JSON.stringify({
      summary: "Strong math and visual curiosity.",
      recommendedStream: "MPC + Python",
      pathways: [
        {
          id: "p1",
          title: "AI Product Engineer",
          category: "Engineering",
          fitReason: "Fits problem solving",
          recommendedStreamOrDegree: "MPC -> B.Tech CSE",
          dayInLife: "Build prototypes",
          coreSkills: ["Python", "React"],
          alternativeTrack: "B.Sc CS",
          firstWeekAction: "Build a CLI timer",
        },
      ],
    });

    const res = await fetch(`${baseUrl}/api/career/discover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stage: "Class 10 Graduate",
        interests: ["Math", "Apps"],
      }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.recommendedStream).toBe("MPC + Python");
    expect(body.pathways).toHaveLength(1);
  });

  it("generates resume identity bullets on /api/career/resume-bullets", async () => {
    mockShouldThrow = null;
    mockResponseText = JSON.stringify({
      linkedinHeadline: "B.Tech CSE Student building AI Career Tools",
      aboutSummary: "Second-year engineering student focused on React and Gemini.",
      resumeBullets: ["Built CareerOS prototype with Express and React."],
    });

    const res = await fetch(`${baseUrl}/api/career/resume-bullets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentName: "Ananya",
        stage: "B.Tech / Undergraduate",
        targetCareer: "Full-Stack AI Engineer",
        projects: ["CareerOS"],
      }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.resumeBullets).toHaveLength(1);
  });

  it("requires projectTitle on /api/career/project-coach", async () => {
    const res = await fetch(`${baseUrl}/api/career/project-coach`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectTitle: "   " }),
    });
    expect(res.status).toBe(400);
  });

  it("requires message on /api/career/agent and propagates model errors cleanly", async () => {
    const badRes = await fetch(`${baseUrl}/api/career/agent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "" }),
    });
    expect(badRes.status).toBe(400);

    mockShouldThrow = new Error("RESOURCE_EXHAUSTED quota");
    const errRes = await fetch(`${baseUrl}/api/career/agent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Help me pick a project" }),
    });
    expect(errRes.status).toBe(429);
    mockShouldThrow = null;
  });

  it("returns 502 when AI model emits invalid JSON", async () => {
    mockResponseText = "invalid-json-payload";
    const res = await fetch(`${baseUrl}/api/career/roadmap`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentName: "Aarav",
        stage: "Class 10 Graduate",
        targetCareer: "AI Engineer",
      }),
    });
    expect(res.status).toBe(502);
  });
});
