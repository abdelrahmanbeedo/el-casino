-- Let PostgREST resolve the group_wallets -> profiles join used by the leaderboard.
alter table public.group_wallets
  add constraint group_wallets_profile_fk
  foreign key (user_id) references public.profiles (id) on delete cascade;
