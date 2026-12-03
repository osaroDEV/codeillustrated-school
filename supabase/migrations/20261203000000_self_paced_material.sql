-- Lesson material (the blocks) is the self-paced course. Group-class learners
-- see only a teaser of it (lib/lesson-access.ts materialAccess), so the
-- quizzes and projects inside it can't be part of their completion rule.

-- ─── Who is a self-paced subscriber ───
-- An enrolment from a subscription on a self_paced offering, as in
-- 20261111000000_self_paced.sql and lib/lessons.ts courseSeat.
create or replace function public.is_self_paced(p_user_id uuid, p_course_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.subscriptions s on s.id = e.subscription_id
    join public.offerings o on o.id = s.offering_id
    where e.user_id = p_user_id
      and e.course_id = p_course_id
      and e.source = 'subscription'
      and o.kind = 'self_paced'
  );
$$;

revoke all on function public.is_self_paced(uuid, text) from public, anon, authenticated;
grant execute on function public.is_self_paced(uuid, text) to service_role;

-- ─── Completion rule ───
-- As in 20261113000000_assessments_and_certificates.sql, except that required
-- quizzes and assignments count only for self-paced subscribers:
--   every published lesson finished;
--   self-paced: every required quiz and assignment passed;
--   attendance at the course's minimum, if it sets one and the learner has a
--   cohort. Self-paced subscribers have none, so attendance doesn't apply.
create or replace function public.course_requirements(p_user_id uuid, p_course_id text, p_cohort_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_lessons numeric;
  v_items integer := 0;
  v_passed integer := 0;
  v_min integer;
  v_past integer;
  v_attended integer;
  v_pct integer;
  v_attendance_ok boolean := true;
begin
  v_lessons := public.lesson_completion(p_user_id, p_course_id, p_cohort_id);

  if public.is_self_paced(p_user_id, p_course_id) then
    select count(*),
           count(*) filter (
             where (b.kind = 'quiz' and exists (
                      select 1 from public.quiz_attempts q where q.block_id = b.id and q.user_id = p_user_id and q.passed))
                or (b.kind = 'assignment' and exists (
                      select 1 from public.assignment_submissions s where s.block_id = b.id and s.user_id = p_user_id and s.status = 'passed'))
           )
    into v_items, v_passed
    from public.lesson_blocks b
    join public.lessons l on l.id = b.lesson_id
    join public.course_modules m on m.id = l.module_id
    where m.course_id = p_course_id and l.is_published and b.is_required and b.kind in ('quiz', 'assignment');
  end if;

  select completion_min_attendance into v_min from public.courses where id = p_course_id;

  if v_min is not null and p_cohort_id is not null then
    select count(*),
           count(*) filter (where a.status in ('present', 'late'))
    into v_past, v_attended
    from public.class_sessions cs
    left join public.attendance a on a.session_id = cs.id and a.user_id = p_user_id
    where cs.cohort_id = p_cohort_id and cs.starts_at < now();
    v_pct := case when v_past = 0 then 100 else floor(100.0 * v_attended / v_past)::integer end;
    v_attendance_ok := v_pct >= v_min;
  else
    v_min := null;
  end if;

  return jsonb_build_object(
    'lessons_share', v_lessons,
    'items_total', v_items,
    'items_passed', v_passed,
    'attendance_required', v_min,
    'attendance_pct', v_pct,
    'met', v_lessons >= 1 and v_passed = v_items and v_attendance_ok
  );
end;
$$;

revoke all on function public.course_requirements(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.course_requirements(uuid, text, uuid) to service_role;
