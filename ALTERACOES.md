# Tarefa: aprimorar as telas existentes do Prepara+

O projeto já tem base funcional. Não recrie nada do zero — leia o código existente antes de qualquer alteração.

---

## Primeiro passo obrigatório

Antes de escrever qualquer linha:

1. Leia o `ALTERACOES.md` na raiz do projeto
2. Rode `npx supabase gen types typescript --project-id SEU_PROJECT_ID > types/database.types.ts` para garantir os types atualizados (o schema mudou)
3. Leia `types/database.types.ts` completo
4. Navegue pela estrutura de pastas e leia os arquivos existentes antes de editar qualquer um

---

## O que foi alterado no schema (importante)

```sql
-- Novas constraints
UNIQUE (atleta_id, sessao_id) em cargas_diarias
UNIQUE (atleta_id, sessao_id) em gps_dados
UNIQUE (atleta_id, data, tipo) em qep_respostas

-- Campo novo em qep_respostas
tipo text NOT NULL DEFAULT 'pre' CHECK (tipo IN ('pre', 'pos'))

-- Novas tabelas
partidas (id, clube_id, sessao_id, data, adversario, local, campeonato, resultado, gols_marcados, gols_sofridos, temporada)
estatisticas_atleta_partida (id, partida_id, atleta_id, minutos_jogados, titular, gols, assistencias, cartoes_amarelos, cartoes_vermelhos)

-- Novas views
v_minutagem_atleta
v_base_semanal
v_acwr
v_gps_metas_individuais
```

---

## Aprimoramentos por módulo

Implemente nesta ordem. Leia o arquivo existente antes de editar.

---

### 1. Regenerar types e corrigir imports quebrados

Após gerar os types, rode o projeto e corrija qualquer erro de TypeScript relacionado ao schema antigo. O campo `tipo` em `qep_respostas` pode ter quebrado inferências existentes.

---

### 2. Dashboard (`/dashboard`)

Leia o arquivo atual. Aprimorar:

**Stat cards**
- "Atletas ativos" → buscar `atletas` com `ativo = true`
- "QEP hoje" → formato "18 / 24" (responderam / total). Buscar `qep_respostas` com `data = today` e `tipo = 'pre'`
- "Carga média" → buscar `v_base_semanal` da semana atual, média de `carga_semanal`
- "ACWR médio" → buscar `v_acwr` da semana atual, média de `acwr` — exibir com 2 casas decimais

**Tabela QEP do dia**
- Colunas: Atleta | Posição | Fadiga | Sono | Dor | Estresse | Humor | WBS | Recuperação
- Ordenar por `soma_wbs` crescente (pior primeiro)
- WBS ≤ 15: destacar nome em negrito (atleta em alerta)
- Filtro por `tipo` ('pre' | 'pos') — toggle no topo da tabela

**Tabela carga semanal**
- Buscar `v_acwr` semana atual
- Colunas: Atleta | Posição | Carga | Monotonia | Strain | ACWR
- ACWR > 1.5 → exibir valor em vermelho (use `color: var(--color-text-danger)`)
- ACWR < 0.8 → exibir valor em amarelo (`color: var(--color-text-warning)`)
- Ordenar por ACWR decrescente

---

### 3. Elenco — perfil do atleta (`/elenco/[id]`)

Leia o arquivo atual. As tabs do perfil devem carregar dados reais:

**Tab: Carga**
- Buscar `v_acwr` filtrando por `atleta_id`
- Exibir tabela: Semana | Carga | Monotonia | Strain | ACWR
- Gráfico de linha simples (recharts `LineChart`): eixo X = semana, eixo Y = carga semanal + linha de ACWR no eixo secundário

**Tab: QEP**
- Buscar `qep_respostas` do atleta ordenado por data desc
- Toggle pré/pós
- Tabela: Data | Fadiga | Sono | Dor | Estresse | Humor | WBS | Recuperação | Região dor
- Gráfico de linha: WBS ao longo do tempo

**Tab: GPS**
- Buscar `v_gps_metas_individuais` filtrando por `atleta_id`
- Tabela: Data | Distância | DAI | Sprints | Top Speed | Ações Intensas | Player Load
- Exibir % realizado vs meta em cada coluna numérica (ex: "8.2 km / 10 km — 82%")

**Tab: Avaliações**
- Buscar `avaliacoes_fisicas` do atleta ordenado por `data_coleta` desc
- Listar avaliações como cards clicáveis (data + número da avaliação)
- Ao clicar, abrir Dialog com todos os campos organizados por seção

**Tab: Partidas** ← nova tab
- Buscar `estatisticas_atleta_partida` join `partidas` filtrando por `atleta_id`
- Tabela: Data | Adversário | Local | Resultado | Minutos | Titular | Gols | Assistências | Cartões

---

### 4. QEP (`/qep`)

Leia o arquivo atual. Ajustar:

