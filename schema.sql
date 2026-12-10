-- 旅行點燈小鎮：資料庫設定
-- 在 Supabase 的 SQL Editor 整段貼上，按 Run 一次就好。

create extension if not exists pgcrypto;

-- 一趟旅行
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null default '我們的旅行',
  hero text not null default 'rabbit',
  checklist jsonb not null default '[]',
  edit_mode text not null default 'all',
  days int not null default 2 check (days between 1 and 14),
  start_date date,
  tasks jsonb not null default '["坐在位子上一起吃","練習吃三種食物","試著自己去點餐"]',
  starts jsonb not null default '{}',
  locked boolean not null default false,
  owner uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);

-- 舊版資料庫補上主角欄位（重跑整份也沒關係）
alter table public.trips add column if not exists hero text not null default 'rabbit';
alter table public.trips add column if not exists invite_note text not null default '';
alter table public.trips alter column tasks set default '["坐在位子上一起吃","練習吃三種食物","試著自己去點餐"]';
alter table public.trips add column if not exists checklist jsonb not null default '[]';
alter table public.trips add column if not exists edit_mode text not null default 'all';

-- 加入這趟旅行的人（用邀請碼加入）
create table if not exists public.members (
  trip_id uuid not null references public.trips on delete cascade,
  user_id uuid not null default auth.uid(),
  name text not null,
  joined_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);

-- 時間線上的每一站：景點或用餐
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips on delete cascade,
  kind text not null check (kind in ('spot','meal')),
  name text not null,
  meal text,
  day int not null,
  time text not null default '',
  dur text not null default '',
  type text not null,
  sort double precision not null default 0,
  food text not null default '',
  tasks jsonb not null default '[]',
  done boolean not null default false,
  done_by text,
  note text not null default '',
  ate text not null default '',
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
create index if not exists items_trip on public.items (trip_id);

alter table public.items add column if not exists note text not null default '';
alter table public.items add column if not exists ate text not null default '';

-- 照片（每一站可以有很多張，記下是誰拍的）
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips on delete cascade,
  item_id uuid not null references public.items on delete cascade,
  path text not null,
  by_name text not null,
  caption text not null default '',
  user_id uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists photos_trip on public.photos (trip_id);

-- 是不是這趟旅行的成員
create or replace function public.is_member(t uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.members where trip_id = t and user_id = auth.uid())
$$;

-- 建立旅行：自動產生邀請碼，建立的人就是主揪
create or replace function public.create_trip(p_name text, p_days int, p_start date, p_me text)
returns public.trips language plpgsql security definer set search_path = public as $$
declare t public.trips; c text; abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  loop
    c := '';
    for i in 1..6 loop c := c || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from public.trips where code = c);
  end loop;
  insert into public.trips (code, name, days, start_date, owner)
    values (c, left(coalesce(nullif(p_name,''),'我們的旅行'),20), greatest(1, least(14, p_days)), p_start, auth.uid())
    returning * into t;
  insert into public.members (trip_id, user_id, name) values (t.id, auth.uid(), left(p_me, 12));
  return t;
end $$;

-- 用邀請碼加入
create or replace function public.join_trip(p_code text, p_me text)
returns public.trips language plpgsql security definer set search_path = public as $$
declare t public.trips;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into t from public.trips where code = upper(trim(p_code));
  if t.id is null then raise exception 'NO_TRIP'; end if;
  if t.locked and not public.is_member(t.id) then raise exception 'LOCKED'; end if;
  insert into public.members (trip_id, user_id, name) values (t.id, auth.uid(), left(p_me, 12))
    on conflict (trip_id, user_id) do update set name = excluded.name;
  return t;
end $$;

revoke all on function public.create_trip(text,int,date,text) from anon;
revoke all on function public.join_trip(text,text) from anon;
-- 2026 年 5 月以後建立的 Supabase 專案，資料表不會自動開放給網站讀寫，要明確給權限。
-- 誰能看、誰能改，仍然由上面的 RLS 規則把關。
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.trips, public.members, public.items, public.photos to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.create_trip(text,int,date,text) to authenticated;
grant execute on function public.join_trip(text,text) to authenticated;
grant execute on function public.is_member(uuid) to authenticated;

