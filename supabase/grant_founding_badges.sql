-- Run this ONCE, right when you're ready to launch the badge system — not an ordinary schema
-- migration, and deliberately not part of schema.sql's history. Grants the founding badge to
-- every account that exists in the table AT THE MOMENT YOU RUN THIS — a one-time snapshot, not
-- an ongoing rule. Anyone who signs up after this point never gets it, which is the whole point
-- of a "founding" designation.
--
-- Already run at the badge launch on 2026-12-31. DO NOT run it again: nobody would get a second
-- copy, but everyone who signed up since then would wrongly become "founding" too.

insert into public.badges (user_id, badge_key)
select id, 'founding_member'
from public.profiles
on conflict (user_id, badge_key) do nothing;
