-- Course line-up by age group, phase 1: give every live course a tight age
-- range and fix the outlines that were placeholders or copied.
--
--   * Junior Web Creator: ages 10-12 (was 8-12).
--   * Generative AI Mastery (ages 8-20) splits in two: the existing course
--     becomes AI Explorers (8-12), and a new AI Builders course covers 13-17.
--   * Frontend Developer: ages 16+, beginner level, a real frontend outline.
--   * Frontend Architect becomes Full-Stack Developer (16+). Its outline takes
--     over the database work Data Management covered.
--   * Data Science Intro: ages 18+.
--   * Data Management leaves the catalogue (it showed under Kids but taught
--     Prisma, and its description was copied from Junior Web Creator).
--
-- Course ids never change, so enrolments, cohorts and orders keep working.
-- Changing a slug leaves a redirect from the old address (see
-- 20261106000000_course_slugs.sql).
--
-- An outline is only replaced while the course has no lesson content,
-- learner progress (quizzes live in lesson blocks) or class sessions tied to its lessons;
-- otherwise it is left alone and a notice says so, so admins' work is never
-- lost. Safe to re-run.

create or replace function pg_temp.replace_outline(p_course text, p_outline jsonb)
returns void
language plpgsql
as $$
declare
  m jsonb;
  m_pos integer := 0;
  new_module uuid;
begin
  if not exists (select 1 from public.courses where id = p_course) then
    raise notice 'replace_outline: no course %, skipped', p_course;
    return;
  end if;

  if exists (
    select 1
    from public.lessons l
    join public.course_modules cm on cm.id = l.module_id
    where cm.course_id = p_course
      and (
        l.content is not null or l.video_url is not null or l.file_path is not null
        or exists (select 1 from public.lesson_blocks b where b.lesson_id = l.id)
        or exists (select 1 from public.lesson_progress p where p.lesson_id = l.id)
        or exists (select 1 from public.class_sessions s where s.lesson_id = l.id)
      )
  ) then
    raise notice 'replace_outline: % has lesson content or learner activity, outline kept', p_course;
    return;
  end if;

  delete from public.course_modules where course_id = p_course;

  for m in select * from jsonb_array_elements(p_outline) loop
    m_pos := m_pos + 1;
    insert into public.course_modules (course_id, title, position)
    values (p_course, m ->> 'module', m_pos)
    returning id into new_module;

    insert into public.lessons (module_id, title, position)
    select new_module, t.title, t.ord
    from jsonb_array_elements_text(m -> 'lessons') with ordinality as t (title, ord);
  end loop;
end;
$$;

-- Kids, 8-12 ------------------------------------------------------------------

update public.courses
set age = 'Age 10-12', position = 1, updated_at = now()
where id = 'junior-web-creator';

update public.courses
set title = 'AI Explorers',
    slug = 'ai-explorers',
    age = 'Age 8-12',
    level = 'Beginner',
    duration = '10 Weeks',
    position = 2,
    description = 'A fun, safe first look at AI. Kids learn how AI works and use it to make stories, art and their own chatbot. No coding needed.',
    full_description = 'AI Explorers shows children aged 8 to 12 what artificial intelligence is and how to use it wisely. A tutor guides every step with kid-safe tools as learners discover how AI learns, practise giving it clear instructions and learn to spot when it gets things wrong. Each module ends with something to show family and friends: an illustrated storybook, AI art and a simple chatbot of their own.',
    updated_at = now()
where id = 'generative-ai-mastery';

select pg_temp.replace_outline('generative-ai-mastery', $json$[
  {"module": "Module 1: Meet AI", "lessons": ["What is artificial intelligence?", "How AI learns from examples", "AI in everyday life"]},
  {"module": "Module 2: Talking to AI", "lessons": ["Giving clear instructions", "When AI gets things wrong", "Staying safe and kind online"]},
  {"module": "Module 3: Stories and Art", "lessons": ["Planning a story with AI", "Making pictures with AI", "Project: my illustrated storybook"]},
  {"module": "Module 4: My First Chatbot", "lessons": ["How chatbots work", "Building a chatbot with no-code tools", "Project: show-and-tell demo day"]}
]$json$::jsonb);

-- Teens, 13-17 ----------------------------------------------------------------

update public.courses set position = 3, updated_at = now() where id = 'game-dev-pro';

insert into public.courses (id, slug, title, description, full_description, age, level, duration, icon, color, bg, position, is_published)
values (
  'ai-builders',
  'ai-builders',
  'AI Builders',
  'Teens learn to use AI well, then code their own AI chatbots and tools with Python and a real AI API.',
  'AI Builders takes teens from using AI to building with it. Learners master prompting, learn how large language models work and where they fail, then write Python to connect to a real AI API. They build a study helper, a custom chatbot and an AI tool of their own design, and learn to use AI honestly at school and online. No coding experience needed: we teach the Python you need.',
  'Age 13-17',
  'Beginner',
  '12 Weeks',
  'sparkles',
  'text-violet-500',
  'bg-violet-500/10',
  4,
  true
)
on conflict (id) do nothing;

