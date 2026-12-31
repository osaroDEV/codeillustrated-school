-- Course line-up, phase 3: the last three new courses.
--
--   * Scratch Game Makers (8-10): block coding, the first step before
--     Junior Web Creator, so the youngest learners have a course of their own.
--   * Web & App Builder (13-17): a real website and a phone app, both published.
--   * UI/UX Product Design (16+): Figma, user research and prototypes, ending
--     with a portfolio case study.
--
-- Every module ends with a project and each course ends with a demo day.
-- Prices are monthly, like the other courses. New courses are only inserted
-- if missing, and an outline is only laid out while the course has no lesson
-- content or learner activity, so later admin edits are kept. Safe to re-run.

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
    'scratch-game-makers',
    'scratch-game-makers',
    'Scratch Game Makers',
    'Kids snap code blocks together to make animations, stories and their own games, and publish three games to share with family and friends.',
    'Scratch Game Makers is the perfect first coding course for ages 8 to 10. Using Scratch, the free block-coding tool from MIT, children drag and snap code together, so there is no typing to slow them down. They learn the ideas behind all programming, such as loops, decisions and variables, while making animations, stories and games. A tutor guides every class, and learners finish with three games published on the Scratch website. It leads on to Junior Web Creator. No coding experience needed.',
    'Age 8-10',
    'Beginner',
    '12 Weeks',
    'puzzle',
    'text-secondary-500',
    'bg-secondary-500/10',
    1,
    true
  ),
  (
    'web-and-app-builder',
    'web-and-app-builder',
    'Web & App Builder',
    'Teens build and publish their own website with HTML, CSS and JavaScript, then turn their skills into a real app on their phone.',
    'Web & App Builder takes teens from their first line of HTML to a website live on the internet and an app running on their own phone. They learn HTML, CSS and JavaScript, put their site online with GitHub, then use Expo and React Native, the tools many real apps are built with, to make a phone app. Every module ends with a project, and the capstone is a website and app built for a real need, shown at a demo day. No coding experience needed.',
    'Age 13-17',
    'Beginner',
    '16 Weeks',
    'smartphone',
    'text-accent-500',
    'bg-accent-500/10',
    7,
    true
  ),
  (
    'ui-ux-product-design',
    'ui-ux-product-design',
    'UI/UX Product Design',
    'Learn to design apps and websites people love using Figma, user research and prototypes, and build a portfolio that gets you hired.',
    'Product designers decide how apps and websites look, feel and work. This career course takes complete beginners through the whole design process used by real product teams: understanding users, sketching ideas, designing polished screens in Figma, building clickable prototypes and testing them with real people. Every module ends with a project your tutor reviews. You finish with portfolio case studies, help with your CV and interviews, and the know-how to work alongside developers. No design or coding experience needed.',
    'Ages 16+',
    'Beginner',
    '12 Weeks',
    'pen',
    'text-primary-500',
    'bg-primary-500/10',
    10,
    true
  )
on conflict (id) do nothing;

insert into public.offerings (course_id, kind, price_usd, price_ngn) values
  ('scratch-game-makers', 'cohort_group', 45, 65000),
  ('scratch-game-makers', 'cohort_1on1', 80, 110000),
  ('web-and-app-builder', 'cohort_group', 60, 90000),
  ('web-and-app-builder', 'cohort_1on1', 100, 150000),
  ('ui-ux-product-design', 'cohort_group', 75, 100000),
  ('ui-ux-product-design', 'cohort_1on1', 120, 180000)
on conflict (course_id, kind) do nothing;

