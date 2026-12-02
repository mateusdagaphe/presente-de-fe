-- Presente de Fé: tabela dos presentes + pasta pública das fotos.
-- Rode uma vez no Supabase: SQL Editor → New query → cole tudo → Run.

create table if not exists public.presentes (
  id uuid primary key,
  slug text unique not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  occasion text not null,
  to_name text not null,
  from_name text not null,
  special_date date,
  special_time text,
  photos text[] not null default '{}',
  song jsonb,
  message text not null,
  verse jsonb,
  buyer_email text not null,
  order_id text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  email_sent_at timestamptz
);
alter table public.presentes add column if not exists email_sent_at timestamptz;
create index if not exists presentes_email_pending on public.presentes (buyer_email, created_at desc) where status = 'pending';
create index if not exists presentes_order on public.presentes (order_id);

-- Só o servidor (chave service_role) lê e escreve. Nenhum acesso direto pelo navegador.
alter table public.presentes enable row level security;

-- Pasta das fotos: leitura pública (as fotos aparecem na página do presente).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('presentes', 'presentes', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
