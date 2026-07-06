'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { User, Calendar } from 'lucide-react'
import { enviarQepPublico } from '@/app/responder/actions'
import { CachedImg } from '@/components/shared/cached-img'
import { cn } from '@/lib/utils'
import type { Posicao } from '@/types/database.types'

interface AtletaResumo {
  id: string
  nome_profissional: string
  posicao: Posicao
  foto_url: string | null
}

export interface ConfigQepItem {
  campo: string
  pergunta: string
  opcoes: string[]
  ordem: number
  ativo: boolean
}

// ─── Defaults (usados quando banco não tem config) ────────────────────────────

const OPCOES_ESCALA = [
  { emoji: '😩', cor: 'bg-red-500 text-white',     anel: 'ring-red-500' },
  { emoji: '😕', cor: 'bg-yellow-400 text-gray-900', anel: 'ring-yellow-400' },
  { emoji: '😐', cor: 'bg-gray-400 text-white',     anel: 'ring-gray-400' },
  { emoji: '🙂', cor: 'bg-blue-400 text-white',     anel: 'ring-blue-400' },
  { emoji: '😄', cor: 'bg-green-500 text-white',    anel: 'ring-green-500' },
]

const DEFAULTS_PRE: ConfigQepItem[] = [
  { campo: 'qualidade_sono',     pergunta: 'Como foi a qualidade da sua noite de sono?', opcoes: ['Péssima','Ruim','Normal','Boa','Ótima'],     ordem: 1, ativo: true },
  { campo: 'fadiga',             pergunta: 'Como está sua fadiga/cansaço hoje?',          opcoes: ['Cansado','Recuperando','Normal','Boa','Ótima'],   ordem: 2, ativo: true },
  { campo: 'dor_muscular_geral', pergunta: 'Como está a sua dor muscular hoje?',          opcoes: ['Dor Geral','Dolorido','Normal','Boa','Ótima'],   ordem: 3, ativo: true },
  { campo: 'nivel_estresse',     pergunta: 'Como está o seu nível de stress hoje?',       opcoes: ['Péssimo','Ruim','Normal','Bom','Ótimo'],      ordem: 4, ativo: true },
  { campo: 'humor',              pergunta: 'Como está o seu humor hoje?',                 opcoes: ['Péssimo','Ruim','Normal','Bom','Ótimo'],      ordem: 5, ativo: true },
]

const DEFAULTS_PSE: ConfigQepItem[] = [
  { campo: 'pse_10', pergunta: 'Esforço Máximo',    opcoes: ['Impossível continuar. Completamente sem fôlego, incapaz de falar.'],           ordem: 10, ativo: true },
  { campo: 'pse_9',  pergunta: 'Muito Difícil',     opcoes: ['Muito difícil manter. Mal consigo respirar, falo apenas algumas palavras.'],   ordem: 9,  ativo: true },
  { campo: 'pse_8',  pergunta: 'Vigoroso Alto',     opcoes: ['No limite. Falta de ar intensa, consigo falar uma frase com dificuldade.'],    ordem: 8,  ativo: true },
  { campo: 'pse_7',  pergunta: 'Vigoroso',          opcoes: ['Desconfortável. Falta de ar, consigo falar uma frase.'],                       ordem: 7,  ativo: true },
  { campo: 'pse_6',  pergunta: 'Moderado Alto',     opcoes: ['Cada vez mais desafiador. Conversa curta possível com esforço.'],              ordem: 6,  ativo: true },
  { campo: 'pse_5',  pergunta: 'Moderado',          opcoes: ['Respiração pesada. Consigo manter uma conversa curta.'],                      ordem: 5,  ativo: true },
  { campo: 'pse_4',  pergunta: 'Moderado Leve',     opcoes: ['Um pouco desconfortável. Respiração profunda, conversa possível.'],            ordem: 4,  ativo: true },
  { campo: 'pse_3',  pergunta: 'Leve',              opcoes: ['Confortável. Fácil respirar e manter uma conversa.'],                         ordem: 3,  ativo: true },
  { campo: 'pse_2',  pergunta: 'Muito Leve',        opcoes: ['Muito confortável. Poderia manter por horas.'],                               ordem: 2,  ativo: true },
  { campo: 'pse_1',  pergunta: 'Quase Sem Esforço', opcoes: ['Quase nenhum esforço, mais do que dormir ou ver TV.'],                        ordem: 1,  ativo: true },
]