-- 權限：只有成員看得到、改得到自己旅行的東西
alter table public.trips enable row level security;
alter table public.members enable row level security;
alter table public.items enable row level security;
alter table public.photos enable row level security;

drop policy if exists trips_read on public.trips;
create policy trips_read on public.trips for select to authenticated using (public.is_member(id));
drop policy if exists trips_edit on public.trips;
create policy trips_edit on public.trips for update to authenticated using (public.is_member(id)) with check (public.is_member(id));
drop policy if exists trips_delete on public.trips;
create policy trips_delete on public.trips for delete to authenticated using (owner = auth.uid());

drop policy if exists members_read on public.members;
create policy members_read on public.members for select to authenticated using (public.is_member(trip_id));
drop policy if exists members_leave on public.members;
create policy members_leave on public.members for delete to authenticated
  using (user_id = auth.uid() or exists (select 1 from public.trips where id = trip_id and owner = auth.uid()));

-- 能不能新增、刪除行程：主揪；或主揪設定「大家都可以」；或「出發前大家都可以」而且還沒到出發日
create or replace function public.can_edit(t uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.trips where id = t and (owner = auth.uid() or (public.is_member(t) and (edit_mode = 'all' or (edit_mode = 'auto' and (start_date is null or (now() at time zone 'Asia/Taipei')::date < start_date))))))
$$;
grant execute on function public.can_edit(uuid) to authenticated;
drop policy if exists items_all on public.items;
drop policy if exists items_read on public.items;
create policy items_read on public.items for select to authenticated using (public.is_member(trip_id));
drop policy if exists items_add on public.items;
create policy items_add on public.items for insert to authenticated with check (public.can_edit(trip_id));
drop policy if exists items_edit on public.items;
create policy items_edit on public.items for update to authenticated using (public.is_member(trip_id)) with check (public.is_member(trip_id));
drop policy if exists items_delete on public.items;
create policy items_delete on public.items for delete to authenticated using (public.can_edit(trip_id));

drop policy if exists photos_read on public.photos;
create policy photos_read on public.photos for select to authenticated using (public.is_member(trip_id));
drop policy if exists photos_add on public.photos;
create policy photos_add on public.photos for insert to authenticated with check (public.is_member(trip_id) and user_id = auth.uid());
drop policy if exists photos_edit on public.photos;
create policy photos_edit on public.photos for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists photos_delete on public.photos;
create policy photos_delete on public.photos for delete to authenticated
  using (user_id = auth.uid() or exists (select 1 from public.trips where id = trip_id and owner = auth.uid()));

-- 只有主揪能改：誰能修改行程、鎖住旅行、主揪是誰
create or replace function public.guard_trip() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is distinct from old.owner and (new.edit_mode is distinct from old.edit_mode or new.locked is distinct from old.locked or new.owner is distinct from old.owner) then
    raise exception 'OWNER_ONLY';
  end if;
  return new;
end $$;
drop trigger if exists guard_trip on public.trips;
create trigger guard_trip before update on public.trips for each row execute function public.guard_trip();

-- 照片檔案：放在不公開的 photos 資料夾，路徑開頭是旅行 id
insert into storage.buckets (id, name, public) values ('photos', 'photos', false) on conflict (id) do nothing;

drop policy if exists "trip photos read" on storage.objects;
create policy "trip photos read" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and public.is_member(((storage.foldername(name))[1])::uuid));
drop policy if exists "trip photos add" on storage.objects;
create policy "trip photos add" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and public.is_member(((storage.foldername(name))[1])::uuid));
drop policy if exists "trip photos delete" on storage.objects;
create policy "trip photos delete" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and public.is_member(((storage.foldername(name))[1])::uuid));

-- 即時同步：別人上傳或點亮時，大家的畫面會自己更新
do $$ begin
  begin alter publication supabase_realtime add table public.items; exception when others then null; end;
  begin alter publication supabase_realtime add table public.photos; exception when others then null; end;
  begin alter publication supabase_realtime add table public.trips; exception when others then null; end;
  begin alter publication supabase_realtime add table public.members; exception when others then null; end;
end $$;
