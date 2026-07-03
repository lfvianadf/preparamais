# CLAUDE.md — Plataforma de Preparação Física e Desempenho

## Visão geral

SaaS multi-tenant para preparação física e desempenho de atletas de futebol. Preparadores físicos, médicos, admins e atletas acessam o mesmo sistema com permissões diferentes. Cada clube é um tenant isolado via RLS no Supabase.

Stack obrigatória: **Next.js 14 (App Router) + TypeScript + Supabase + Tailwind CSS**.

---

## Stack e versões

```
next: 14 (app router, server components por padrão)
typescript: strict mode
supabase: @supabase/supabase-js + @supabase/ssr
tailwind: 3
shadcn/ui: para componentes base (button, input, table, dialog, etc.)
react-hook-form + zod: todos os formulários
recharts: gráficos e visualizações
lucide-react: ícones (outline only)
date-fns: manipulação de datas
```

Não instale mais nada sem uma razão explícita.

---

## Estrutura de pastas

```
/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (app)/
│   │   ├── layout.tsx                  ← sidebar + header
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── elenco/
│   │   │   ├── page.tsx                ← lista de atletas
│   │   │   └── [id]/
│   │   │       └── page.tsx            ← perfil do atleta
│   │   ├── carga/
│   │   │   ├── page.tsx                ← lançamento diário
│   │   │   └── semanal/
│   │   │       └── page.tsx            ← visão semanal
│   │   ├── qep/
│   │   │   └── page.tsx                ← respostas do dia
│   │   ├── gps/
│   │   │   ├── page.tsx                ← dados gerais
│   │   │   └── metas/
│   │   │       └── page.tsx            ← metas por posição
│   │   └── avaliacoes/
│   │       └── page.tsx
│   ├── layout.tsx
│   └── page.tsx                        ← redirect para /dashboard ou /login
├── components/
│   ├── ui/                             ← shadcn (não editar)
│   ├── layout/
│   │   ├── sidebar.tsx
│   │   ├── header.tsx
│   │   └── nav-item.tsx
│   ├── atletas/
│   │   ├── atleta-card.tsx
│   │   └── atleta-form.tsx
│   ├── carga/
│   │   ├── carga-form.tsx
│   │   └── carga-semanal-grid.tsx
│   ├── qep/
│   │   └── qep-form.tsx
│   ├── gps/
│   │   └── gps-table.tsx
│   ├── avaliacoes/
│   │   └── avaliacao-form.tsx
│   └── shared/
│       ├── stat-card.tsx
│       ├── empty-state.tsx
│       ├── data-table.tsx
│       └── page-header.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts                   ← createBrowserClient
│   │   ├── server.ts                   ← createServerClient
│   │   └── middleware.ts
│   ├── utils.ts                        ← cn(), formatDate(), etc.
│   └── validations/
│       ├── atleta.ts
│       ├── carga.ts
│       ├── qep.ts
│       └── gps.ts
├── types/
│   └── database.types.ts               ← gerado pelo Supabase CLI
├── middleware.ts
├── .env.local.example
└── tailwind.config.ts
```

---

## Design system — preto e branco estrito

O sistema visual é **monocromático total**. Sem cores de destaque, sem gradientes coloridos, sem badges azuis ou verdes. A hierarquia é construída 100% por tipografia, espaçamento e peso.

### Paleta

```
--color-black:    #0A0A0A   ← texto primário, bordas fortes
--color-900:      #171717   ← fundo sidebar, headers escuros
--color-800:      #262626   ← elementos ativos, hover escuro
--color-700:      #404040   ← ícones, texto secundário escuro
--color-500:      #737373   ← texto muted, placeholders
--color-300:      #D4D4D4   ← bordas padrão, divisores
--color-200:      #E5E5E5   ← fundo de inputs, hover suave
--color-100:      #F5F5F5   ← fundo de cards, superfícies
--color-50:       #FAFAFA   ← fundo de página
--color-white:    #FFFFFF   ← texto sobre fundo escuro, cards
```

Não use nenhuma outra cor. Status (alto/baixo/crítico) são comunicados por **peso tipográfico e ícone**, não por cor.

### Tipografia

```css
/* Display — números grandes de dashboard */
font-family: 'Inter', sans-serif;
font-weight: 700;
font-variant-numeric: tabular-nums;
letter-spacing: -0.03em;

/* Body */
font-weight: 400;
line-height: 1.6;

/* Labels e metadados */
font-size: 11px;
font-weight: 500;
letter-spacing: 0.06em;
text-transform: uppercase;
color: #737373;
```

### tailwind.config.ts

```ts
import type { Config } from 'tailwind'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#FAFAFA',
          100: '#F5F5F5',
          200: '#E5E5E5',
          300: '#D4D4D4',
          500: '#737373',
          700: '#404040',
          800: '#262626',
          900: '#171717',
          950: '#0A0A0A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontVariantNumeric: {
        tabular: 'tabular-nums',
      },
    },
  },
  plugins: [],
}
export default config
```

### Regras de componente

**Cards**
```
bg-white border border-brand-300 rounded-lg p-6
sem sombra. separação por borda, não por elevação.
```