const PSE_CORES: Record<number, { cor: string; texto: string }> = {
  10: { cor: 'bg-red-800',    texto: 'text-white' },
  9:  { cor: 'bg-red-600',    texto: 'text-white' },
  8:  { cor: 'bg-orange-600', texto: 'text-white' },
  7:  { cor: 'bg-orange-400', texto: 'text-white' },
  6:  { cor: 'bg-amber-400',  texto: 'text-gray-900' },
  5:  { cor: 'bg-yellow-400', texto: 'text-gray-900' },
  4:  { cor: 'bg-yellow-200', texto: 'text-gray-900' },
  3:  { cor: 'bg-cyan-400',   texto: 'text-gray-900' },
  2:  { cor: 'bg-cyan-200',   texto: 'text-gray-900' },
  1:  { cor: 'bg-sky-100',    texto: 'text-gray-700' },
}

function resolveConfig(banco: ConfigQepItem[], defaults: ConfigQepItem[]): ConfigQepItem[] {
  return defaults
    .map((d) => {
      const custom = banco.find((b) => b.campo === d.campo)
      return custom ?? d
    })
    .filter((item) => item.ativo)
    .sort((a, b) => a.ordem - b.ordem)
}

// ─── Pré-treino ────────────────────────────────────────────────────────────────

type CamposQepPre = 'qualidade_sono' | 'fadiga' | 'dor_muscular_geral' | 'nivel_estresse' | 'humor'
const CAMPOS_PRE: CamposQepPre[] = ['qualidade_sono', 'fadiga', 'dor_muscular_geral', 'nivel_estresse', 'humor']

