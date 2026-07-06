'use client'

import { useState } from 'react'
import { Pencil, X, Check, GripVertical, Info, Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { salvarConfigFormulario } from '@/app/(app)/configuracoes/actions'
import type { Database } from '@/types/database.types'

type ConfigItem = Database['public']['Tables']['config_formulario']['Row']

// ─── Constantes visuais ───────────────────────────────────────────────────────

const EMOJIS_PRE = ['😩', '😕', '😐', '🙂', '😄']
const CORES_PRE = ['bg-red-500', 'bg-yellow-400', 'bg-gray-400', 'bg-blue-400', 'bg-green-500']

const PSE_CORES: Record<number, string> = {
  10: 'bg-red-800', 9: 'bg-red-600', 8: 'bg-orange-600', 7: 'bg-orange-400',
  6: 'bg-amber-400', 5: 'bg-yellow-400', 4: 'bg-yellow-200', 3: 'bg-cyan-400',
  2: 'bg-cyan-200', 1: 'bg-sky-100',
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULTS_PRE: Omit<ConfigItem, 'id' | 'clube_id' | 'created_at'>[] = [
  { tipo: 'pre', campo: 'qualidade_sono',     pergunta: 'Como foi a qualidade da sua noite de sono?', opcoes: ['Péssima','Ruim','Normal','Boa','Ótima'],    ordem: 1, ativo: true },
  { tipo: 'pre', campo: 'fadiga',             pergunta: 'Como está sua fadiga/cansaço hoje?',          opcoes: ['Cansado','Recuperando','Normal','Boa','Ótima'],  ordem: 2, ativo: true },
  { tipo: 'pre', campo: 'dor_muscular_geral', pergunta: 'Como está a sua dor muscular hoje?',          opcoes: ['Dor Geral','Dolorido','Normal','Boa','Ótima'],   ordem: 3, ativo: true },
  { tipo: 'pre', campo: 'nivel_estresse',     pergunta: 'Como está o seu nível de stress hoje?',       opcoes: ['Péssimo','Ruim','Normal','Bom','Ótimo'],      ordem: 4, ativo: true },
  { tipo: 'pre', campo: 'humor',              pergunta: 'Como está o seu humor hoje?',                 opcoes: ['Péssimo','Ruim','Normal','Bom','Ótimo'],      ordem: 5, ativo: true },
]

const DEFAULTS_PSE: Omit<ConfigItem, 'id' | 'clube_id' | 'created_at'>[] = [
  { tipo: 'pos', campo: 'pse_10', pergunta: 'Esforço Máximo',    opcoes: ['Impossível continuar. Completamente sem fôlego, incapaz de falar.'],           ordem: 10, ativo: true },
  { tipo: 'pos', campo: 'pse_9',  pergunta: 'Muito Difícil',     opcoes: ['Muito difícil manter. Mal consigo respirar, falo apenas algumas palavras.'],   ordem: 9,  ativo: true },
  { tipo: 'pos', campo: 'pse_8',  pergunta: 'Vigoroso Alto',     opcoes: ['No limite. Falta de ar intensa, consigo falar uma frase com dificuldade.'],    ordem: 8,  ativo: true },
  { tipo: 'pos', campo: 'pse_7',  pergunta: 'Vigoroso',          opcoes: ['Desconfortável. Falta de ar, consigo falar uma frase.'],                       ordem: 7,  ativo: true },
  { tipo: 'pos', campo: 'pse_6',  pergunta: 'Moderado Alto',     opcoes: ['Cada vez mais desafiador. Conversa curta possível com esforço.'],              ordem: 6,  ativo: true },
  { tipo: 'pos', campo: 'pse_5',  pergunta: 'Moderado',          opcoes: ['Respiração pesada. Consigo manter uma conversa curta.'],                      ordem: 5,  ativo: true },
  { tipo: 'pos', campo: 'pse_4',  pergunta: 'Moderado Leve',     opcoes: ['Um pouco desconfortável. Respiração profunda, conversa possível.'],            ordem: 4,  ativo: true },
  { tipo: 'pos', campo: 'pse_3',  pergunta: 'Leve',              opcoes: ['Confortável. Fácil respirar e manter uma conversa.'],                         ordem: 3,  ativo: true },
  { tipo: 'pos', campo: 'pse_2',  pergunta: 'Muito Leve',        opcoes: ['Muito confortável. Poderia manter por horas.'],                               ordem: 2,  ativo: true },
  { tipo: 'pos', campo: 'pse_1',  pergunta: 'Quase Sem Esforço', opcoes: ['Quase nenhum esforço, mais do que dormir ou ver TV.'],                        ordem: 1,  ativo: true },
]

type MergedItem = Omit<ConfigItem, 'id' | 'clube_id' | 'created_at'> & { id?: string; customizado: boolean }

function mergeItens(
  defaults: Omit<ConfigItem, 'id' | 'clube_id' | 'created_at'>[],
  customizados: ConfigItem[]
): MergedItem[] {
  return defaults.map((d) => {
    const custom = customizados.find((c) => c.campo === d.campo)
    return custom ? { ...custom, customizado: true } : { ...d, customizado: false }
  })
}

// ─── Card de item editável ────────────────────────────────────────────────────

function ItemCard({ item, tipo, onSalvo }: { item: MergedItem; tipo: 'pre' | 'pos'; onSalvo: () => void }) {
  const [editando, setEditando] = useState(false)
  const [pergunta, setPergunta] = useState(item.pergunta)
  // Para pre: array de 5 strings. Para pos: 1 string (descricao)
  const [opcoes, setOpcoes] = useState<string[]>(
    tipo === 'pre'
      ? [...item.opcoes, '', '', '', ''].slice(0, 5)
      : [item.opcoes[0] ?? '']
  )
  const [ativo, setAtivo] = useState(item.ativo)
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  const numero = tipo === 'pos' ? item.ordem : null
  const corPse = numero ? PSE_CORES[numero] : null
  const pseTextoEscuro = numero !== null && numero <= 6

  function setOpcao(i: number, val: string) {
    setOpcoes((prev) => prev.map((o, idx) => (idx === i ? val : o)))
  }

  async function salvar() {
    const opcoesLimpas = opcoes.map((o) => o.trim())
    if (!pergunta.trim()) { setErro('O texto da pergunta é obrigatório.'); return }
    if (tipo === 'pre' && opcoesLimpas.some((o) => !o)) { setErro('Preencha todos os 5 rótulos de resposta.'); return }
    if (tipo === 'pos' && !opcoesLimpas[0]) { setErro('A descrição do nível é obrigatória.'); return }
    setErro(null)
    setSalvando(true)
    const result = await salvarConfigFormulario({
      id: item.id, tipo, campo: item.campo,
      pergunta: pergunta.trim(), opcoes: opcoesLimpas, ordem: item.ordem, ativo,
    })
    setSalvando(false)
    if (result?.error) { setErro(typeof result.error === 'string' ? result.error : 'Erro ao salvar.'); return }
    setEditando(false)
    onSalvo()
  }

  function cancelar() {
    setPergunta(item.pergunta)
    setOpcoes(tipo === 'pre' ? [...item.opcoes, '', '', '', ''].slice(0, 5) : [item.opcoes[0] ?? ''])
    setAtivo(item.ativo)
    setErro(null)
    setEditando(false)
  }

  async function toggleAtivo() {
    const novoAtivo = !ativo
    setAtivo(novoAtivo)
    await salvarConfigFormulario({ id: item.id, tipo, campo: item.campo, pergunta: item.pergunta, opcoes: item.opcoes, ordem: item.ordem, ativo: novoAtivo })
    onSalvo()
  }

  return (
    <div className={cn('rounded-xl border-2 bg-white transition-all', editando ? 'border-brand-950' : item.customizado ? 'border-brand-300' : 'border-brand-200')}>
      {/* Cabeçalho */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-brand-100">
        <GripVertical className="h-4 w-4 shrink-0 text-brand-300 cursor-grab" />

        {tipo === 'pre' ? (
          <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white', CORES_PRE[(item.ordem - 1) % 5])}>
            {item.ordem}
          </span>
        ) : (
          <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-black', corPse, pseTextoEscuro ? 'text-gray-900' : 'text-white')}>
            {numero}
          </span>
        )}

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-brand-950 truncate">{item.pergunta}</p>
          <p className="text-[11px] text-brand-400 mt-0.5">
            <code className="bg-brand-50 border border-brand-200 px-1 rounded text-brand-600">{item.campo}</code>
            {item.customizado && <span className="ml-2 text-brand-500">• personalizado</span>}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!editando && (
            <>
              <button type="button" onClick={toggleAtivo} title={ativo ? 'Ocultar' : 'Mostrar'} className="rounded p-1.5 hover:bg-brand-100 text-brand-500 hover:text-brand-950 transition-colors">
                {ativo ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => setEditando(true)} className="rounded p-1.5 hover:bg-brand-100 text-brand-500 hover:text-brand-950 transition-colors" title="Editar">
                <Pencil className="h-4 w-4" />
              </button>
            </>
          )}
          {editando && (
            <>
              <button type="button" onClick={salvar} disabled={salvando} className="rounded p-1.5 bg-brand-950 text-white hover:bg-brand-800 transition-colors">
                <Check className="h-4 w-4" />
              </button>
              <button type="button" onClick={cancelar} className="rounded p-1.5 hover:bg-brand-100 text-brand-500 transition-colors">
                <X className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Preview (modo visualização) */}
      {!editando && (
        <div className="px-4 py-3">
          {tipo === 'pre' ? (
            <div className="flex gap-3 flex-wrap">
              {item.opcoes.map((op, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className={cn('flex h-5 w-5 items-center justify-center rounded-full text-xs', CORES_PRE[i])}>{EMOJIS_PRE[i]}</span>
                  <span className="text-xs text-brand-700">{op}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-brand-500 italic">"{item.opcoes[0]}"</p>
          )}
          {!ativo && (
            <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-100 px-2 py-0.5 text-[11px] text-brand-500">
              <EyeOff className="h-3 w-3" /> Oculto no formulário
            </p>
          )}
        </div>
      )}

      {/* Formulário de edição */}
      {editando && (
        <div className="px-4 py-4 flex flex-col gap-4">
          {/* Tipo + Posição (readonly) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-brand-400 mb-1">Tipo</label>
              <div className="flex items-center h-9 rounded-md border border-brand-200 bg-brand-50 px-3 text-sm text-brand-600">
                {tipo === 'pre' ? 'Pré-treino' : 'Pós-treino (PSE)'}
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-brand-400 mb-1">Posição</label>
              <div className="flex items-center h-9 rounded-md border border-brand-200 bg-brand-50 px-3 text-sm text-brand-600">
                {item.ordem}º
              </div>
            </div>
          </div>

          {/* Pergunta */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-brand-400 mb-1">
              {tipo === 'pre' ? 'Pergunta exibida ao atleta' : 'Nome do nível de intensidade'}
            </label>
            <textarea
              value={pergunta}
              onChange={(e) => setPergunta(e.target.value)}
              rows={2}
              className="w-full rounded-md border border-brand-300 bg-brand-100 px-3 py-2 text-sm text-brand-950 placeholder:text-brand-500 focus:border-brand-950 focus:bg-white focus:outline-none resize-none"
            />
          </div>

          {/* Opções */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-brand-400 mb-2">
              {tipo === 'pre' ? 'Rótulos de resposta' : 'Descrição do nível'}
            </label>

            {tipo === 'pre' ? (
              <div className="flex flex-col gap-2">
                {opcoes.map((op, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base', CORES_PRE[i])}>
                      {EMOJIS_PRE[i]}
                    </span>
                    <Input
                      value={op}
                      onChange={(e) => setOpcao(i, e.target.value)}
                      placeholder={`Rótulo ${i + 1}`}
                      className="flex-1"
                    />
                  </div>
                ))}
                <p className="mt-1 flex items-center gap-1 text-[11px] text-brand-500">
                  <Info className="h-3 w-3 shrink-0" />
                  Os emojis são fixos — apenas os textos são personalizáveis.
                </p>
              </div>
            ) : (
              <textarea
                value={opcoes[0] ?? ''}
                onChange={(e) => setOpcoes([e.target.value])}
                placeholder="Ex: Impossível continuar. Completamente sem fôlego..."
                rows={3}
                className="w-full rounded-md border border-brand-300 bg-brand-100 px-3 py-2 text-sm text-brand-950 placeholder:text-brand-500 focus:border-brand-950 focus:bg-white focus:outline-none resize-none"
              />
            )}
          </div>

          {/* Visível */}
          <div className="flex items-center gap-3">
            <label className="text-[11px] font-semibold uppercase tracking-widest text-brand-400">Visível no formulário</label>
            <button
              type="button"
              onClick={() => setAtivo(!ativo)}
              className={cn('relative inline-flex h-5 w-9 items-center rounded-full transition-colors', ativo ? 'bg-brand-950' : 'bg-brand-300')}
            >
              <span className={cn('inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform', ativo ? 'translate-x-4' : 'translate-x-1')} />
            </button>
            <span className="text-xs text-brand-500">{ativo ? 'Sim' : 'Não'}</span>
          </div>

          {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{erro}</p>}
        </div>
      )}
    </div>
  )
}

// ─── Tab de formulário ────────────────────────────────────────────────────────

function FormularioTab({ tipo, customizados, onRefresh }: { tipo: 'pre' | 'pos'; customizados: ConfigItem[]; onRefresh: () => void }) {
  const defaults = tipo === 'pre' ? DEFAULTS_PRE : DEFAULTS_PSE
  const itens = mergeItens(defaults, customizados)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-brand-400" />
        <p className="text-xs text-brand-600">
          {tipo === 'pre'
            ? 'Personalize o texto da pergunta e os rótulos de cada opção. Os emojis e cores são fixos.'
            : 'Personalize o nome e a descrição de cada nível da escala PSE (1–10). As cores são fixas.'}
          {' '}Use <Eye className="inline h-3 w-3" /> para ocultar uma pergunta sem removê-la.
        </p>
      </div>

      {itens.map((item) => (
        <ItemCard key={item.campo} item={item} tipo={tipo} onSalvo={onRefresh} />
      ))}
    </div>
  )
}

// ─── Componente principal ─────────────────────────────────────────────────────

export function FormularioConfig({ itens: itensIniciais }: { itens: ConfigItem[] }) {
  const [aba, setAba] = useState<'pre' | 'pos'>('pre')
  const [tick, setTick] = useState(0)
  const refresh = () => setTick((t) => t + 1)

  const itensFiltrados = itensIniciais.filter((i) => i.tipo === aba)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-1 rounded-lg border border-brand-300 bg-brand-100 p-1 w-fit">
        {(['pre', 'pos'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setAba(t)}
            className={cn(
              'rounded-md px-4 py-1.5 text-sm font-medium transition-all',
              aba === t ? 'bg-white text-brand-950 shadow-sm' : 'text-brand-500 hover:text-brand-800'
            )}
          >
            {t === 'pre' ? 'Pré-treino' : 'Pós-treino (PSE)'}
          </button>
        ))}
      </div>

      <FormularioTab key={`${aba}-${tick}`} tipo={aba} customizados={itensFiltrados} onRefresh={refresh} />
    </div>
  )
}
