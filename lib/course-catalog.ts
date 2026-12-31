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
    id: "scratch-game-makers",
    title: "Scratch Game Makers",
    age: "Age 8-10",
    description:
      "Kids snap code blocks together to make animations, stories and their own games, and publish three games to share with family and friends.",
    icon: "puzzle",
    color: "text-secondary-500",
    bg: "bg-secondary-500/10",
    fullDescription:
      "Scratch Game Makers is the perfect first coding course for ages 8 to 10. Using Scratch, the free block-coding tool from MIT, children drag and snap code together, so there is no typing to slow them down. They learn the ideas behind all programming, such as loops, decisions and variables, while making animations, stories and games. A tutor guides every class, and learners finish with three games published on the Scratch website. It leads on to Junior Web Creator. No coding experience needed.",
    curriculum: [
      {
        module: "Module 1: Meet Scratch",
        lessons: [
          "Finding your way around Scratch",
          "Sprites, costumes and backdrops",
          "Making things move",
          "Project: an animated name",
        ],
      },
      {
        module: "Module 2: Stories in Scratch",
        lessons: [
          "Talking sprites and timing",
          "Changing scenes",
          "Project: an animated story",
        ],
      },
      {
        module: "Module 3: Making Games",
        lessons: [
          "Keyboard controls",
          "Touching and scoring",
          "Project: game 1, a catch game",
        ],
      },
      {
        module: "Module 4: Smarter Games",
        lessons: [
          "Variables for score and lives",
          "Timers and levels",
          "Project: game 2, a maze game",
        ],
      },
      {
        module: "Module 5: Sound and Art",
        lessons: [
          "Drawing your own sprites",
          "Music and sound effects",
          "Clones for lots of objects",
          "Project: remix and improve a game",
        ],
      },
      {
        module: "Module 6: My Big Game",
        lessons: [
          "Planning your own game",
          "Testing with friends and fixing bugs",
          "Project: game 3, published on the Scratch website",
          "Show-and-tell demo day",
        ],
      },
    ],
    duration: "12 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 45, ngn: 65000 },
    },
  },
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
    id: "python-for-teens",
    title: "Python for Teens",
    age: "Age 13-17",
    description:
      "Learn Python, the language used everywhere from apps to AI, by building games, quiz apps and bots. It also helps with school Computer Science.",
    icon: "code",
    color: "text-secondary-500",
    bg: "bg-secondary-500/10",
    fullDescription:
      "Python for Teens is the best first coding course for ages 13 to 17. Teens learn to think like programmers and build something real every two weeks: a text adventure, a guessing game, a quiz app with a scoreboard, a grades tracker and a bot that fetches live data from the internet. The course covers the programming skills in school Computer Science (WAEC, IGCSE and GCSE) and practises exam-style problems. It leads on to Game Dev Pro, AI Builders and data courses. No coding experience needed.",
    curriculum: [
      {
        module: "Module 1: Getting Started with Python",
        lessons: [
          "How programs work",
          "Your first Python program",
          "Variables and input",
          "Project: a get-to-know-me program",
        ],
      },
      {
        module: "Module 2: Making Decisions",
        lessons: [
          "True and false",
          "if, elif and else",
          "Project: a choose-your-own-adventure story",
        ],
      },
      {
        module: "Module 3: Loops",
        lessons: [
          "for and while loops",
          "Random numbers",
          "Project: a number-guessing game",
        ],
      },
      {
        module: "Module 4: Lists and Dictionaries",
        lessons: [
          "Storing lots of data",
          "Looping through data",
          "Project: a quiz app with a scoreboard",
        ],
      },
      {
        module: "Module 5: Functions",
        lessons: [
          "Writing your own functions",
          "Breaking big problems into small ones",
          "Project: a calculator toolkit",
        ],
      },
      {
        module: "Module 6: Files and Data",
        lessons: [
          "Reading and writing files",
          "Working with spreadsheet (CSV) data",
          "Project: a homework and grades tracker",
        ],
      },
      {
        module: "Module 7: Automation and the Internet",
        lessons: [
          "Automating boring tasks",
          "Getting live data from the internet",
          "Project: a weather and news bot",
        ],
      },
      {
        module: "Module 8: Capstone",
        lessons: [
          "Planning your own app",
          "Testing and fixing bugs",
          "Exam-style problem solving (WAEC, IGCSE, GCSE)",
          "Capstone and demo day",
        ],
      },
    ],
    duration: "16 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 60, ngn: 90000 },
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
    id: "web-and-app-builder",
    title: "Web & App Builder",
    age: "Age 13-17",
    description:
      "Teens build and publish their own website with HTML, CSS and JavaScript, then turn their skills into a real app on their phone.",
    icon: "smartphone",
    color: "text-accent-500",
    bg: "bg-accent-500/10",
    fullDescription:
      "Web & App Builder takes teens from their first line of HTML to a website live on the internet and an app running on their own phone. They learn HTML, CSS and JavaScript, put their site online with GitHub, then use Expo and React Native, the tools many real apps are built with, to make a phone app. Every module ends with a project, and the capstone is a website and app built for a real need, shown at a demo day. No coding experience needed.",
    curriculum: [
      {
        module: "Module 1: How the Web Works",
        lessons: [
          "Websites, browsers and servers",
          "HTML structure",
          "Project: a page about your hobby",
        ],
      },
      {
        module: "Module 2: Styling with CSS",
        lessons: [
          "Colours, fonts and spacing",
          "Flexbox layouts",
          "Making it work on phones",
          "Project: a fan site or club page",
        ],
      },
      {
        module: "Module 3: JavaScript Basics",
        lessons: [
          "Variables and functions",
          "Buttons and events",
          "Project: a quiz or tip calculator",
        ],
      },
      {
        module: "Module 4: Publishing Your Website",
        lessons: [
          "Git and GitHub",
          "Putting your site online",
          "Project: your own website, live online",
        ],
      },
      {
        module: "Module 5: From Website to App",
        lessons: [
          "How phone apps work",
          "Getting started with Expo and React Native",
          "Screens and buttons",
          "Project: a pocket profile app",
        ],
      },
      {
        module: "Module 6: Building Your App",
        lessons: [
          "Lists and saving data",
          "Using the camera or location",
          "Project: a to-do or habit app on your phone",
        ],
      },
      {
        module: "Module 7: Capstone",
        lessons: [
          "Planning a website and app for a real need",
          "Testing with real users",
          "Capstone and demo day",
        ],
      },
    ],
    duration: "16 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 60, ngn: 90000 },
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
    id: "ui-ux-product-design",
    title: "UI/UX Product Design",
    age: "Ages 16+",
    description:
      "Learn to design apps and websites people love using Figma, user research and prototypes, and build a portfolio that gets you hired.",
    icon: "pen",
    color: "text-primary-500",
    bg: "bg-primary-500/10",
    fullDescription:
      "Product designers decide how apps and websites look, feel and work. This career course takes complete beginners through the whole design process used by real product teams: understanding users, sketching ideas, designing polished screens in Figma, building clickable prototypes and testing them with real people. Every module ends with a project your tutor reviews. You finish with portfolio case studies, help with your CV and interviews, and the know-how to work alongside developers. No design or coding experience needed.",
    curriculum: [
      {
        module: "Module 1: What Product Designers Do",
        lessons: [
          "UX and UI explained",
          "How design teams work",
          "Getting started in Figma",
          "Project: redesign a screen from an app you use",
        ],
      },
      {
        module: "Module 2: Understanding Users",
        lessons: [
          "User interviews",
          "Personas and user journeys",
          "Project: research a real problem",
        ],
      },
      {
        module: "Module 3: Ideas and Wireframes",
        lessons: [
          "Sketching ideas",
          "Organising screens and content",
          "Wireframes in Figma",
          "Project: wireframes for a mobile app",
        ],
      },
      {
        module: "Module 4: Visual Design",
        lessons: [
          "Layout, grids and spacing",
          "Colour, type and accessibility",
          "Design systems and components",
          "Project: a polished app design",
        ],
      },
      {
        module: "Module 5: Prototypes and Testing",
        lessons: [
          "Clickable prototypes",
          "Testing with real users",
          "Improving from feedback",
          "Project: a tested prototype",
        ],
      },
      {
        module: "Module 6: Portfolio and Career",
        lessons: [
          "Writing a case study",
          "Handing designs to developers",
          "Portfolio, CV and interview practice",
          "Capstone: a portfolio case study and demo day",
        ],
      },
    ],
    duration: "12 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 75, ngn: 100000 },
    },
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    age: "Ages 18+",
    description:
      "Get job-ready as a data analyst with Excel, SQL, Power BI and Python, and finish with a portfolio of three real dashboards.",
    icon: "chart",
    color: "text-accent-600",
    bg: "bg-accent-600/10",
    fullDescription:
      "Data analysts help businesses make better decisions, and almost every company needs them. This career course takes complete beginners through the tools employers ask for: Excel, SQL, Power BI and Python. You work with real business data from the first week, and every module ends with a project your tutor reviews. You finish with three portfolio dashboards, a polished CV and LinkedIn profile, and practice with interview questions and test tasks.",
    curriculum: [
      {
        module: "Module 1: Thinking Like an Analyst",
        lessons: [
          "What data analysts do",
          "Asking the right business questions",
          "Types of data",
          "Project: plan an analysis for a real business",
        ],
      },
      {
        module: "Module 2: Excel Essentials",
        lessons: [
          "Cleaning messy data",
          "Formulas and lookups",
          "Pivot tables",
          "Project: a sales report in Excel",
        ],
      },
      {
        module: "Module 3: Excel Dashboards",
        lessons: [
          "Charts that tell a story",
          "Interactive dashboards",
          "Project: dashboard 1, a small business sales dashboard",
        ],
      },
      {
        module: "Module 4: SQL Foundations",
        lessons: [
          "Databases and tables",
          "Filtering and sorting data",
          "Grouping and totals",
          "Project: answer 10 business questions with SQL",
        ],
      },
      {
        module: "Module 5: SQL for Analysis",
        lessons: [
          "Joining tables",
          "Subqueries and CTEs",
          "Window functions",
          "Project: a customer analysis in SQL",
        ],
      },
      {
        module: "Module 6: Power BI",
        lessons: [
          "Loading and shaping data with Power Query",
          "Data models and DAX basics",
          "Building reports",
          "Project: dashboard 2, a Power BI performance report",
        ],
      },
      {
        module: "Module 7: Python for Analysts",
        lessons: [
          "Python and Jupyter basics",
          "Cleaning and summarising data with pandas",
          "Charts with Python",
          "Project: analyse a public dataset with pandas",
        ],
      },
      {
        module: "Module 8: Job-Ready Analyst",
        lessons: [
          "Presenting findings to managers",
          "Portfolio, CV and LinkedIn review",
          "Mock interviews and test tasks",
          "Capstone: dashboard 3 and demo day",
        ],
      },
    ],
    duration: "16 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 75, ngn: 100000 },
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
  {
    id: "ai-automation-for-work",
    title: "AI Automation for Work",
    age: "Ages 18+",
    description:
      "Save hours every week. Build AI assistants and automated workflows for your job or business, with no coding needed.",
    icon: "workflow",
    color: "text-violet-500",
    bg: "bg-violet-500/10",
    fullDescription:
      "AI Automation for Work is for professionals, freelancers and business owners who want AI to do real work, not just answer questions. You learn to get dependable results from AI, build assistants that know your documents, and connect tools like Gmail, Google Sheets, forms and WhatsApp with Zapier, Make or n8n so routine tasks run by themselves. Every module ends with something you can use at work the next day. The capstone is automating a real process in your own job or business. No coding needed.",
    curriculum: [
      {
        module: "Module 1: AI at Work",
        lessons: [
          "What today's AI can and can't do",
          "Choosing the right AI tool",
          "Using AI safely with company data",
          "Project: map the tasks AI could take off your desk",
        ],
      },
      {
        module: "Module 2: Prompting for Results",
        lessons: [
          "Prompts that get usable work",
          "Templates for emails, reports and proposals",
          "Checking AI's facts",
          "Project: your personal prompt library",
        ],
      },
      {
        module: "Module 3: AI Assistants",
        lessons: [
          "Custom assistants that follow your rules",
          "Giving an assistant your documents",
          "Project: a customer service or HR assistant",
        ],
      },
      {
        module: "Module 4: Automating Workflows",
        lessons: [
          "How Zapier, Make and n8n work",
          "Triggers, actions and filters",
          "Connecting Gmail, Google Sheets, forms and WhatsApp",
          "Project: an automated lead or invoice workflow",
        ],
      },
      {
        module: "Module 5: AI Inside Automations",
        lessons: [
          "Adding AI steps to a workflow",
          "Summarising, sorting and drafting automatically",
          "Simple AI agents",
          "Project: an inbox or report that runs itself",
        ],
      },
      {
        module: "Module 6: Rolling It Out",
        lessons: [
          "Measuring time and money saved",
          "Costs, privacy and keeping a person in charge",
          "Capstone: automate a real process at your work or business",
          "Demo day",
        ],
      },
    ],
    duration: "10 Weeks",
    level: "Beginner",
    price: {
      group: { usd: 75, ngn: 100000 },
    },
  },
];

// Before the database existed, each course's address was its ID.
export const STATIC_COURSES: Course[] = CATALOGUE.map((course) => ({ ...course, slug: course.slug ?? course.id }));
