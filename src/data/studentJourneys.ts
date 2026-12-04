import type { StudentWorkspace } from "../types/career";

export const PRESET_STUDENT_JOURNEYS: StudentWorkspace[] = [
  {
    id: "aarav-class10",
    name: "Aarav Sharma",
    stage: "Class 10 Graduate",
    location: "Hyderabad, Telangana",
    avatarUrl: "/src/assets/images/student_aarav_portrait_1796375771741.jpg",
    headline: "Just finished Class 10 boards · Choosing between MPC, Design & Applied CS",
    targetCareer: "AI Product & Software Engineer",
    recommendedStream: "Intermediate MPC (Maths, Physics, Chemistry) + Computer Science",
    hoursPerWeek: 8,
    interests: [
      "How mobile apps work",
      "Solving math puzzles",
      "Sketching UI layouts",
      "Robotics & automation",
    ],
    strengths: ["Logical reasoning", "Visual thinking", "Mathematics"],
    currentSkills: ["School Algebra", "Scratch / Block Coding", "HTML Basics"],
    discovery: {
      summary:
        "You combine strong analytical math foundations with visual product curiosity. Choosing MPC alongside hands-on Python and UI prototyping keeps engineering, IIIT/NIT, and B.Des product tracks open without locking you in early.",
      recommendedStream: "Class 11–12 MPC (Maths, Physics, Chemistry) + Self-Paced Python",
      pathways: [
        {
          id: "path-ai-eng",
          title: "AI Product & Software Engineer",
          category: "Engineering & Product",
          fitReason:
            "Matches your curiosity about how apps work with your math comfort and visual layout interest.",
          recommendedStreamOrDegree:
            "MPC in Class 11–12 → B.Tech in CSE / AI & Data Science (JEE / EAPCET / IIIT)",
          dayInLife:
            "Design user interfaces, build web backends, integrate language models, and test prototypes with real users.",
          coreSkills: ["Python", "Data Structures", "TypeScript & React", "Applied Linear Algebra"],
          alternativeTrack:
            "B.Sc Computer Science + Open-Source Portfolio or Integrated M.Tech",
          firstWeekAction:
            "Complete Harvard CS50P Week 0 functions and build a 1-file CLI study timer in Python.",
        },
        {
          id: "path-ux-eng",
          title: "Design Technologist & HCI Specialist",
          category: "Design & Computing",
          fitReason:
            "Blends your sketching and UI curiosity directly with front-end engineering.",
          recommendedStreamOrDegree:
            "MPC or Any Stream with Math → B.Des (IIT IDC / NID via UCEED) or B.Tech CSD",
          dayInLife:
            "Translate human needs into interactive prototypes, conduct usability tests, and ship accessible design systems.",
          coreSkills: ["Figma Prototyping", "HTML/CSS/React", "User Research", "Interaction Design"],
          alternativeTrack: "IIIT Hyderabad B.Tech + MS by Research in Computational Humanities",
          firstWeekAction:
            "Redesign your school timetable as a clean mobile screen in Figma and test it with 3 classmates.",
        },
        {
          id: "path-robotics",
          title: "Embedded Systems & Robotics Engineer",
          category: "Hardware & Intelligence",
          fitReason:
            "Connects physics and math directly with physical sensors, microcontrollers, and autonomous motion.",
          recommendedStreamOrDegree:
            "MPC in Class 11–12 → B.Tech ECE / Mechatronics / Robotics",
          dayInLife:
            "Write C++ firmware for microcontrollers, wire sensor arrays, and tune control algorithms.",
          coreSkills: ["C / C++", "Arduino & ESP32", "Physics Mechanics", "Signal Processing"],
          alternativeTrack: "3-Year Polytechnic Diploma in Mechatronics + Lateral B.Tech",
          firstWeekAction:
            "Simulate a traffic-light sensor circuit on Wokwi free browser simulator.",
        },
      ],
    },
    roadmap: [
      {
        id: "stage-1",
        phaseLabel: "Phase 01",
        title: "Stream Clarity & Coding Foundations",
        timeframe: "Months 1–4 · Class 11 Start",
        focusSummary:
          "Lock in MPC fundamentals while building daily comfort with Python and problem decomposition.",
        milestones: [
          {
            id: "m-101",
            title: "Finalize MPC + CS elective & map JEE / EAPCET / UCEED calendar",
            type: "credential",
            estimatedHours: 3,
            resourceName: "NCERT + NTA Exam Calendar",
            completed: true,
          },
          {
            id: "m-102",
            title: "Complete CS50P Weeks 0–4 (Variables, Loops, Exceptions, Libraries)",
            type: "learning",
            estimatedHours: 16,
            resourceName: "CS50's Introduction to Programming with Python (Free)",
            completed: true,
          },
          {
            id: "m-103",
            title: "Build & publish a Class 11 Formula & Study Tracker CLI in GitHub",
            type: "project",
            estimatedHours: 6,
            resourceName: "GitHub Student Starter Guide",
            completed: false,
          },
        ],
      },
      {
        id: "stage-2",
        phaseLabel: "Phase 02",
        title: "Web Building & First Teen Hackathons",
        timeframe: "Months 5–12 · Class 11–12",
        focusSummary:
          "Turn fundamentals into visible web projects and test your skills in beginner-friendly buildathons.",
        milestones: [
          {
            id: "m-201",
            title: "Master responsive HTML, CSS, JavaScript & TypeScript basics",
            type: "learning",
            estimatedHours: 24,
            resourceName: "freeCodeCamp Responsive Web & JS Curriculum",
            completed: false,
          },
          {
            id: "m-202",
            title: "Ship a Telugu/English Bilingual Science Flashcard Web App",
            type: "project",
            estimatedHours: 12,
            resourceName: "MDN Web Docs + Vite Starter",
            completed: false,
          },
          {
            id: "m-203",
            title: "Submit a prototype to CBSE / ATL Tinkering Marathon or Teen Hackathon",
            type: "opportunity",
            estimatedHours: 10,
            resourceName: "Atal Innovation Mission Student Portal",
            completed: false,
          },
        ],
      },
      {
        id: "stage-3",
        phaseLabel: "Phase 03",
        title: "College Entry & Engineering Core",
        timeframe: "Year 2–3 · B.Tech Semester 1–4",
        focusSummary:
          "Build Data Structures fluency, contribute to college tech clubs, and ship full-stack AI apps.",
        milestones: [
          {
            id: "m-301",
            title: "Complete Striver A2Z DSA foundational arrays, trees & graphs",
            type: "learning",
            estimatedHours: 45,
            resourceName: "TakeUForward A2Z DSA Sheet",
            completed: false,
          },
          {
            id: "m-302",
            title: "Build a Full-Stack AI Notes & Doubt Clarifier with Gemini API",
            type: "project",
            estimatedHours: 18,
            resourceName: "Google AI Studio Developer Docs",
            completed: false,
          },
          {
            id: "m-303",
            title: "Compete in Smart India Hackathon (SIH) Internal Campus Round",
            type: "opportunity",
            estimatedHours: 20,
            resourceName: "SIH Problem Statements Portal",
            completed: false,
          },
        ],
      },
      {
        id: "stage-4",
        phaseLabel: "Phase 04",
        title: "First Internship & Career Launch",
        timeframe: "Year 3–4 · Pre-Placement",
        focusSummary:
          "Convert real projects and hackathon proof into summer internships and full-time engineering offers.",
        milestones: [
          {
            id: "m-401",
            title: "Complete 2 production-grade internships or GSoC / open-source PRs",
            type: "opportunity",
            estimatedHours: 120,
            resourceName: "Good First Issue + Internshala Verified",
            completed: false,
          },
          {
            id: "m-402",
            title: "Polish portfolio case studies, GitHub READMEs & system design notes",
            type: "credential",
            estimatedHours: 14,
            resourceName: "Tech Interview Handbook",
            completed: false,
          },
        ],
      },
    ],
    skillGaps: [
      {
        id: "sk-1",
        name: "Python Foundations",
        category: "Programming",
        currentLevel: "Building",
        targetLevel: "Functions, file I/O & APIs",
        nextResource: "CS50P Week 5 Unit Tests",
      },
      {
        id: "sk-2",
        name: "Git & GitHub Workflow",
        category: "Developer Tools",
        currentLevel: "Exploring",
        targetLevel: "Commits, branches & clean READMEs",
        nextResource: "GitHub Skills: Introduction to GitHub",
      },
      {
        id: "sk-3",
        name: "JavaScript & DOM Logic",
        category: "Web Building",
        currentLevel: "Exploring",
        targetLevel: "Interactive single-page apps",
        nextResource: "JavaScript.info Part 1",
      },
      {
        id: "sk-4",
        name: "Structured Problem Solving",
        category: "Aptitude",
        currentLevel: "Building",
        targetLevel: "Combinatorics & recursion basics",
        nextResource: "ZCO / INOI Beginner Practice Set",
      },
    ],
    projects: [
      {
        id: "proj-1",
        title: "Class 11 Formula & Study Tracker CLI",
        summary:
          "A terminal app in Python that lets students log daily Physics/Math chapters, quiz formulas, and view weak-topic reminders.",
        stageFit: "Class 10–11 · Beginner Python",
        skillsUsed: ["Python", "JSON Storage", "CLI Design"],
        estimatedHours: 6,
        status: "In Progress",
      },
      {
        id: "proj-2",
        title: "Bilingual Science Flashcard Board",
        summary:
          "A lightweight web flashcard deck translating key NCERT Physics and Chemistry concepts between English and Telugu with spaced repetition.",
        stageFit: "Class 11 · Web Basics",
        skillsUsed: ["HTML/CSS", "JavaScript", "LocalStorage"],
        estimatedHours: 12,
        status: "Idea",
      },
      {
        id: "proj-3",
        title: "Campus Bus & Timetable Reminder Bot",
        summary:
          "Clean mobile-first tracker showing bus timings, exam dates, and daily study blocks without distracting ads.",
        stageFit: "Class 12 / Early College",
        skillsUsed: ["React", "TypeScript", "Date Math"],
        estimatedHours: 16,
        status: "Idea",
      },
    ],
    opportunities: [
      {
        id: "opp-1",
        title: "ATL Marathon Student Innovation Challenge",
        organizer: "Atal Innovation Mission, NITI Aayog",
        kind: "Competition",
        eligibility: "Classes 6–12 · Solo or Team of 3",
        deadline: "18 Jan 2027",
        status: "Open",
        url: "https://aim.gov.in/",
        whyItFits:
          "Ideal first national stage for Class 10–11 students turning a practical study or community problem into a prototype.",
      },
      {
        id: "opp-2",
        title: "INSPIRE Scholarship Eligibility Track (SHE)",
        organizer: "Dept. of Science & Technology, Govt. of India",
        kind: "Scholarship",
        eligibility: "Top 1% Class 12 Boards pursuing Natural/Basic Sciences",
        deadline: "Annual Cycle · Oct–Nov",
        status: "Saved",
        url: "https://online-inspire.gov.in/",
        whyItFits:
          "Provides ₹80,000/year if you pursue pure sciences/IISER alongside MPC.",
      },
      {
        id: "opp-3",
        title: "Zonal Computing Olympiad (ZCO) Qualifier",
        organizer: "IARCS India",
        kind: "Competition",
        eligibility: "Classes 8–12 · Python / C++",
        deadline: "22 Dec 2026",
        status: "Closing Soon",
        url: "https://www.iarcs.org.in/",
        whyItFits:
          "Sharpens algorithmic thinking early and builds a standout credential before college applications.",
      },
      {
        id: "opp-4",
        title: "Hack2skill Student Buildathon Series",
        organizer: "Hack2skill Community",
        kind: "Hackathon",
        eligibility: "High School & Undergraduate Builders",
        deadline: "Rolling Monthly",
        status: "Open",
        url: "https://hack2skill.com/",
        whyItFits:
          "Gives hands-on experience shipping a working demo under real deadlines.",
      },
    ],
    weeklyPlan: {
      weekFocusTitle: "Week 01: Ship Your First Python GitHub Repo & Prep ZCO Basics",
      agentRationale:
        "You have 8 hours this week and already finished CS50P Weeks 0–4. Instead of watching more tutorials, let's ship your Formula Tracker CLI to GitHub and solve 4 beginner logic problems before the ZCO deadline.",
      totalHours: 7.5,
      tasks: [
        {
          id: "wt-1",
          dayLabel: "Mon–Tue",
          title: "Create GitHub account & push initial Python Formula Tracker script",
          category: "Build",
          durationHours: 2,
          whyItMatters: "Turns passive Python learning into your very first public portfolio link.",
          completed: true,
        },
        {
          id: "wt-2",
          dayLabel: "Wed",
          title: "Complete CS50P Week 5: Unit Tests with pytest",
          category: "Learn",
          durationHours: 1.5,
          whyItMatters: "Teaches how real engineers verify their code works before shipping.",
          completed: false,
        },
        {
          id: "wt-3",
          dayLabel: "Thu",
          title: "Add JSON save/load persistence to your Formula Tracker CLI",
          category: "Build",
          durationHours: 1.5,
          whyItMatters: "Bridges basic scripts into real software that remembers user data.",
          completed: false,
        },
        {
          id: "wt-4",
          dayLabel: "Sat",
          title: "Solve 3 beginner ZCO / IARCS array problems in Python",
          category: "Opportunity",
          durationHours: 1.5,
          whyItMatters: "Tests your readiness ahead of the 22 Dec ZCO registration window.",
          completed: false,
        },
        {
          id: "wt-5",
          dayLabel: "Sun",
          title: "Write a 5-line README & review next week's MPC vs. UCEED balance",
          category: "Reflect",
          durationHours: 1,
          whyItMatters: "Keeps board exam prep and coding growth balanced without burnout.",
          completed: false,
        },
      ],
    },
    agentHistory: [
      {
        id: "msg-1",
        role: "assistant",
        text: "Welcome, Aarav. I noticed you just finished Class 10 and enjoy both math puzzles and UI sketching. Your current plan keeps MPC strong while shipping your first Python GitHub project this week. What feels unclear right now?",
        timestamp: "Today · 09:00",
        suggestedActions: [
          {
            title: "Compare JEE vs. UCEED exam overlap for Class 11",
            category: "Learn",
            durationHours: 1,
          },
          {
            title: "Draft README.md for Formula Tracker CLI",
            category: "Build",
            durationHours: 1,
          },
        ],
      },
    ],
  },
  {
    id: "ananya-btech",
    name: "Ananya Reddy",
    stage: "B.Tech / Undergraduate",
    location: "ACE Engineering College, Hyderabad",
    avatarUrl: "/src/assets/images/student_ananya_portrait_1796375771644.jpg",
    headline: "B.Tech CSE 2nd Year · Moving from classroom theory to AI internships",
    targetCareer: "Full-Stack AI Systems Engineer",
    recommendedStream: "B.Tech CSE · Applied GenAI + Distributed Backend Focus",
    hoursPerWeek: 12,
    interests: [
      "Building LLM applications",
      "Clean web interfaces",
      "Hackathons & rapid prototyping",
      "Open-source collaboration",
    ],
    strengths: ["React & TypeScript", "Fast prototyping", "Team communication"],
    currentSkills: ["C / Java", "React Basics", "SQL", "Git"],
    discovery: {
      summary:
        "You already have React and Java/SQL classroom fundamentals. Your fastest bridge from 2nd-year coursework to summer internships is shipping 2 deployed AI-backed full-stack projects and competing in live buildathons like PromptWars and SIH.",
      recommendedStream: "B.Tech CSE + Applied GenAI & Full-Stack Systems Portfolio",
      pathways: [
        {
          id: "path-fullstack-ai",
          title: "Full-Stack AI Product Engineer",
          category: "Software & Applied AI",
          fitReason:
            "Combines your React frontend instincts with structured LLM APIs and Express/Node backends.",
          recommendedStreamOrDegree:
            "B.Tech CSE (Current) + Deployed Full-Stack Portfolio + Summer Internship",
          dayInLife:
            "Build responsive React workflows, design reliable API routes, ground LLM outputs with schemas, and measure latency.",
          coreSkills: ["TypeScript", "React + Tailwind", "Node/Express", "Gemini API & Structured Outputs"],
          alternativeTrack: "Developer Relations / Solutions Engineering at AI startups",
          firstWeekAction:
            "Deploy one full-stack Gemini app with live demo link and clean GitHub architecture diagram.",
        },
        {
          id: "path-backend-cloud",
          title: "Backend & Cloud Platform Engineer",
          category: "Systems & Infrastructure",
          fitReason:
            "Leverages your Java/SQL depth into scalable APIs, caching, and cloud deployments.",
          recommendedStreamOrDegree: "B.Tech CSE + AWS/GCP Associate + Distributed Systems Projects",
          dayInLife:
            "Architect relational databases, optimize API throughput, write automated tests, and manage container deployments.",
          coreSkills: ["PostgreSQL", "Node.js / Go", "Docker", "System Design"],
          alternativeTrack: "Site Reliability Engineering (SRE) Internships",
          firstWeekAction:
            "Containerize an Express + Postgres API with Docker and add automated integration tests.",
        },
      ],
    },
    roadmap: [
      {
        id: "a-stage-1",
        phaseLabel: "Phase 01",
        title: "Full-Stack & Gemini API Fluency",
        timeframe: "Months 1–2 · Semester 4",
        focusSummary:
          "Move beyond static college mini-projects to deployed full-stack TypeScript + AI applications.",
        milestones: [
          {
            id: "am-101",
            title: "Ship a full-stack Express + React + Gemini structured-output app",
            type: "project",
            estimatedHours: 14,
            resourceName: "Google AI Studio + @google/genai SDK",
            completed: true,
          },
          {
            id: "am-102",
            title: "Submit working CareerOS prototype at PromptWars, ACE Engineering College",
            type: "opportunity",
            estimatedHours: 8,
            resourceName: "Hack2skill PromptWars Dashboard",
            completed: false,
          },
          {
            id: "am-103",
            title: "Solve 40 Blind-75 / NeetCode core DSA patterns in Java/Python",
            type: "learning",
            estimatedHours: 25,
            resourceName: "NeetCode 150 Roadmap",
            completed: false,
          },
        ],
      },
      {
        id: "a-stage-2",
        phaseLabel: "Phase 02",
        title: "Open Source & Production Depth",
        timeframe: "Months 3–6 · Pre-Summer",
        focusSummary:
          "Add database persistence, authentication, and real user feedback to stand out for summer internships.",
        milestones: [
          {
            id: "am-201",
            title: "Build a RAG Study Copilot with PostgreSQL pgvector & citations",
            type: "project",
            estimatedHours: 20,
            resourceName: "PostgreSQL + Gemini Embeddings Guide",
            completed: false,
          },
          {
            id: "am-202",
            title: "Merge 2 meaningful PRs into active student/open-source repos",
            type: "opportunity",
            estimatedHours: 12,
            resourceName: "GitHub Good First Issues",
            completed: false,
          },
        ],
      },
      {
        id: "a-stage-3",
        phaseLabel: "Phase 03",
        title: "Internship Applications & Mock Interviews",
        timeframe: "Months 7–10 · Semester 5",
        focusSummary:
          "Target Hyderabad startups, product companies, and remote summer engineering internships.",
        milestones: [
          {
            id: "am-301",
            title: "Tailor single-page engineering resume with live demo links & metrics",
            type: "credential",
            estimatedHours: 5,
            resourceName: "Jake's Resume Template + GitHub Pages",
            completed: false,
          },
          {
            id: "am-302",
            title: "Apply to 25 curated SWE/AI Internships across Hyderabad & remote",
            type: "opportunity",
            estimatedHours: 15,
            resourceName: "Wellfound / LinkedIn / Y Combinator Work at a Startup",
            completed: false,
          },
        ],
      },
    ],
    skillGaps: [
      {
        id: "ask-1",
        name: "Server-Side AI & Schemas",
        category: "Applied AI",
        currentLevel: "Building",
        targetLevel: "Structured JSON, streaming & error handling",
        nextResource: "@google/genai Server SDK Docs",
      },
      {
        id: "ask-2",
        name: "DSA Patterns (Trees & Graphs)",
        category: "Interview Prep",
        currentLevel: "Exploring",
        targetLevel: "Medium LeetCode under 30 mins",
        nextResource: "NeetCode Trees & BFS/DFS Track",
      },
      {
        id: "ask-3",
        name: "PostgreSQL & API Modeling",
        category: "Backend",
        currentLevel: "Building",
        targetLevel: "Indexed queries & normalized schemas",
        nextResource: "Prisma / Drizzle Schema Patterns",
      },
    ],
    projects: [
      {
        id: "aproj-1",
        title: "CareerOS Personal AI Companion",
        summary:
          "An end-to-end AI Career Companion guiding students from stream discovery to weekly action plans and internships.",
        stageFit: "B.Tech 2nd Year · Hackathon Live Demo",
        skillsUsed: ["React", "TypeScript", "Express", "Gemini 4"],
        estimatedHours: 16,
        status: "In Progress",
      },
      {
        id: "aproj-2",
        title: "Syllabus-Grounded Exam Prep RAG",
        summary:
          "Upload JNTUH / university PDF syllabi and generate unit-wise practice questions with exact citation page numbers.",
        stageFit: "B.Tech 2nd Year · Portfolio Anchor",
        skillsUsed: ["Node.js", "PostgreSQL", "Gemini Embeddings"],
        estimatedHours: 22,
        status: "Idea",
      },
    ],
    opportunities: [
      {
        id: "aopp-1",
        title: "PromptWars Buildathon — ACE Engineering College",
        organizer: "Hack2skill × ACE Engineering College, Hyderabad",
        kind: "Hackathon",
        eligibility: "Registered ACE Engineering College Students",
        deadline: "04 Dec 2026 · Event Day",
        status: "Closing Soon",
        url: "https://hack2skill.com/",
        whyItFits:
          "Immediate live showcase opportunity to present a real working AI CareerOS prototype.",
      },
      {
        id: "aopp-2",
        title: "Google Summer of Code (GSoC) Prep Window",
        organizer: "Google Open Source",
        kind: "Internship",
        eligibility: "18+ Students & Open-Source Contributors",
        deadline: "Mar 2027 · Prep Now",
        status: "Open",
        url: "https://summerofcode.withgoogle.com/",
        whyItFits:
          "Starting open-source PRs in December puts you ahead of 90% of March applicants.",
      },
      {
        id: "aopp-3",
        title: "Reliance Foundation Undergraduate Scholarship",
        organizer: "Reliance Foundation",
        kind: "Scholarship",
        eligibility: "First/Second Year UG Students in India",
        deadline: "15 Jan 2027",
        status: "Open",
        url: "https://www.scholarships.reliancefoundation.org/",
        whyItFits:
          "Supports engineering tuition and connects you to a national alumni peer network.",
      },
    ],
    weeklyPlan: {
      weekFocusTitle: "Week 01: Polish PromptWars Live Demo & Lock 5 Graph DSA Patterns",
      agentRationale:
        "PromptWars event day is right now at ACE Engineering College. Your top priority is ensuring your live app runs cleanly in incognito, paired with steady 45-minute daily DSA consistency so internship prep never stalls.",
      totalHours: 11,
      tasks: [
        {
          id: "awt-1",
          dayLabel: "Today",
          title: "Verify CareerOS incognito load, README, and 3-minute live journey walkthrough",
          category: "Opportunity",
          durationHours: 2.5,
          whyItMatters: "Ensures judges can test the full student journey with zero login friction.",
          completed: true,
        },
        {
          id: "awt-2",
          dayLabel: "Tue",
          title: "Publish LinkedIn demo post with short video & GitHub repository link",
          category: "Opportunity",
          durationHours: 1.5,
          whyItMatters: "Builds public proof-of-work and completes PromptWars submission checklist.",
          completed: false,
        },
        {
          id: "awt-3",
          dayLabel: "Wed–Thu",
          title: "Solve 4 Binary Tree & BFS problems on NeetCode",
          category: "Learn",
          durationHours: 3,
          whyItMatters: "Closes your primary interview skill gap ahead of summer coding rounds.",
          completed: false,
        },
        {
          id: "awt-4",
          dayLabel: "Fri–Sat",
          title: "Scaffold Syllabus-Grounded RAG database schema & PDF chunking endpoint",
          category: "Build",
          durationHours: 4,
          whyItMatters: "Establishes your second strong full-stack AI portfolio artifact.",
          completed: false,
        },
      ],
    },
    agentHistory: [
      {
        id: "amsg-1",
        role: "assistant",
        text: "Hi Ananya! You're in 2nd-year CSE at ACE Engineering College, and PromptWars is live today. After today's showcase, shifting 4 hours/week to Trees/Graphs DSA and starting one open-source PR will set you up strongly for summer internships.",
        timestamp: "Today · 09:15",
        suggestedActions: [
          {
            title: "Audit GitHub README for live demo & architecture diagram",
            category: "Build",
            durationHours: 1,
          },
          {
            title: "Pick 2 beginner-friendly GSoC TypeScript repositories",
            category: "Opportunity",
            durationHours: 1.5,
          },
        ],
      },
    ],
  },
];
