-- Rode uma única vez no SQL Editor do Supabase.
-- Se a tabela "perfis" já foi criada, não precisa rodar de novo.
create table public.perfis (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

alter table public.perfis enable row level security;
grant select, insert, update on public.perfis to authenticated;

create policy "ler o proprio" on public.perfis
  for select to authenticated using ((select auth.uid()) = id);
create policy "criar o proprio" on public.perfis
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "alterar o proprio" on public.perfis
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
