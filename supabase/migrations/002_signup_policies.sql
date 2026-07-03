-- Permite que um usuário autenticado (recém-criado via signup) crie o próprio clube
-- e o próprio registro em usuarios. Sem isso, o fluxo de "Criar conta" falha com
-- "new row violates row-level security policy".

CREATE POLICY "Usuário autenticado pode criar um clube"
  ON public.clubes FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Usuário autenticado pode criar o próprio registro"
  ON public.usuarios FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());
