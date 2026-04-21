-- Criar a tabela kuromi_months no Supabase (executar no SQL Editor)

create table kuromi_months (
  id uuid default gen_random_uuid() primary key,
  device_id text not null,
  month text not null,
  income numeric default 0,
  goal numeric default 0,
  fixed_expenses jsonb default '[]',
  variable_expenses jsonb default '[]',
  updated_at timestamp default now(),
  unique(device_id, month)
);

-- Habilitar RLS (Row Level Security) - OPCIONAL
alter table kuromi_months enable row level security;

-- Criar política para permitir ops do mesmo device_id
create policy "Permitir acesso por device_id" on kuromi_months
  for all using (device_id = current_setting('request.headers'::text, true)::text);