- O formulário do atleta agora precisa do campo `tipo` — exibir como dois botões toggle no topo: "Pré-treino" | "Pós-treino"
- O upsert deve incluir `tipo` na chamada: `{ atleta_id, data, tipo, fadiga, ... }`
- A conflict key mudou para `(atleta_id, data, tipo)` — atualizar o `onConflict` no server action:
  ```ts
  .upsert(data, { onConflict: 'atleta_id,data,tipo' })
  ```
- Admin: adicionar toggle pré/pós no topo da tabela do elenco
- Coluna "Tipo" na tabela admin mostrando badge "Pré" ou "Pós"

---

### 5. GPS (`/gps`)

Leia o arquivo atual. Adicionar:

**Aba: Planejado vs Realizado**
- Buscar `v_gps_metas_individuais` filtrando por semana selecionada
- Tabela com colunas: Atleta | Posição | Dist. Real | Dist. Meta | DAI Real | DAI Meta | Sprints R | Sprints M | Ações R | Ações M
- Valores abaixo da meta: `color: var(--color-text-danger)`
- Valores acima da meta: `color: var(--color-text-success)`

**Aba: Acumulado semanal**
- Buscar `gps_dados` agrupado por atleta e semana
- Tabela: Atleta | Semanas | Distância total | Sprints total | Top Speed máx | Player Load total
- Filtro por semana (select de semanas disponíveis)

---

### 6. Minutagem (`/minutagem`) ← rota nova

Criar página nova em `app/(app)/minutagem/page.tsx`.

Adicionar link na sidebar entre GPS e Avaliações.

**Seção: Partidas**
- Listar `partidas` do clube ordenado por data desc
- Botão "Registrar partida" → Dialog com campos: Data, Adversário, Local (Casa/Fora/Neutro), Campeonato, Gols marcados, Gols sofridos → calcular resultado automaticamente
- Ao clicar numa partida → expandir linha com tabela de `estatisticas_atleta_partida` daquela partida
- Formulário inline de lançamento por atleta: Minutos jogados, Titular (checkbox), Gols, Assistências, Cartões

**Seção: Resumo da temporada**
- Buscar `v_minutagem_atleta` filtrando por temporada
- Tabela: Atleta | Posição | Jogos | Minutos | Titular | Gols | Assistências | Amarelos | Vermelhos
- Ordenar por minutos desc

---

### 7. Avaliações (`/avaliacoes`)

Leia o arquivo atual. Adicionar após o formulário:

**Histórico de avaliações**
- Listar avaliações do atleta selecionado por data
- Ao selecionar duas avaliações → exibir comparativo lado a lado por seção
- Gráfico radar (recharts `RadarChart`) com 6 dimensões normalizadas (0–100):
  - Força: média de `forca_ext_e_kg + forca_ext_d_kg + forca_flex_e_kg + forca_flex_d_kg` normalizada pelo máximo do elenco
  - Velocidade: normalizar `velocidade_30m` (inverso — menor é melhor)
  - Potência: `cmj_potencia_w_kg` normalizado
  - Resistência: `t_car` normalizado (inverso)
  - Agilidade: `agility_505` normalizado (inverso)
  - Equilíbrio: média dos `_pct` de assimetrias (inverso — menor assimetria é melhor)

---

### 8. Tela TV — QEP ao vivo (`/tv/qep`)

Criar rota pública (fora do grupo `(app)`, sem middleware de auth).

```
app/
  tv/
    qep/
      page.tsx   ← server component, sem auth
```

No middleware, adicionar exceção para `/tv/**`:
```ts
if (request.nextUrl.pathname.startsWith('/tv')) {
  return NextResponse.next()
}
```

A página usa `createClient` com `SUPABASE_SERVICE_ROLE_KEY` (server only) para ler `qep_respostas` sem RLS:

```ts
import { createClient } from '@supabase/supabase-js'
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
```

Layout da tela (fullscreen, sem sidebar):
- Fundo preto (`bg-black`)
- Logo do clube no topo
- Grid de cards — 1 card por atleta com: nome, foto, WBS do dia, indicador visual por dimensão (5 barrinhas)
- Atualização automática a cada 60s via `router.refresh()` ou `revalidatePath`
- Atletas que não responderam: card com borda tracejada e texto "Aguardando"

---

## Regras gerais (não negociáveis)

- Leia o arquivo antes de editar
- Server components para fetch, client components apenas para interação
- Todos os server actions ficam em `actions.ts` dentro da pasta da rota
- Upserts sempre com `onConflict` explícito
- Erros de server action retornam `{ error: string }` — exibir inline, nunca `alert()`
- Sem cores fora da paleta do `CLAUDE.md` — status são comunicados com `var(--color-text-danger/warning/success)`
- Sem `any` no TypeScript — use os types gerados
- Após cada módulo, confirme que o anterior ainda compila antes de avançar