**Botão primário**
```
bg-brand-950 text-white rounded-md px-4 py-2 text-sm font-medium
hover: bg-brand-800
active: bg-brand-700
```

**Botão secundário**
```
bg-white border border-brand-300 text-brand-950 rounded-md px-4 py-2 text-sm font-medium
hover: bg-brand-100
```

**Botão destrutivo**
```
bg-white border border-brand-300 text-brand-950
hover: border-brand-950 bg-brand-950 text-white
```

**Inputs**
```
bg-brand-100 border border-brand-300 rounded-md px-3 py-2 text-sm
focus: outline-none border-brand-950 bg-white
placeholder: text-brand-500
```

**Tabelas**
```
thead: bg-brand-100 text-[11px] font-medium tracking-widest uppercase text-brand-500
tbody tr: border-b border-brand-200 hover:bg-brand-50
td: py-3 px-4 text-sm text-brand-950
```

**Sidebar**
```
bg-brand-900 text-white
largura: 240px, fixa no desktop
nav item padrão: text-brand-300 hover:text-white hover:bg-brand-800
nav item ativo: text-white bg-brand-800 border-l-2 border-white
```

**Stat card** (componente shared/stat-card.tsx)
```
estrutura:
  label: 11px uppercase tracking-wide text-brand-500
  valor: 32px font-bold tabular-nums text-brand-950 tracking-tight
  delta: 12px text-brand-500 (ex: "↑ 12% vs semana anterior")

sem cor no delta — usa ↑ e ↓ como indicadores.
```

**Empty state** (shared/empty-state.tsx)
```
ícone lucide centralizado, 40px, text-brand-300
título: text-sm font-medium text-brand-950
subtítulo: text-sm text-brand-500
botão CTA opcional
```

**Page header** (shared/page-header.tsx)
```
título: text-xl font-semibold text-brand-950
subtítulo: text-sm text-brand-500
separador: border-b border-brand-200 mb-6 pb-4
slot direito: ações (botões)
```

---

## Autenticação

Use `@supabase/ssr`. Nunca use `createClient` do lado do servidor sem ser o `createServerClient`.

```ts
// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )
}
```

```ts
// middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const isAuthRoute = request.nextUrl.pathname.startsWith('/login')

  if (!user && !isAuthRoute) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (user && isAuthRoute) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
```

---

## Tipos do banco

Gere com o CLI antes de começar:

```bash
npx supabase gen types typescript --project-id SEU_PROJECT_ID > types/database.types.ts
```

Use sempre os tipos gerados. Nunca defina tipos de banco na mão.

Exemplo de uso em server component:
```ts
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'

type Atleta = Database['public']['Tables']['atletas']['Row']
```

---

## Telas — o que construir agora (MVP)

Construa nesta ordem. Não avance para a próxima sem a anterior funcionar.

### 1. Login (`/login`)

- Email + senha via Supabase Auth
- Layout centralizado, logo do produto no topo
- Sem registro público — admin cria usuários
- Redireciona para `/dashboard` após login
- Sem "esqueci a senha" por ora

### 2. Layout da aplicação (`(app)/layout.tsx`)

- Sidebar fixa 240px com navegação
- Header com nome do usuário logado e clube
- Conteúdo com `max-w-7xl mx-auto px-6 py-8`
- Links da sidebar:
  - Dashboard `/dashboard`
  - Elenco `/elenco`
  - Carga `/carga`
  - QEP `/qep`
  - GPS `/gps`
  - Avaliações `/avaliacoes`
- Role do usuário vem de `usuarios.role` — esconda itens conforme o role mais tarde

### 3. Dashboard (`/dashboard`)

Busca dados via Server Component. Exibe:

- **Faixa de stat cards** (linha única, 4 cards):
  - Total de atletas ativos
  - Atletas que responderam QEP hoje (ex: "18/24")
  - Carga média da semana atual
  - ACWR médio do elenco

- **Tabela de QEP do dia** — atleta, soma WBS, recuperação, fadiga. Ordena por soma WBS crescente (pior primeiro)

- **Tabela de carga semanal** — atleta, carga semana atual, ACWR, monotonia. Destaque tipográfico (bold) em ACWR > 1.5

Query principal:
```ts
// Busca v_acwr da semana atual
const { data } = await supabase
  .from('v_acwr')
  .select('*')
  .eq('semana_inicio', startOfWeek)
  .order('acwr', { ascending: false })
```

### 4. Elenco (`/elenco`)

- Grid de cards de atletas (foto, nome, posição, categoria)
- Filtro por posição e categoria (client component)
- Busca por nome
- Botão "Adicionar atleta" abre Dialog com `atleta-form.tsx`
- Card clicável → `/elenco/[id]`

Página `/elenco/[id]`:
- Foto + dados biográficos no topo
- Tabs: Carga | QEP | GPS | Avaliações
- Cada tab carrega os dados do atleta específico

### 5. Lançamento de carga (`/carga`)

