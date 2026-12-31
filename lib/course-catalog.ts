import type { Course } from "./course-types";

// The original hand-maintained catalogue. The database (see
// supabase/migrations/*_seed_courses.sql, generated from this file by
// scripts/generate-course-seed.mjs) is now the source of truth; this copy is
// the fallback lib/courses.ts serves when Supabase is unreachable or not yet
// migrated, so the marketing site never renders an empty catalogue.
// In site order: kids, then teens, then adults. `slug` is only set where the
// web address differs from the id.
const CATALOGUE: (Omit<Course, "slug"> & { slug?: string })[] = [
  {
    id: "junior-web-creator",
    title: "Junior Web Creator",
    age: "Age 10-12",
    description:
      "Master HTML, CSS, and basic JavaScript by building interactive websites and mini-games.",
    icon: "globe",
    color: "text-accent-500",
    bg: "bg-accent-500/10",
    fullDescription:
      "Our Junior Web Creator course is designed specifically for young minds to explore the world of web development. We move beyond theory, focusing on visual learning and immediate results. Students will learn how to structure content with HTML, style it with CSS, and add interactive elements with JavaScript.",
    curriculum: [
      {
        module: "Module 1: Web Foundation",
        lessons: [
          "How the Internet works",
          "Introduction to HTML tags",
          "Building your first page",
        ],
      },
      {
        module: "Module 2: Creative Styling",
        lessons: [
          "Colors and Layouts with CSS",
          "Working with Images",
          "Responsive Design Basics",
        ],
      },
      {
        module: "Module 3: Interaction",
        lessons: [
          "Intro to JavaScript",
          "Button clicks and Alerts",
          "Small Games",
        ],
      },
    ],
    duration: "24 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 50, ngn: 75000 },
    },
  },
  {
    id: "generative-ai-mastery",
    slug: "ai-explorers",
    title: "AI Explorers",
    age: "Age 8-12",
    description:
      "A fun, safe first look at AI. Kids learn how AI works and use it to make stories, art and their own chatbot. No coding needed.",
    icon: "sparkles",
    color: "text-violet-500",
    bg: "bg-violet-500/10",
    fullDescription:
      "AI Explorers shows children aged 8 to 12 what artificial intelligence is and how to use it wisely. A tutor guides every step with kid-safe tools as learners discover how AI learns, practise giving it clear instructions and learn to spot when it gets things wrong. Each module ends with something to show family and friends: an illustrated storybook, AI art and a simple chatbot of their own.",
    curriculum: [
      {
        module: "Module 1: Meet AI",
        lessons: [
          "What is artificial intelligence?",
          "How AI learns from examples",
          "AI in everyday life",
        ],
      },
      {
        module: "Module 2: Talking to AI",
        lessons: [
          "Giving clear instructions",
          "When AI gets things wrong",
          "Staying safe and kind online",
        ],
      },
      {
        module: "Module 3: Stories and Art",
        lessons: [
          "Planning a story with AI",
          "Making pictures with AI",
          "Project: my illustrated storybook",
        ],
      },
      {
        module: "Module 4: My First Chatbot",
        lessons: [
          "How chatbots work",
          "Building a chatbot with no-code tools",
          "Project: show-and-tell demo day",
        ],
      },
    ],
    duration: "10 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 55, ngn: 80000 },
    },
  },
  {
    id: "game-dev-pro",
    title: "Game Dev Pro",
    age: "Age 13-17",
    description:
      "Dive into logic and physics using Python and JavaScript to create your own playable games.",
    icon: "gamepad",
    color: "text-secondary-500",
    bg: "bg-secondary-500/10",
    fullDescription:
      "Game Dev Pro takes teenagers on a journey through the mechanics of game creation. From character movement to complex physics systems, students will use professional tools and languages to bring their ideas to life.",
    curriculum: [
      {
        module: "Module 1: Game Logic",
        lessons: [
          "Variables and Loops in Game Dev",
          "Collision Detection",
          "Score Systems",
        ],
      },
      {
        module: "Module 2: Graphics & Assets",
        lessons: ["Sprites and Animations", "Sound Effects", "Level Design"],
      },
      {
        module: "Module 3: Project Phase",
        lessons: [
          "Building a Platformer",
          "Multiplayer Basics",
          "Publishing Your Game",
        ],
      },
    ],
    duration: "16 Weeks",
    level: "Intermediate",
    price: {
      group: { usd: 60, ngn: 90000 },
    },
  },
  {
    id: "ai-builders",
    title: "AI Builders",
    age: "Age 13-17",
    description:
      "Teens learn to use AI well, then code their own AI chatbots and tools with Python and a real AI API.",
    icon: "sparkles",
    color: "text-violet-500",
    bg: "bg-violet-500/10",
    fullDescription:
      "AI Builders takes teens from using AI to building with it. Learners master prompting, learn how large language models work and where they fail, then write Python to connect to a real AI API. They build a study helper, a custom chatbot and an AI tool of their own design, and learn to use AI honestly at school and online. No coding experience needed: we teach the Python you need.",
    curriculum: [
      {
        module: "Module 1: How AI Works",
        lessons: [
          "Large language models in plain words",
          "Strengths, limits and bias",
          "Using AI honestly at school",
        ],
      },
      {
        module: "Module 2: Prompt Skills",
        lessons: [
          "Clear prompts and examples",
          "Getting structured answers",
          "Project: an AI study helper",
        ],
      },
      {
        module: "Module 3: Python for AI",
        lessons: [
          "Python basics",
          "Calling an AI API",
          "Project: a chatbot you can talk to",
        ],
      },
      {
        module: "Module 4: Build Your AI Tool",
        lessons: [
          "Giving a chatbot a personality and rules",
          "Adding a simple web page",
          "Capstone: your own AI tool and demo day",
        ],
      },
    ],
    duration: "12 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 55, ngn: 80000 },
    },
  },
  {
    id: "frontend-beginner",
    title: "Frontend Developer",
    age: "Ages 16+",
    description:
      "A fun, safe first look at AI. Kids learn how AI works and use it to make stories, art and their own chatbot. No coding needed.",
    icon: "layout",
    color: "text-primary-500",
    bg: "bg-primary-500/10",
    fullDescription:
      "AI Explorers shows children aged 8 to 12 what artificial intelligence is and how to use it wisely. A tutor guides every step with kid-safe tools as learners discover how AI learns, practise giving it clear instructions and learn to spot when it gets things wrong. Each module ends with something to show family and friends: an illustrated storybook, AI art and a simple chatbot of their own.",
    curriculum: [
      {
        module: "Module 1: Web Foundations",
        lessons: [
          "How websites work",
          "HTML structure",
          "CSS layouts with Flexbox and Grid",
          "Project: a personal profile page",
        ],
      },
      {
        module: "Module 2: Responsive Design and Tools",
        lessons: [
          "Mobile-first responsive design",
          "Git and GitHub",
          "Accessibility basics",
          "Project: a business landing page, live online",
        ],
      },
      {
        module: "Module 3: JavaScript Essentials",
        lessons: [
          "Variables, functions and arrays",
          "The DOM and events",
          "Getting data from APIs",
          "Project: a live weather app",
        ],
      },
      {
        module: "Module 4: React",
        lessons: [
          "Components and props",
          "State and hooks",
          "Forms and lists",
          "Project: a task manager app",
        ],
      },
      {
        module: "Module 5: Next.js",
        lessons: [
          "Pages and routing",
          "Server and client components",
          "Fetching data and SEO",
          "Project: a multi-page portfolio site",
        ],
      },
      {
        module: "Module 6: Job-Ready Portfolio",
        lessons: [
          "Testing and debugging",
          "Speed and deploying on Vercel",
          "CV, LinkedIn and GitHub review",
          "Capstone and demo day",
        ],
      },
    ],
    duration: "24 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 75, ngn: 100000 },
    },
  },
  {
    id: "frontend-advanced",
    slug: "full-stack-developer",
    title: "Full-Stack Developer",
    age: "Ages 16+",
    description:
      "A fun, safe first look at AI. Kids learn how AI works and use it to make stories, art and their own chatbot. No coding needed.",
    icon: "layout",
    color: "text-primary-500",
    bg: "bg-primary-500/10",
    fullDescription:
      "AI Explorers shows children aged 8 to 12 what artificial intelligence is and how to use it wisely. A tutor guides every step with kid-safe tools as learners discover how AI learns, practise giving it clear instructions and learn to spot when it gets things wrong. Each module ends with something to show family and friends: an illustrated storybook, AI art and a simple chatbot of their own.",
    curriculum: [
      {
        module: "Module 1: Modern JavaScript and TypeScript",
        lessons: [
          "TypeScript essentials",
          "Async code and APIs",
          "Project setup and tools",
          "Project: a typed API client",
        ],
      },
      {
        module: "Module 2: Next.js App Router",
        lessons: [
          "Layouts and routing",
          "Server actions and forms",
          "Checking input and handling errors",
          "Project: a notes app",
        ],
      },
      {
        module: "Module 3: Databases with Prisma",
        lessons: [
          "Designing tables and relations",
          "Postgres with Prisma",
          "Creating, reading, updating and deleting data",
          "Project: an inventory tracker",
        ],
      },
      {
        module: "Module 4: Sign-in and Security",
        lessons: [
          "Sign-up, sign-in and sessions",
          "Roles and permissions",
          "Keeping apps secure",
          "Project: a members-only dashboard",
        ],
      },
      {
        module: "Module 5: Payments",
        lessons: [
          "How online payments work",
          "Paystack and Flutterwave checkout",
          "Webhooks and receipts",
          "Project: a shop with a working test checkout",
        ],
      },
      {
        module: "Module 6: Launch",
        lessons: [
          "Testing",
          "Deploying with a hosted database",
          "Monitoring and fixing bugs",
          "Capstone: a real business app and demo day",
        ],
      },
    ],
    duration: "24 Weeks",
    level: "Intermediate",
    price: {
      group: { usd: 100, ngn: 150000 },
    },
  },
  {
    id: "data-science-intro",
    title: "Data Science Intro",
    age: "Ages 18+",
    description:
      "Understand data visualization and automation with Python. Perfect for curious minds.",
    icon: "database",
    color: "text-accent-600",
    bg: "bg-accent-600/10",
    fullDescription:
      "Learn how to turn raw data into insights. This course introduces Python libraries like Pandas, NumPy, and Matplotlib to help students automate boring tasks and visualize complex information.",
    curriculum: [
      {
        module: "Module 1: Python for Data",
        lessons: [
          "Data Types and Structures",
          "Working with Arrays",
          "Scripting Basics",
        ],
      },
      {
        module: "Module 2: Visualization",
        lessons: [
          "Charts and Graphs",
          "Dashboarding",
          "Storytelling with Data",
        ],
      },
      {
        module: "Module 3: Machine Learning Intro",
        lessons: ["Regression Models", "Classification", "AI Tools for Data"],
      },
    ],
    duration: "12 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 65, ngn: 90000 },
    },
  },
];

// Before the database existed, each course's address was its ID.
export const STATIC_COURSES: Course[] = CATALOGUE.map((course) => ({ ...course, slug: course.slug ?? course.id }));
