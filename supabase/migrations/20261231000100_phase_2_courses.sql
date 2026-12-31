-- Course line-up, phase 2: three new courses.
--
--   * Python for Teens (13-17): the core teen course, ahead of Game Dev Pro.
--   * Data Analyst (18+): Excel, SQL, Power BI and Python, three dashboards.
--   * AI Automation for Work (18+): AI assistants and automated workflows,
--     no coding needed.
--
-- Every module ends with a project and each course ends with a capstone shown
-- at a demo day. Prices are monthly, like the other courses. New courses are
-- only inserted if missing, and an outline is only laid out while the course
-- has no lesson content or learner activity, so later admin edits are kept.
-- Safe to re-run.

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

insert into public.courses (id, slug, title, description, full_description, age, level, duration, icon, color, bg, position, is_published)
values
  (
    'python-for-teens',
    'python-for-teens',
    'Python for Teens',
    'Learn Python, the language used everywhere from apps to AI, by building games, quiz apps and bots. It also helps with school Computer Science.',
    'Python for Teens is the best first coding course for ages 13 to 17. Teens learn to think like programmers and build something real every two weeks: a text adventure, a guessing game, a quiz app with a scoreboard, a grades tracker and a bot that fetches live data from the internet. The course covers the programming skills in school Computer Science (WAEC, IGCSE and GCSE) and practises exam-style problems. It leads on to Game Dev Pro, AI Builders and data courses. No coding experience needed.',
    'Age 13-17',
    'Beginner',
    '16 Weeks',
    'code',
    'text-secondary-500',
    'bg-secondary-500/10',
    3,
    true
  ),
  (
    'data-analyst',
    'data-analyst',
    'Data Analyst',
    'Get job-ready as a data analyst with Excel, SQL, Power BI and Python, and finish with a portfolio of three real dashboards.',
    'Data analysts help businesses make better decisions, and almost every company needs them. This career course takes complete beginners through the tools employers ask for: Excel, SQL, Power BI and Python. You work with real business data from the first week, and every module ends with a project your tutor reviews. You finish with three portfolio dashboards, a polished CV and LinkedIn profile, and practice with interview questions and test tasks.',
    'Ages 18+',
    'Beginner',
    '16 Weeks',
    'chart',
    'text-accent-600',
    'bg-accent-600/10',
    8,
    true
  ),
  (
    'ai-automation-for-work',
    'ai-automation-for-work',
    'AI Automation for Work',
    'Save hours every week. Build AI assistants and automated workflows for your job or business, with no coding needed.',
    'AI Automation for Work is for professionals, freelancers and business owners who want AI to do real work, not just answer questions. You learn to get dependable results from AI, build assistants that know your documents, and connect tools like Gmail, Google Sheets, forms and WhatsApp with Zapier, Make or n8n so routine tasks run by themselves. Every module ends with something you can use at work the next day. The capstone is automating a real process in your own job or business. No coding needed.',
    'Ages 18+',
    'Beginner',
    '10 Weeks',
    'workflow',
    'text-violet-500',
    'bg-violet-500/10',
    10,
    true
  )
on conflict (id) do nothing;

insert into public.offerings (course_id, kind, price_usd, price_ngn) values
  ('python-for-teens', 'cohort_group', 60, 90000),
  ('python-for-teens', 'cohort_1on1', 100, 150000),
  ('data-analyst', 'cohort_group', 75, 100000),
  ('data-analyst', 'cohort_1on1', 120, 180000),
  ('ai-automation-for-work', 'cohort_group', 75, 100000),
  ('ai-automation-for-work', 'cohort_1on1', 120, 180000)
on conflict (course_id, kind) do nothing;

