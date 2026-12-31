-- Run once in the Supabase SQL editor (Database > SQL Editor > New query). Lets the Submit a Story
-- form save to accounts and the Admin page, like the other submission forms. Safe to run twice.
alter table public.submissions drop constraint if exists submissions_submission_type_check;
alter table public.submissions add constraint submissions_submission_type_check
  check (submission_type in ('echo', 'reality', 'equipment', 'organization', 'story'));
