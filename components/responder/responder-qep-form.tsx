'use client'

import { useState } from 'react'
import { User } from 'lucide-react'
import { enviarQepPublico } from '@/app/responder/actions'
import { Button } from '@/components/ui/button'
import { CachedImg } from '@/components/shared/cached-img'
import { cn } from '@/lib/utils'
import type { Posicao } from '@/types/database.types'

interface AtletaResumo {
  id: string
  nome_profissional: string
  posicao: Posicao
  foto_url: string | null
}

// ─── Pre-treino ───────────────────────────────────────────────────────────────

const EMOJIS = ['😩', '😕', '😐', '🙂', '😄']
const CORES = [
  'bg-red-500 text-white border-red-500',
  'bg-yellow-400 text-gray-900 border-yellow-400',
  'bg-gray-400 text-white border-gray-400',
  'bg-blue-400 text-white border-blue-400',
  'bg-green-500 text-white border-green-500',
]
const CORES_ANEL = [
  'ring-red-500',
  'ring-yellow-400',
  'ring-gray-400',
  'ring-blue-400',
  'ring-green-500',
]

const QUESTOES_PRE = [
  {
    campo: 'qualidade_sono' as const,
    pergunta: 'Como foi a qualidade da sua noite de sono?',
    opcoes: ['Péssima', 'Ruim', 'Normal', 'Boa', 'Ótima'],
  },
  {
    campo: 'fadiga' as const,
    pergunta: 'Como está sua fadiga/cansaço hoje?',
    opcoes: ['Cansado', 'Recuperando', 'Normal', 'Boa', 'Ótima'],
  },
  {
    campo: 'dor_muscular_geral' as const,
    pergunta: 'Como está a sua dor muscular hoje?',
    opcoes: ['Dor Geral', 'Dolorido', 'Normal', 'Boa', 'Ótima'],
  },
  {
    campo: 'nivel_estresse' as const,
    pergunta: 'Como está o seu nível de stress hoje?',
    opcoes: ['Péssimo', 'Ruim', 'Normal', 'Bom', 'Ótimo'],
  },
  {
    campo: 'humor' as const,
    pergunta: 'Como está o seu humor hoje?',
    opcoes: ['Péssimo', 'Ruim', 'Normal', 'Bom', 'Ótimo'],
  },
]

type CamposQepPre = 'qualidade_sono' | 'fadiga' | 'dor_muscular_geral' | 'nivel_estresse' | 'humor'