- Seletor de data (default: hoje)
- Seletor de sessão (busca `sessoes_treino` pela data)
- Botão "Criar sessão" se não existir
- Tabela com todos atletas do elenco
- Colunas editáveis inline: Tempo (min) + PSE (1-10)
- Salvar lança `cargas_diarias` em batch (upsert)
- Carga calculada exibida em tempo real: `tempo × PSE`

### 6. QEP (`/qep`)

- Dois modos: **admin vê o elenco todo** / **atleta vê só o próprio**
- Admin: tabela com respostas do dia. Filtro por data
- Atleta: formulário de 5 sliders (Fadiga, Sono, Dor Muscular, Estresse, Humor) + campo de região de dor + intensidade + recuperação
- Submit faz upsert em `qep_respostas` (unique: atleta_id + data)

### 7. GPS — Dados Gerais (`/gps`)

- Filtro por sessão/data
- Tabela: atleta, posição, minutagem, distância km, DAI, sprints, top speed, player load
- Importação manual (form de lançamento por atleta)
- Futuro: importação via CSV

### 8. Avaliações (`/avaliacoes`)

- Lista de avaliações com data e número
- Formulário dividido em seções colapsáveis:
  - Composição Corporal
  - Saltos (SJ, CMJ)
  - Força Isométrica
  - Testes Funcionais (Y-Test, Hop Tests)
  - Velocidade e Agilidade
- Salva em `avaliacoes_fisicas`

---

## Convenções de código

### Server vs Client components

- **Server por padrão** — todo dado vem de server component via Supabase server client
- `'use client'` apenas para: formulários, interações, estado local, gráficos (recharts)
- Nunca faça fetch no cliente se puder fazer no servidor

### Formulários

Sempre `react-hook-form` + `zod`:

```ts
// lib/validations/carga.ts
import { z } from 'zod'

export const cargaSchema = z.object({
  atleta_id: z.string().uuid(),
  sessao_id: z.string().uuid(),
  tempo_min: z.number().int().min(0).max(300),
  pse: z.number().int().min(1).max(10),
})

export type CargaInput = z.infer<typeof cargaSchema>
```

### Server actions

Prefira Server Actions a API routes para mutations simples:

```ts
// app/(app)/carga/actions.ts
'use server'
import { createClient } from '@/lib/supabase/server'
import { cargaSchema } from '@/lib/validations/carga'
import { revalidatePath } from 'next/cache'

export async function upsertCarga(formData: unknown) {
  const parsed = cargaSchema.safeParse(formData)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const supabase = createClient()
  const { error } = await supabase
    .from('cargas_diarias')
    .upsert(parsed.data, { onConflict: 'atleta_id,sessao_id' })

  if (error) return { error: error.message }
  revalidatePath('/carga')
  return { success: true }
}
```

### Nomenclatura

```
Arquivos:          kebab-case         (atleta-form.tsx)
Componentes:       PascalCase         (AtletaForm)
Funções/variáveis: camelCase          (fetchAtletas)
Tipos/interfaces:  PascalCase         (AtletaRow)
Constantes:        UPPER_SNAKE_CASE   (MAX_PSE)
```

### Tratamento de erro

- Todo server action retorna `{ success: true } | { error: string }`
- Exiba erros inline no formulário, nunca via `alert()`
- Loading states com `disabled` no botão + texto "Salvando..."
- Empty states com `<EmptyState>` sempre que lista vier vazia

---

## .env.local.example

```bash
NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key_aqui
```

---

## Comandos para iniciar

```bash
# 1. Criar projeto
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=no --import-alias="@/*"

# 2. Instalar dependências
npm install @supabase/supabase-js @supabase/ssr
npm install react-hook-form @hookform/resolvers zod
npm install recharts
npm install lucide-react
npm install date-fns
npm install class-variance-authority clsx tailwind-merge

# 3. Instalar shadcn
npx shadcn@latest init
npx shadcn@latest add button input label dialog table select tabs card badge

# 4. Gerar tipos do Supabase
npx supabase gen types typescript --project-id SEU_PROJECT_ID > types/database.types.ts

# 5. Criar arquivos de ambiente
cp .env.local.example .env.local
```

---

## O que não fazer

- Não use `pages/` router — App Router apenas
- Não use `getServerSideProps` nem `getStaticProps`
- Não instale axios — use o fetch nativo ou o client do Supabase
- Não crie context global para dados que podem vir do servidor
- Não use `any` no TypeScript — use os tipos gerados
- Não aplique cores fora da paleta brand definida acima
- Não use `useEffect` para buscar dados — isso vai para server component
- Não coloque lógica de negócio em componentes — vai para server actions ou lib/

---

## Ordem de execução para o Claude Code

1. Criar estrutura de pastas conforme definido
2. Configurar Tailwind com o tema brand
3. Implementar `lib/supabase/` (client, server, middleware)
4. Implementar `middleware.ts`
5. Criar componentes shared: `stat-card`, `empty-state`, `data-table`, `page-header`
6. Criar layout da sidebar e header
7. Implementar login
8. Implementar dashboard com dados reais
9. Implementar elenco (lista + perfil)
10. Implementar lançamento de carga
11. Implementar QEP
12. Implementar GPS
13. Implementar avaliações
