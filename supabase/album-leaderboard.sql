create extension if not exists pgcrypto with schema extensions;

create table if not exists public.album_scores (
  id uuid primary key default gen_random_uuid(),
  player_key_hash text not null unique,
  nickname text not null check (char_length(nickname) between 1 and 12),
  track1 integer not null check (track1 between 0 and 100000),
  track2 integer not null check (track2 between 0 and 100000),
  track3 integer not null check (track3 between 0 and 100000),
  track4 integer not null check (track4 between 0 and 100000),
  track5 integer not null check (track5 between 0 and 100000),
  total integer generated always as (track1 + track2 + track3 + track4 + track5) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.album_scores enable row level security;
revoke all on table public.album_scores from public, anon, authenticated;

drop function if exists public.submit_album_score(text,text,integer,integer,integer,integer,integer);
create function public.submit_album_score(
  p_player_key text,
  p_nickname text,
  p_track1 integer,
  p_track2 integer,
  p_track3 integer,
  p_track4 integer,
  p_track5 integer
)
returns table(nickname text, track1 integer, track2 integer, track3 integer, track4 integer, track5 integer, total integer, updated_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nickname text := btrim(p_nickname);
  v_hash text;
begin
  if p_player_key is null or char_length(p_player_key) < 32 or char_length(p_player_key) > 128 then
    raise exception 'invalid player key';
  end if;
  if v_nickname is null or char_length(v_nickname) < 1 or char_length(v_nickname) > 12 or v_nickname ~ '[[:cntrl:]]' then
    raise exception 'invalid nickname';
  end if;
  if p_track1 not between 0 and 100000 or p_track2 not between 0 and 100000 or p_track3 not between 0 and 100000 or p_track4 not between 0 and 100000 or p_track5 not between 0 and 100000 then
    raise exception 'invalid score';
  end if;
  v_hash := encode(extensions.digest(convert_to(p_player_key,'UTF8'),'sha256'),'hex');
  return query
  insert into public.album_scores as current_score(player_key_hash,nickname,track1,track2,track3,track4,track5)
  values(v_hash,v_nickname,p_track1,p_track2,p_track3,p_track4,p_track5)
  on conflict(player_key_hash) do update set
    nickname = excluded.nickname,
    track1 = greatest(current_score.track1,excluded.track1),
    track2 = greatest(current_score.track2,excluded.track2),
    track3 = greatest(current_score.track3,excluded.track3),
    track4 = greatest(current_score.track4,excluded.track4),
    track5 = greatest(current_score.track5,excluded.track5),
    updated_at = now()
  returning current_score.nickname,current_score.track1,current_score.track2,current_score.track3,current_score.track4,current_score.track5,current_score.total,current_score.updated_at;
end;
$$;

drop function if exists public.get_album_leaderboard();
create function public.get_album_leaderboard()
returns table(nickname text, total integer, updated_at timestamptz)
language sql
security definer
stable
set search_path = ''
as $$
  select s.nickname,s.total,s.updated_at
  from public.album_scores s
  order by s.total desc,s.updated_at asc
  limit 100;
$$;

revoke all on function public.submit_album_score(text,text,integer,integer,integer,integer,integer) from public;
revoke all on function public.get_album_leaderboard() from public;
grant execute on function public.submit_album_score(text,text,integer,integer,integer,integer,integer) to anon, authenticated;
grant execute on function public.get_album_leaderboard() to anon, authenticated;