function FormPreTreino({ atleta, config, onSucesso }: { atleta: AtletaResumo; config: ConfigQepItem[]; onSucesso: () => void }) {
  const [valores, setValores] = useState<Record<CamposQepPre, number | null>>({
    qualidade_sono: null, fadiga: null, dor_muscular_geral: null, nivel_estresse: null, humor: null,
  })
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const camposAtivos = config.filter((c) => CAMPOS_PRE.includes(c.campo as CamposQepPre))
  const todoPreenchido = camposAtivos.every((c) => valores[c.campo as CamposQepPre] !== null)

  async function enviar() {
    if (!todoPreenchido) { setErro('Responda todas as perguntas antes de enviar.'); return }
    setErro(null)
    setEnviando(true)
    const result = await enviarQepPublico({
      atleta_id: atleta.id, tipo: 'pre',
      fadiga: valores.fadiga ?? 0,
      qualidade_sono: valores.qualidade_sono ?? 0,
      dor_muscular_geral: valores.dor_muscular_geral ?? 0,
      nivel_estresse: valores.nivel_estresse ?? 0,
      humor: valores.humor ?? 0,
    })
    setEnviando(false)
    if (result?.error) { setErro(typeof result.error === 'string' ? result.error : 'Erro ao enviar.'); return }
    onSucesso()
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Legenda */}
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-gray-400">Escala de avaliação</p>
        <div className="grid grid-cols-5 gap-1.5 text-center">
          {OPCOES_ESCALA.map(({ emoji, cor }, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className={cn('flex h-8 w-8 items-center justify-center rounded-full text-base', cor)}>{emoji}</span>
              <span className="text-[10px] font-medium text-gray-500">{i + 1}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Perguntas */}
      {camposAtivos.map(({ campo, pergunta, opcoes }, idx) => {
        const campoTyped = campo as CamposQepPre
        const respondido = valores[campoTyped] !== null
        return (
          <div key={campo} className={cn('rounded-xl border-2 p-4 transition-colors', respondido ? 'border-gray-300 bg-white' : 'border-gray-200 bg-white')}>
            <p className="mb-3 text-sm font-semibold text-gray-800">
              <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-[10px] font-bold text-white">{idx + 1}</span>
              {pergunta}
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {opcoes.slice(0, 5).map((label, i) => {
                const valor = i + 1
                const selecionado = valores[campoTyped] === valor
                const { emoji, cor, anel } = OPCOES_ESCALA[i]
                return (
                  <button
                    key={valor}
                    type="button"
                    onClick={() => setValores((prev) => ({ ...prev, [campoTyped]: valor }))}
                    className={cn(
                      'flex flex-col items-center gap-1 rounded-lg border-2 py-2.5 px-1 transition-all',
                      selecionado
                        ? cn(cor, 'border-transparent ring-2 ring-offset-1', anel)
                        : 'border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300 hover:bg-white'
                    )}
                  >
                    <span className="text-lg leading-none">{emoji}</span>
                    <span className="text-[10px] font-medium leading-tight text-center">{label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}

      {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{erro}</p>}

      <button
        type="button"
        onClick={enviar}
        disabled={enviando || !todoPreenchido}
        className={cn(
          'w-full rounded-xl py-4 text-sm font-bold tracking-wide transition-all',
          todoPreenchido ? 'bg-green-600 text-white shadow-md hover:bg-green-700 active:scale-[0.99]' : 'cursor-not-allowed bg-gray-200 text-gray-400'
        )}
      >
        {enviando ? 'Enviando...' : '✓ Concluir questionário'}
      </button>
    </div>
  )
}

// ─── Pós-treino (PSE) ─────────────────────────────────────────────────────────

function FormPosTreino({ atleta, config, onSucesso }: { atleta: AtletaResumo; config: ConfigQepItem[]; onSucesso: () => void }) {
  const [pse, setPse] = useState<number | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviar() {
    if (!pse) { setErro('Selecione sua percepção de esforço antes de enviar.'); return }
    setErro(null)
    setEnviando(true)
    const result = await enviarQepPublico({
      atleta_id: atleta.id, tipo: 'pos',
      fadiga: 0, qualidade_sono: 0, dor_muscular_geral: 0, nivel_estresse: 0, humor: 0,
      recuperacao: pse,
    })
    setEnviando(false)
    if (result?.error) { setErro(typeof result.error === 'string' ? result.error : 'Erro ao enviar.'); return }
    onSucesso()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
        <p className="text-sm font-semibold text-gray-900">Escala PSE — Percepção Subjetiva do Esforço</p>
        <p className="mt-0.5 text-xs text-gray-500">Como você percebeu a intensidade do treino hoje?</p>
      </div>

      <div className="flex flex-col gap-2">
        {config.map((item) => {
          const valor = item.ordem
          const { cor, texto } = PSE_CORES[valor] ?? { cor: 'bg-gray-200', texto: 'text-gray-900' }
          const selecionado = pse === valor
          const descricao = item.opcoes[0] ?? ''
          return (
            <button
              key={item.campo}
              type="button"
              onClick={() => setPse(valor)}
              className={cn(
                'flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition-all',
                selecionado ? cn(cor, texto, 'border-transparent shadow-md ring-2 ring-offset-1 ring-gray-900') : 'border-gray-200 bg-white hover:border-gray-300'
              )}
            >
              <span className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xl font-black',
                selecionado ? 'bg-black/10' : cn(cor, texto)
              )}>
                {valor}
              </span>
              <div className="min-w-0">
                <p className={cn('text-sm font-semibold leading-tight', selecionado ? '' : 'text-gray-900')}>{item.pergunta}</p>
                <p className={cn('text-xs leading-snug', selecionado ? 'opacity-75' : 'text-gray-500')}>{descricao}</p>
              </div>
            </button>
          )
        })}
      </div>

      {erro && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{erro}</p>}

      <button
        type="button"
        onClick={enviar}
        disabled={enviando || !pse}
        className={cn(
          'w-full rounded-xl py-4 text-sm font-bold tracking-wide transition-all',
          pse ? 'bg-green-600 text-white shadow-md hover:bg-green-700 active:scale-[0.99]' : 'cursor-not-allowed bg-gray-200 text-gray-400'
        )}
      >
        {enviando ? 'Enviando...' : '✓ Concluir questionário'}
      </button>
    </div>
  )
}

// ─── Wrapper principal ────────────────────────────────────────────────────────

export function ResponderQepForm({
  tipo,
  atleta,
  configBanco = [],
}: {
  tipo: 'pre' | 'pos'
  atleta: AtletaResumo
  configBanco?: ConfigQepItem[]
}) {
  const [sucesso, setSucesso] = useState(false)
  const dataHoje = format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })

  const configResolvida = tipo === 'pre'
    ? resolveConfig(configBanco, DEFAULTS_PRE)
    : resolveConfig(configBanco, DEFAULTS_PSE)

  if (sucesso) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <span className="text-5xl">✅</span>
        <p className="text-lg font-semibold text-gray-900">Respostas enviadas!</p>
        <p className="text-sm text-gray-500">{atleta.nome_profissional}, pode fechar esta página. Até a próxima!</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Cabeçalho atleta */}
      <div className="flex items-center gap-3">
        {atleta.foto_url ? (
          <CachedImg src={atleta.foto_url} alt={atleta.nome_profissional} className="h-14 w-14 shrink-0 rounded-full object-cover object-top shadow" />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <User className="h-6 w-6" strokeWidth={1.5} />
          </div>
        )}
        <div>
          <p className="text-base font-bold text-gray-900">{atleta.nome_profissional}</p>
          <p className="text-xs text-gray-500">{atleta.posicao}</p>
        </div>
      </div>

      {/* Data da sessão */}
      <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5">
        <Calendar className="h-4 w-4 shrink-0 text-gray-400" />
        <p className="text-xs font-medium capitalize text-gray-600">{dataHoje}</p>
      </div>

      {tipo === 'pre'
        ? <FormPreTreino atleta={atleta} config={configResolvida} onSucesso={() => setSucesso(true)} />
        : <FormPosTreino atleta={atleta} config={configResolvida} onSucesso={() => setSucesso(true)} />
      }
    </div>
  )
}
