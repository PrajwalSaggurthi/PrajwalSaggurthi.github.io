export const EMAIL = "prajwalsaggurthi1@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/prajwalsaggurthi";
export const GITHUB = "https://github.com/PrajwalSaggurthi";

export const THEMES = [
  { id: "classic", label: "Classic", color: "#FBFBF8" },
  { id: "modern", label: "Modern", color: "#EEF1F5" },
  { id: "funky", label: "Funky", color: "#FFE14D" },
  { id: "3d", label: "3D", color: "#070B1A" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];

export const NAV = [
  { id: "work", label: "Work" },
  { id: "services", label: "Services" },
  { id: "experience", label: "Experience" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
] as const;

export const BIO =
  "Data engineer and Python / AI developer, building since 2024. By day I keep production data pipelines and ML scoring jobs running. For clients I build AI agents, automations and full-stack apps, and I hand over code that is tested, documented and yours.";

export const ROTATOR = [
  "building Airflow pipelines on Snowflake",
  "shipping AI agents with Gemini and OpenAI",
  "writing FastAPI backends",
  "designing React interfaces",
  "migrating APIs before vendors switch them off",
];

export type StageIcon = "globe" | "filter" | "db" | "model" | "code" | "screen";
export const STAGES: { name: string; tip: string; icon: StageIcon; detail: string; proof: string }[] = [
  {
    name: "Scrape",
    tip: "BeautifulSoup, Scrapy, Selenium",
    icon: "globe",
    detail: "Python scrapers that pull large volumes of messy, unstructured data from complex and dynamic sites.",
    proof: "Scraping pipelines that fed AI models at Spiderweb.",
  },
  {
    name: "Clean",
    tip: "Python, pandas, data-quality checks",
    icon: "filter",
    detail: "Validation, deduplication and quality gates, so bad rows are stopped before a dashboard shows them.",
    proof: "Data-quality checks and automated backfills on production pipelines.",
  },
  {
    name: "Warehouse",
    tip: "Snowflake, PostgreSQL, MySQL",
    icon: "db",
    detail: "ELT into Snowflake, PostgreSQL or MySQL, with slow queries tuned for speed and cost.",
    proof: "Legacy ETL moved to PySpark jobs on Kubernetes.",
  },
  {
    name: "Model",
    tip: "XGBoost, LightGBM, LLMs, OpenCV",
    icon: "model",
    detail: "Gradient-boosted models and AutoML for scoring, LLM agents and computer vision for everything else.",
    proof: "Champion and challenger batch scoring on large production workloads.",
  },
  {
    name: "API",
    tip: "FastAPI, Flask, Node.js",
    icon: "code",
    detail: "FastAPI and Flask services that put models and data behind clean, documented endpoints.",
    proof: "Semantic search on Milvus, served through FastAPI.",
  },
  {
    name: "Interface",
    tip: "React, HTML, CSS",
    icon: "screen",
    detail: "React front ends people actually use, built for the phone first and fast everywhere.",
    proof: "Quid-Hire: an interview run by Gemini, in a React app.",
  },
];

export const ROLES = [
  {
    id: "de",
    tab: "Data Engineer",
    lead: "Pipelines that run at 3 a.m. without anyone watching.",
    body: "I build and maintain end-to-end data pipelines on Apache Airflow: Snowflake processing, task dependencies, SLA alerts and automated backfills. I move legacy ETL into PySpark jobs on Kubernetes, tune slow Snowflake queries, and add the data-quality checks that catch bad rows before a dashboard does. I also train and batch-score models (AutoML, XGBoost, LightGBM, rule-based) with champion and challenger evaluation.",
    chips: ["Apache Airflow", "Snowflake", "PySpark", "Kubernetes", "SQL", "MySQL", "PostgreSQL", "XGBoost", "LightGBM"],
    proof: "Data engineer on large-scale production workloads today.",
  },
  {
    id: "ai",
    tab: "AI Developer",
    lead: "AI that does the task, not just the demo.",
    body: "I build agentic systems where LLMs call real functions and finish multi-step jobs: an interview platform where Gemini runs the interview and scores the answers, computer-vision proctoring (gaze tracking, phone detection, extra people in frame), semantic search on Milvus, and document pipelines that turn PDFs into clean JSON. I moved a production agent stack from AutoGen to a leaner custom OpenAI architecture.",
    chips: ["Gemini", "OpenAI", "LangChain", "Milvus", "ChromaDB", "PyTorch", "TensorFlow", "OpenCV", "Hugging Face"],
    proof: "Built Quid-Hire, a proctored AI interview platform, end to end.",
  },
  {
    id: "fs",
    tab: "Full-stack",
    lead: "Backend, frontend and the server they run on.",
    body: "FastAPI and Flask backends with PostgreSQL, React front ends, and deployment on GCP or AWS EC2 behind Nginx on Linux. I have shipped a booking marketplace API, a Manifest V3 browser extension that classifies and routes email with prompt rules, and websites that work on a phone first. This site is React 19, TypeScript, Tailwind CSS and three.js.",
    chips: ["React", "TypeScript", "FastAPI", "Flask", "Node.js", "PostgreSQL", "Nginx", "GCP", "AWS EC2"],
    proof: "Shipped React 19 and FastAPI to production at Quiddity.",
  },
  {
    id: "fl",
    tab: "Freelancer",
    lead: "Clear scope, fixed price, code you own.",
    body: "Tell me the problem in plain words. I reply with a written scope and a fixed quote, send short progress updates while I build, and hand over the source code with a run guide and one round of fixes. I use AI coding tools to move fast, and I test every deliverable myself before you see it.",
    chips: ["Fixed quotes", "Written scope", "Weekly updates", "Source code handover", "One free fix round"],
    proof: "Public, working code on GitHub you can read before you hire.",
  },
];

export type Cat = "ai" | "data" | "web" | "oss";
export const FILTERS: { id: "all" | Cat; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI" },
  { id: "data", label: "Data" },
  { id: "web", label: "Web" },
  { id: "oss", label: "Open source" },
];

export type Project = {
  title: string;
  cats: Cat[];
  summary: string;
  detail: string;
  tags: string[];
  links?: { label: string; href: string }[];
  status?: "private" | "progress";
  wide?: boolean;
};

export const PROJECTS: Project[] = [
  {
    title: "Quid-Hire",
    cats: ["ai", "web"],
    summary: "A proctored interview platform where an AI runs the interview.",
    detail: "React and FastAPI app on GCP. Gemini agents ask questions and evaluate answers; TensorFlow and OpenCV models watch for gaze shifts, phones and extra people in frame. PostgreSQL behind Nginx.",
    tags: ["React", "FastAPI", "Gemini", "OpenCV", "GCP"],
    status: "private",
  },
  {
    title: "API Sunset Tracker and migration scanners",
    cats: ["oss", "data"],
    summary: "Dated API shutdowns, each checked on the vendor's own page, with free scanners.",
    detail: "A public tracker of upcoming shutdowns (OpenAI models, Google Custom Search, Shopify ScriptTags, Microsoft Ads SOAP, Exchange EWS, Apple Ads v5, HubSpot legacy APIs) plus ten read-only Python scanners that find the affected code in your repo.",
    tags: ["Python", "Static site", "Open source"],
    links: [
      { label: "Open the tracker", href: "https://prajwalsaggurthi.github.io/api-sunset-tracker/" },
      { label: "Scanners on GitHub", href: "https://github.com/PrajwalSaggurthi?tab=repositories" },
    ],
    wide: true,
  },
  {
    title: "Agentic AI platform migration",
    cats: ["ai"],
    summary: "Moved production agents from AutoGen to a custom OpenAI architecture.",
    detail: "LLM agents that call functions and finish multi-step tasks, with FastAPI services, Milvus semantic retrieval and a NumPy fuzzy-matching layer that improved entity identification.",
    tags: ["OpenAI", "FastAPI", "Milvus", "NumPy"],
    status: "private",
  },
  {
    title: "Scrape-to-warehouse pipelines",
    cats: ["data"],
    summary: "Web data collected, cleaned and loaded into Snowflake for AI models.",
    detail: "Python scrapers (BeautifulSoup, Selenium) feeding ELT in Snowflake, producing clean tables for analytics and downstream models. Deployed on AWS EC2 with Nginx.",
    tags: ["Python", "Selenium", "Snowflake", "AWS"],
    status: "private",
  },
  {
    title: "Receipts",
    cats: ["ai", "oss"],
    summary: "A token due-diligence agent where every number links to its source.",
    detail: "Runs eight risk checks on a Solana token from public data. Missing data is marked unknown, never guessed. Built for a hackathon.",
    tags: ["Python", "FastAPI", "pytest"],
    links: [{ label: "View on GitHub", href: "https://github.com/PrajwalSaggurthi/receipts-solana" }],
  },
  {
    title: "SwapGuard",
    cats: ["oss"],
    summary: "A read-only pre-trade check that says allow, warn or block, with evidence.",
    detail: "Compares a swap quote with a fair reference price and on-chain token facts. Never signs transactions or asks for keys. Built for a hackathon.",
    tags: ["Python", "FastAPI", "REST APIs"],
    links: [{ label: "View on GitHub", href: "https://github.com/PrajwalSaggurthi/swapguard-solana" }],
  },
  {
    title: "AI email router extension",
    cats: ["ai", "web"],
    summary: "A browser extension that sorts email with rules you write in plain language.",
    detail: "Manifest V3 extension in JavaScript. Users define prompt rules; an agent classifies each email and routes it.",
    tags: ["JavaScript", "Chrome extension", "LLMs"],
    status: "private",
  },
  {
    title: "Medical report PDF to JSON",
    cats: ["ai", "oss"],
    summary: "Turns medical report PDFs into structured JSON with generative AI.",
    detail: "Extracts fields from messy PDFs into a fixed schema so the data can go straight into a database.",
    tags: ["Python", "GenAI", "PDF"],
    links: [{ label: "View on GitHub", href: "https://github.com/PrajwalSaggurthi/med_report_pdf_to_json_using_genai" }],
  },
  {
    title: "Local agentic PDF summariser",
    cats: ["ai", "oss"],
    summary: "Summarises PDFs with an agent that runs on your own machine.",
    detail: "A local-first summariser, so documents never leave the computer.",
    tags: ["Python", "Local LLM"],
    links: [{ label: "View on GitHub", href: "https://github.com/PrajwalSaggurthi/pdf_summeriser_local_agentic_ai" }],
  },
  {
    title: "Small-business website demos",
    cats: ["web", "oss"],
    summary: "Mobile-first sites for a clinic, a restaurant and a coaching centre.",
    detail: "Concept sites for fictional businesses, built to show layout, speed and phone-first design.",
    tags: ["HTML", "CSS", "JavaScript"],
    links: [{ label: "View on GitHub", href: "https://github.com/PrajwalSaggurthi/local-business-demos" }],
  },
  {
    title: "Long Tail Daily",
    cats: ["data", "oss"],
    summary: "One command builds a daily market brief as HTML, Markdown and JSON.",
    detail: "Pulls movers, new pools and on-chain red flags into a static report. A small example of data-to-report automation.",
    tags: ["Python", "Automation"],
    links: [{ label: "View on GitHub", href: "https://github.com/PrajwalSaggurthi/longtail-daily-solana" }],
  },
  {
    title: "Video translation pipeline",
    cats: ["ai"],
    summary: "Translating video with voice cloning and lip sync.",
    detail: "A proof of concept I'm building now: speech to text, translation, a cloned voice, then lips matched to the new audio.",
    tags: ["PyTorch", "Speech", "Computer vision"],
    status: "progress",
  },
];

export type ServiceIcon = "chat" | "flow" | "loop" | "app" | "clock" | "shield";
export const SERVICES: { title: string; body: string; icon: ServiceIcon; large?: boolean }[] = [
  { title: "AI agents and chatbots", icon: "chat", large: true, body: "Assistants that answer from your documents with sources, or agents that take actions through your APIs. FastAPI backend and a simple chat interface." },
  { title: "Data pipelines", icon: "flow", large: true, body: "Airflow DAGs, Snowflake or PostgreSQL models, scheduled loads, backfills and alerts when something breaks." },
  { title: "Automation and scraping", icon: "loop", body: "Scripts that remove repetitive work: reports, data cleanup, API-to-API sync, and scrapers for sites that allow it." },
  { title: "Full-stack web apps", icon: "app", body: "React front end, FastAPI backend, PostgreSQL, deployed on your cloud with a run guide." },
  { title: "API migrations", icon: "clock", body: "Moving your code off APIs that vendors are shutting down, before the date, with tests that prove nothing broke." },
  { title: "Security check for AI-built apps", icon: "shield", body: "A review of apps built with AI tools: exposed keys, open database rules, missing auth checks, with a fix list ranked by risk." },
];

export const STEPS = [
  { title: "Brief", body: "You describe the problem. I ask the questions that change the price." },
  { title: "Fixed quote", body: "A written scope, a price and a date. Nothing starts until you agree." },
  { title: "Build", body: "Short updates as I go, and a working preview as early as possible." },
  { title: "Handover", body: "Source code, a run guide, and one round of fixes after delivery." },
];

export const EXPERIENCE = [
  { date: "Jun 2026 to now", role: "Data Engineer", org: "Infinite Computer Solutions", body: "Airflow and Snowflake pipelines, PySpark on Kubernetes, ML training and batch scoring, data migrations.", current: true },
  { date: "Nov 2025 to Jun 2026", role: "AI Developer", org: "Quiddity Software Solutions", body: "Built Quid-Hire, an AI-run proctored interview platform; Gemini agents, computer vision, React, FastAPI, GCP." },
  { date: "Feb 2024 to Nov 2025", role: "Python / AI Developer", org: "Spiderweb Technologies", body: "Agentic AI on a custom OpenAI architecture, scraping pipelines into Snowflake, FastAPI with Milvus, AWS." },
  { date: "Jun 2023 to Sep 2023", role: "Full-stack Intern", org: "Inflexial Software Solutions", body: "Hostel booking marketplace with a FastAPI REST backend." },
  { date: "Aug 2022 to Nov 2022", role: "Data Science Intern", org: "Codegnan IT Solutions", body: "Time-series model forecasting petrol prices." },
  { date: "2020 to 2024", role: "B.Tech, Information Technology", org: "Chaitanya Bharathi Institute of Technology, Hyderabad", body: "Electives in AI/ML, full-stack development and data science." },
];

export const STACK: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "SQL"] },
  { group: "Data", items: ["Apache Airflow", "Snowflake", "PySpark", "Kubernetes", "MySQL", "PostgreSQL"] },
  { group: "AI and ML", items: ["Gemini", "OpenAI", "LangChain", "Hugging Face", "PyTorch", "TensorFlow", "OpenCV", "XGBoost", "LightGBM"] },
  { group: "Retrieval", items: ["Milvus", "ChromaDB"] },
  { group: "Backend", items: ["FastAPI", "Flask", "Node.js"] },
  { group: "Frontend", items: ["React", "Tailwind CSS", "three.js", "HTML", "CSS"] },
  { group: "Cloud and ops", items: ["GCP", "AWS EC2", "Linux", "Nginx"] },
  { group: "Scraping", items: ["BeautifulSoup", "Scrapy", "Selenium"] },
];

export const MARQUEE = ["Python", "Apache Airflow", "Snowflake", "PySpark", "Kubernetes", "Gemini", "OpenAI", "LangChain", "FastAPI", "React", "PostgreSQL", "Milvus", "PyTorch", "OpenCV", "GCP", "AWS"];

export const FAQ = [
  { q: "Do you work with clients outside India?", a: "Yes. Most of my freelance work is remote. I'm on IST and keep a few overlap hours for calls in Europe and US mornings." },
  { q: "How do you use AI tools?", a: "They help me write code faster. I read, run and test everything before it reaches you, and I can explain every line." },
  { q: "Who owns the code?", a: "You do, once the project is paid. You get the full source and the instructions to run it." },
  { q: "Can you sign an NDA?", a: "Yes." },
  { q: "What does a small project cost?", a: "It depends on scope, so I quote a fixed price after reading your brief. Small scripts and fixes are often a few days of work." },
];