insert into public.offerings (course_id, kind, price_usd, price_ngn) values
  ('ai-builders', 'cohort_group', 55, 80000),
  ('ai-builders', 'cohort_1on1', 90, 130000)
on conflict (course_id, kind) do nothing;

-- Only lays out a fresh course; once admins have built lessons it is kept.
select pg_temp.replace_outline('ai-builders', $json$[
  {"module": "Module 1: How AI Works", "lessons": ["Large language models in plain words", "Strengths, limits and bias", "Using AI honestly at school"]},
  {"module": "Module 2: Prompt Skills", "lessons": ["Clear prompts and examples", "Getting structured answers", "Project: an AI study helper"]},
  {"module": "Module 3: Python for AI", "lessons": ["Python basics", "Calling an AI API", "Project: a chatbot you can talk to"]},
  {"module": "Module 4: Build Your AI Tool", "lessons": ["Giving a chatbot a personality and rules", "Adding a simple web page", "Capstone: your own AI tool and demo day"]}
]$json$::jsonb);

-- Adults, 16+ -----------------------------------------------------------------

update public.courses
set age = 'Ages 16+',
    level = 'Beginner',
    position = 5,
    description = 'Go from zero to job-ready frontend developer with HTML, CSS, JavaScript, React and Next.js, and three live portfolio projects.',
    full_description = 'A career course for older teens and adults who want to work as frontend developers or build their own products. You start with the building blocks of every website, then move on to JavaScript, React and Next.js, the tools companies hire for. Every module ends with a real project your tutor reviews. You finish with three live portfolio sites, a GitHub profile and help getting ready for interviews.',
    updated_at = now()
where id = 'frontend-beginner';

select pg_temp.replace_outline('frontend-beginner', $json$[
  {"module": "Module 1: Web Foundations", "lessons": ["How websites work", "HTML structure", "CSS layouts with Flexbox and Grid", "Project: a personal profile page"]},
  {"module": "Module 2: Responsive Design and Tools", "lessons": ["Mobile-first responsive design", "Git and GitHub", "Accessibility basics", "Project: a business landing page, live online"]},
  {"module": "Module 3: JavaScript Essentials", "lessons": ["Variables, functions and arrays", "The DOM and events", "Getting data from APIs", "Project: a live weather app"]},
  {"module": "Module 4: React", "lessons": ["Components and props", "State and hooks", "Forms and lists", "Project: a task manager app"]},
  {"module": "Module 5: Next.js", "lessons": ["Pages and routing", "Server and client components", "Fetching data and SEO", "Project: a multi-page portfolio site"]},
  {"module": "Module 6: Job-Ready Portfolio", "lessons": ["Testing and debugging", "Speed and deploying on Vercel", "CV, LinkedIn and GitHub review", "Capstone and demo day"]}
]$json$::jsonb);

update public.courses
set title = 'Full-Stack Developer',
    slug = 'full-stack-developer',
    age = 'Ages 16+',
    level = 'Intermediate',
    position = 6,
    description = 'Build complete web apps with Next.js, a database, sign-in and Paystack or Flutterwave payments, and launch a real business app.',
    full_description = 'For learners who know the basics of HTML, CSS and JavaScript, or who have finished Frontend Developer. You build the whole app: the screens people use, the server behind them, the database and the payments. The capstone is a real business app, such as a shop or a booking system, live on the internet and ready for your portfolio or your first client.',
    updated_at = now()
where id = 'frontend-advanced';

select pg_temp.replace_outline('frontend-advanced', $json$[
  {"module": "Module 1: Modern JavaScript and TypeScript", "lessons": ["TypeScript essentials", "Async code and APIs", "Project setup and tools", "Project: a typed API client"]},
  {"module": "Module 2: Next.js App Router", "lessons": ["Layouts and routing", "Server actions and forms", "Checking input and handling errors", "Project: a notes app"]},
  {"module": "Module 3: Databases with Prisma", "lessons": ["Designing tables and relations", "Postgres with Prisma", "Creating, reading, updating and deleting data", "Project: an inventory tracker"]},
  {"module": "Module 4: Sign-in and Security", "lessons": ["Sign-up, sign-in and sessions", "Roles and permissions", "Keeping apps secure", "Project: a members-only dashboard"]},
  {"module": "Module 5: Payments", "lessons": ["How online payments work", "Paystack and Flutterwave checkout", "Webhooks and receipts", "Project: a shop with a working test checkout"]},
  {"module": "Module 6: Launch", "lessons": ["Testing", "Deploying with a hosted database", "Monitoring and fixing bugs", "Capstone: a real business app and demo day"]}
]$json$::jsonb);

update public.courses
set age = 'Ages 18+', position = 7, updated_at = now()
where id = 'data-science-intro';

-- Data Management (added in Admin, so its id may differ from its address).
update public.courses
set is_published = false, updated_at = now()
where id = 'data-management' or slug = 'data-management';