select pg_temp.replace_outline('scratch-game-makers', $json$[
  {"module": "Module 1: Meet Scratch", "lessons": ["Finding your way around Scratch", "Sprites, costumes and backdrops", "Making things move", "Project: an animated name"]},
  {"module": "Module 2: Stories in Scratch", "lessons": ["Talking sprites and timing", "Changing scenes", "Project: an animated story"]},
  {"module": "Module 3: Making Games", "lessons": ["Keyboard controls", "Touching and scoring", "Project: game 1, a catch game"]},
  {"module": "Module 4: Smarter Games", "lessons": ["Variables for score and lives", "Timers and levels", "Project: game 2, a maze game"]},
  {"module": "Module 5: Sound and Art", "lessons": ["Drawing your own sprites", "Music and sound effects", "Clones for lots of objects", "Project: remix and improve a game"]},
  {"module": "Module 6: My Big Game", "lessons": ["Planning your own game", "Testing with friends and fixing bugs", "Project: game 3, published on the Scratch website", "Show-and-tell demo day"]}
]$json$::jsonb);

select pg_temp.replace_outline('web-and-app-builder', $json$[
  {"module": "Module 1: How the Web Works", "lessons": ["Websites, browsers and servers", "HTML structure", "Project: a page about your hobby"]},
  {"module": "Module 2: Styling with CSS", "lessons": ["Colours, fonts and spacing", "Flexbox layouts", "Making it work on phones", "Project: a fan site or club page"]},
  {"module": "Module 3: JavaScript Basics", "lessons": ["Variables and functions", "Buttons and events", "Project: a quiz or tip calculator"]},
  {"module": "Module 4: Publishing Your Website", "lessons": ["Git and GitHub", "Putting your site online", "Project: your own website, live online"]},
  {"module": "Module 5: From Website to App", "lessons": ["How phone apps work", "Getting started with Expo and React Native", "Screens and buttons", "Project: a pocket profile app"]},
  {"module": "Module 6: Building Your App", "lessons": ["Lists and saving data", "Using the camera or location", "Project: a to-do or habit app on your phone"]},
  {"module": "Module 7: Capstone", "lessons": ["Planning a website and app for a real need", "Testing with real users", "Capstone and demo day"]}
]$json$::jsonb);

select pg_temp.replace_outline('ui-ux-product-design', $json$[
  {"module": "Module 1: What Product Designers Do", "lessons": ["UX and UI explained", "How design teams work", "Getting started in Figma", "Project: redesign a screen from an app you use"]},
  {"module": "Module 2: Understanding Users", "lessons": ["User interviews", "Personas and user journeys", "Project: research a real problem"]},
  {"module": "Module 3: Ideas and Wireframes", "lessons": ["Sketching ideas", "Organising screens and content", "Wireframes in Figma", "Project: wireframes for a mobile app"]},
  {"module": "Module 4: Visual Design", "lessons": ["Layout, grids and spacing", "Colour, type and accessibility", "Design systems and components", "Project: a polished app design"]},
  {"module": "Module 5: Prototypes and Testing", "lessons": ["Clickable prototypes", "Testing with real users", "Improving from feedback", "Project: a tested prototype"]},
  {"module": "Module 6: Portfolio and Career", "lessons": ["Writing a case study", "Handing designs to developers", "Portfolio, CV and interview practice", "Capstone: a portfolio case study and demo day"]}
]$json$::jsonb);

-- Site order. Kids: Scratch Game Makers (8-10) first. Teens: Web & App
-- Builder after AI Builders. Adults: UI/UX Product Design after Full-Stack.
update public.courses set position = 2, updated_at = now() where id = 'junior-web-creator';
update public.courses set position = 3, updated_at = now() where id = 'generative-ai-mastery';
update public.courses set position = 4, updated_at = now() where id = 'python-for-teens';
update public.courses set position = 5, updated_at = now() where id = 'game-dev-pro';
update public.courses set position = 6, updated_at = now() where id = 'ai-builders';
update public.courses set position = 8, updated_at = now() where id = 'frontend-beginner';
update public.courses set position = 9, updated_at = now() where id = 'frontend-advanced';
update public.courses set position = 11, updated_at = now() where id = 'data-analyst';
update public.courses set position = 12, updated_at = now() where id = 'data-science-intro';
update public.courses set position = 13, updated_at = now() where id = 'ai-automation-for-work';