function FormPreTreino({ atleta, onSucesso }: { atleta: AtletaResumo; onSucesso: () => void }) {
  const [valores, setValores] = useState<Record<CamposQepPre, number | null>>({
    qualidade_sono: null,
    fadiga: null,
    dor_muscular_geral: null,
    nivel_estresse: null,
    humor: null,
  })
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const todoPreenchido = Object.values(valores).every((v) => v !== null)

  async function enviar() {
    if (!todoPreenchido) { setErro('Responda todas as perguntas antes de enviar.'); return }
    setErro(null)
    setEnviando(true)
    const result = await enviarQepPublico({
      atleta_id: atleta.id,
      tipo: 'pre',
      fadiga: valores.fadiga!,
      qualidade_sono: valores.qualidade_sono!,
      dor_muscular_geral: valores.dor_muscular_geral!,
      nivel_estresse: valores.nivel_estresse!,
      humor: valores.humor!,
    })
    setEnviando(false)
    if (result?.error) { setErro(typeof result.error === 'string' ? result.error : 'Erro ao enviar.'); return }
    onSucesso()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-lg bg-gray-50 border border-gray-200 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">Escala de avaliação</p>
        <div className="flex gap-2 flex-wrap">
          {[1, 2, 3, 4, 5].map((v) => (
            <div key={v} className="flex items-center gap-1.5">
              <span className={cn('flex h-7 w-7 items-center justify-center rounded-full text-sm', CORES[v - 1])}>{EMOJIS[v - 1]}</span>
              <span className="text-xs text-gray-500">= {v}</span>
            </div>
          ))}
        </div>
      </div>

      {QUESTOES_PRE.map(({ campo, pergunta, opcoes }) => (
        <div key={campo}>
          <p className="mb-3 text-sm font-medium text-gray-900">{pergunta}</p>
          <div className="flex gap-2">
            {opcoes.map((label, i) => {
              const valor = i + 1
              const selecionado = valores[campo] === valor
              return (
                <button
                  key={valor}
                  type="button"
                  onClick={() => setValores((prev) => ({ ...prev, [campo]: valor }))}
                  className={cn(
                    'flex flex-1 flex-col items-center gap-1 rounded-lg border-2 py-2 px-1 transition-all',
                    selecionado ? cn(CORES[i], 'ring-2 ring-offset-1', CORES_ANEL[i]) : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                  )}
                >
                  <span className="text-xl leading-none">{EMOJIS[i]}</span>
                  <span className="text-[10px] font-medium leading-tight text-center">{label}</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {erro && <p className="text-sm text-red-600">{erro}</p>}

      <button
        type="button"
        onClick={enviar}
        disabled={enviando || !todoPreenchido}
        className={cn(
          'w-full rounded-lg py-3 text-sm font-semibold transition-colors',
          todoPreenchido
            ? 'bg-green-600 text-white hover:bg-green-700'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        )}
      >
        {enviando ? 'Enviando...' : '✓ Concluir questionário'}
      </button>
    </div>
  )
}

// ─── Pos-treino (PSE) ─────────────────────────────────────────────────────────

const PSE_ITENS = [
  { valor: 10, intensidade: 'Atividade de Esforço Máximo', descricao: 'Impossível continuar. Completamente sem fôlego, incapaz de falar.', cor: 'bg-red-700 text-white', corBorda: 'border-red-700', corAnel: 'ring-red-700' },
  { valor: 9, intensidade: 'Atividade Muito Difícil', descricao: 'Muito difícil manter a intensidade. Mal consigo respirar.', cor: 'bg-red-500 text-white', corBorda: 'border-red-500', corAnel: 'ring-red-500' },
  { valor: 8, intensidade: 'Atividade Vigorosa', descricao: 'No limite do desconfortável. Falta de ar, consigo falar uma frase.', cor: 'bg-orange-500 text-white', corBorda: 'border-orange-500', corAnel: 'ring-orange-500' },
  { valor: 7, intensidade: 'Atividade Vigorosa', descricao: 'No limite do desconfortável. Falta de ar, consigo falar uma frase.', cor: 'bg-orange-500 text-white', corBorda: 'border-orange-500', corAnel: 'ring-orange-500' },
  { valor: 6, intensidade: 'Atividade Moderada', descricao: 'Ainda um pouco confortável, mas cada vez mais desafiador.', cor: 'bg-yellow-400 text-gray-900', corBorda: 'border-yellow-400', corAnel: 'ring-yellow-400' },
  { valor: 5, intensidade: 'Atividade Moderada', descricao: 'Respirar profundo, posso manter uma conversa curta.', cor: 'bg-yellow-400 text-gray-900', corBorda: 'border-yellow-400', corAnel: 'ring-yellow-400' },
  { valor: 4, intensidade: 'Atividade Moderada', descricao: 'Respirar profundo, posso manter uma conversa curta.', cor: 'bg-yellow-400 text-gray-900', corBorda: 'border-yellow-400', corAnel: 'ring-yellow-400' },
  { valor: 3, intensidade: 'Atividade Leve', descricao: 'Fácil de respirar e manter uma conversa.', cor: 'bg-cyan-400 text-gray-900', corBorda: 'border-cyan-400', corAnel: 'ring-cyan-400' },
  { valor: 2, intensidade: 'Atividade Leve', descricao: 'Parece que podemos manter durante horas.', cor: 'bg-cyan-400 text-gray-900', corBorda: 'border-cyan-400', corAnel: 'ring-cyan-400' },
  { valor: 1, intensidade: 'Atividade Muito Leve', descricao: 'Quase nenhum esforço, mais do que dormir, ver TV, etc.', cor: 'bg-cyan-200 text-gray-800', corBorda: 'border-cyan-200', corAnel: 'ring-cyan-300' },
]

function FormPosTreino({ atleta, onSucesso }: { atleta: AtletaResumo; onSucesso: () => void }) {
  const [pse, setPse] = useState<number | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviar() {
    if (!pse) { setErro('Selecione sua percepção de esforço antes de enviar.'); return }
    setErro(null)
    setEnviando(true)
    const result = await enviarQepPublico({
      atleta_id: atleta.id,
      tipo: 'pos',
      fadiga: 0,
      qualidade_sono: 0,
      dor_muscular_geral: 0,
      nivel_estresse: 0,
      humor: 0,
      recuperacao: pse,
    })
    setEnviando(false)
    if (result?.error) { setErro(typeof result.error === 'string' ? result.error : 'Erro ao enviar.'); return }
    onSucesso()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg bg-gray-50 border border-gray-200 p-4">
        <p className="text-sm font-semibold text-gray-900 mb-1">Escala PSE — Percepção Subjetiva do Esforço</p>
        <p className="text-xs text-gray-500">Selecione o número que melhor representa como foi a intensidade do treino de hoje.</p>
      </div>

      <p className="text-sm font-medium text-gray-900">Como você percebeu o esforço do treino hoje?</p>

      <div className="flex flex-col gap-2">
        {PSE_ITENS.map(({ valor, intensidade, descricao, cor, corBorda, corAnel }) => {
          const selecionado = pse === valor
          return (
            <button
              key={valor}
              type="button"
              onClick={() => setPse(valor)}
              className={cn(
                'flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-all',
                selecionado ? cn(cor, 'border-transparent ring-2 ring-offset-1', corAnel) : 'border-gray-200 bg-white hover:border-gray-300'
              )}
            >
              <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg font-bold', selecionado ? 'bg-white/20' : cor)}>
                {valor}
              </span>
              <div>
                <p className={cn('text-sm font-semibold', selecionado ? '' : 'text-gray-900')}>{intensidade}</p>
                <p className={cn('text-xs leading-tight', selecionado ? 'opacity-80' : 'text-gray-500')}>{descricao}</p>
              </div>
            </button>
          )
        })}
      </div>

      {erro && <p className="text-sm text-red-600">{erro}</p>}

      <button
        type="button"
        onClick={enviar}
        disabled={enviando || !pse}
        className={cn(
          'w-full rounded-lg py-3 text-sm font-semibold transition-colors',
          pse ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        )}
      >
        {enviando ? 'Enviando...' : '✓ Concluir questionário'}
      </button>
    </div>
  )
}

// ─── Wrapper principal ────────────────────────────────────────────────────────

export function ResponderQepForm({ tipo, atleta }: { tipo: 'pre' | 'pos'; atleta: AtletaResumo }) {
  const [sucesso, setSucesso] = useState(false)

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
      <div className="flex items-center gap-3">
        {atleta.foto_url ? (
          <CachedImg src={atleta.foto_url} alt={atleta.nome_profissional} className="h-12 w-12 shrink-0 rounded-full object-cover object-top" />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <User className="h-5 w-5" strokeWidth={1.5} />
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-gray-900">{atleta.nome_profissional}</p>
          <p className="text-xs text-gray-500">{atleta.posicao}</p>
        </div>
      </div>

      {tipo === 'pre'
        ? <FormPreTreino atleta={atleta} onSucesso={() => setSucesso(true)} />
        : <FormPosTreino atleta={atleta} onSucesso={() => setSucesso(true)} />
      }
    </div>
  )
}
