-- Torneios (campeonatos cadastrados pelo clube)
create table if not exists torneios (
  id          uuid primary key default gen_random_uuid(),
  clube_id    uuid not null references clubes(id) on delete cascade,
  nome        text not null,
  temporada   int  not null default extract(year from now()),
  ativo       bool not null default true,
  created_at  timestamptz not null default now()
);
alter table torneios enable row level security;
create policy "clube acessa próprios torneios" on torneios
  using (clube_id = (select clube_id from usuarios where id = auth.uid()));

-- Itens configuráveis do formulário QEP (pré e pós)
create table if not exists config_formulario (
  id         uuid primary key default gen_random_uuid(),
  clube_id   uuid not null references clubes(id) on delete cascade,
  tipo       text not null check (tipo in ('pre','pos')),
  campo      text not null,           -- ex: 'qualidade_sono', 'pse'
  pergunta   text not null,
  opcoes     jsonb not null default '[]', -- array de strings com os rótulos
  ordem      int  not null default 0,
  ativo      bool not null default true,
  created_at timestamptz not null default now(),
  unique (clube_id, tipo, campo)
);
alter table config_formulario enable row level security;
create policy "clube acessa própria config" on config_formulario
  using (clube_id = (select clube_id from usuarios where id = auth.uid()));