select pg_temp.replace_outline('python-for-teens', $json$[
  {"module": "Module 1: Getting Started with Python", "lessons": ["How programs work", "Your first Python program", "Variables and input", "Project: a get-to-know-me program"]},
  {"module": "Module 2: Making Decisions", "lessons": ["True and false", "if, elif and else", "Project: a choose-your-own-adventure story"]},
  {"module": "Module 3: Loops", "lessons": ["for and while loops", "Random numbers", "Project: a number-guessing game"]},
  {"module": "Module 4: Lists and Dictionaries", "lessons": ["Storing lots of data", "Looping through data", "Project: a quiz app with a scoreboard"]},
  {"module": "Module 5: Functions", "lessons": ["Writing your own functions", "Breaking big problems into small ones", "Project: a calculator toolkit"]},
  {"module": "Module 6: Files and Data", "lessons": ["Reading and writing files", "Working with spreadsheet (CSV) data", "Project: a homework and grades tracker"]},
  {"module": "Module 7: Automation and the Internet", "lessons": ["Automating boring tasks", "Getting live data from the internet", "Project: a weather and news bot"]},
  {"module": "Module 8: Capstone", "lessons": ["Planning your own app", "Testing and fixing bugs", "Exam-style problem solving (WAEC, IGCSE, GCSE)", "Capstone and demo day"]}
]$json$::jsonb);

select pg_temp.replace_outline('data-analyst', $json$[
  {"module": "Module 1: Thinking Like an Analyst", "lessons": ["What data analysts do", "Asking the right business questions", "Types of data", "Project: plan an analysis for a real business"]},
  {"module": "Module 2: Excel Essentials", "lessons": ["Cleaning messy data", "Formulas and lookups", "Pivot tables", "Project: a sales report in Excel"]},
  {"module": "Module 3: Excel Dashboards", "lessons": ["Charts that tell a story", "Interactive dashboards", "Project: dashboard 1, a small business sales dashboard"]},
  {"module": "Module 4: SQL Foundations", "lessons": ["Databases and tables", "Filtering and sorting data", "Grouping and totals", "Project: answer 10 business questions with SQL"]},
  {"module": "Module 5: SQL for Analysis", "lessons": ["Joining tables", "Subqueries and CTEs", "Window functions", "Project: a customer analysis in SQL"]},
  {"module": "Module 6: Power BI", "lessons": ["Loading and shaping data with Power Query", "Data models and DAX basics", "Building reports", "Project: dashboard 2, a Power BI performance report"]},
  {"module": "Module 7: Python for Analysts", "lessons": ["Python and Jupyter basics", "Cleaning and summarising data with pandas", "Charts with Python", "Project: analyse a public dataset with pandas"]},
  {"module": "Module 8: Job-Ready Analyst", "lessons": ["Presenting findings to managers", "Portfolio, CV and LinkedIn review", "Mock interviews and test tasks", "Capstone: dashboard 3 and demo day"]}
]$json$::jsonb);

select pg_temp.replace_outline('ai-automation-for-work', $json$[
  {"module": "Module 1: AI at Work", "lessons": ["What today's AI can and can't do", "Choosing the right AI tool", "Using AI safely with company data", "Project: map the tasks AI could take off your desk"]},
  {"module": "Module 2: Prompting for Results", "lessons": ["Prompts that get usable work", "Templates for emails, reports and proposals", "Checking AI's facts", "Project: your personal prompt library"]},
  {"module": "Module 3: AI Assistants", "lessons": ["Custom assistants that follow your rules", "Giving an assistant your documents", "Project: a customer service or HR assistant"]},
  {"module": "Module 4: Automating Workflows", "lessons": ["How Zapier, Make and n8n work", "Triggers, actions and filters", "Connecting Gmail, Google Sheets, forms and WhatsApp", "Project: an automated lead or invoice workflow"]},
  {"module": "Module 5: AI Inside Automations", "lessons": ["Adding AI steps to a workflow", "Summarising, sorting and drafting automatically", "Simple AI agents", "Project: an inbox or report that runs itself"]},
  {"module": "Module 6: Rolling It Out", "lessons": ["Measuring time and money saved", "Costs, privacy and keeping a person in charge", "Capstone: automate a real process at your work or business", "Demo day"]}
]$json$::jsonb);

-- Site order: Python for Teens leads the teen courses; Data Analyst comes
-- before Data Science, its follow-on; AI Automation for Work closes the list.
update public.courses set position = 4, updated_at = now() where id = 'game-dev-pro';
update public.courses set position = 5, updated_at = now() where id = 'ai-builders';
update public.courses set position = 6, updated_at = now() where id = 'frontend-beginner';
update public.courses set position = 7, updated_at = now() where id = 'frontend-advanced';
update public.courses set position = 9, updated_at = now() where id = 'data-science-intro';
