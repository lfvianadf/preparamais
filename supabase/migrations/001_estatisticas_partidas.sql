CREATE TABLE public.estatisticas_partidas (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  atleta_id uuid NOT NULL,
  temporada integer NOT NULL DEFAULT (EXTRACT(year FROM now()))::integer,
  jogos integer NOT NULL DEFAULT 0,
  gols integer NOT NULL DEFAULT 0,
  assistencias integer NOT NULL DEFAULT 0,
  cartoes_amarelos integer NOT NULL DEFAULT 0,
  cartoes_vermelhos integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT estatisticas_partidas_pkey PRIMARY KEY (id),
  CONSTRAINT estatisticas_partidas_atleta_id_fkey FOREIGN KEY (atleta_id) REFERENCES public.atletas(id),
  CONSTRAINT estatisticas_partidas_atleta_temporada_unique UNIQUE (atleta_id, temporada)
);

ALTER TABLE public.estatisticas_partidas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários veem estatísticas do próprio clube"
  ON public.estatisticas_partidas FOR SELECT
  USING (
    atleta_id IN (
      SELECT a.id FROM public.atletas a
      JOIN public.usuarios u ON u.clube_id = a.clube_id
      WHERE u.id = auth.uid()
    )
  );

CREATE POLICY "Admin/preparador/médico gerenciam estatísticas do próprio clube"
  ON public.estatisticas_partidas FOR ALL
  USING (
    atleta_id IN (
      SELECT a.id FROM public.atletas a
      JOIN public.usuarios u ON u.clube_id = a.clube_id
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'preparador', 'medico')
    )
  );
