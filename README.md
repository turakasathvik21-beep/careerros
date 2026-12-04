# CareerOS — Personal AI Career Companion

CareerOS is a full-stack AI career companion designed to guide students step by step—from **Class 10 stream selection** to **roadmaps, skill-gap tracking, portfolio projects, hackathons, scholarships, and internship readiness**—connected through a persistent Personal AI Career Agent.

## Key Capabilities

1. **Discover Your Career (Block 1)**: Evaluates a student's academic stage, interests, strengths, and learning style via Gemini to recommend concrete streams (such as MPC, BiPC, or Design tracks), degrees, and starter actions.
2. **Career Roadmap & Skill-Gap Tracker (Blocks 2 & 3)**: Multi-phase interactive roadmap with checkable milestones, resource links, and clickable skill-readiness tracking.
3. **Build & Showcase + Opportunities + Identity Pitch (Blocks 4, 5 & 6)**: Portfolio project blueprints generated on demand, filterable hackathon/internship/scholarship radar with 1-click weekly plan scheduling, and AI-crafted Resume & LinkedIn pitch copy.
4. **Personal AI Career Agent (Block 8)**: Context-aware AI companion and Weekly Career Action Plan synthesizer that connects roadmap milestones, project tasks, and upcoming deadlines while keeping the student in control.

## Running Locally

```bash
npm install
npm run dev
```

Set `GEMINI_API_KEY` in your server environment (see `.env.example`). No login is required to open and explore the live student journeys.

## Testing & Verification

```bash
npm test
npm run lint
npm run build
```
