'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import { partidaSchema, type PartidaInput } from '@/lib/validations/partida'
import { criarPartida, editarPartida } from '@/app/(app)/minutagem/actions'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { Database } from '@/types/database.types'

interface Torneio { id: string; nome: string; temporada: number }
type Partida = Database['public']['Tables']['partidas']['Row']

const LOCAIS = [
  { value: 'Casa',   emoji: '🏠', label: 'Casa' },
  { value: 'Fora',   emoji: '✈️', label: 'Fora' },
  { value: 'Neutro', emoji: '⚖️', label: 'Neutro' },
] as const

export function PartidaForm({
  onSuccess,
  torneios,
  partidaExistente,
}: {
  onSuccess: () => void
  torneios: Torneio[]
  partidaExistente?: Partida
}) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const editando = !!partidaExistente

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PartidaInput>({
    resolver: zodResolver(partidaSchema),
    defaultValues: {
      data: partidaExistente?.data ?? format(new Date(), 'yyyy-MM-dd'),
      adversario: partidaExistente?.adversario ?? '',
      local: (partidaExistente?.local as PartidaInput['local']) ?? 'Casa',
      campeonato: partidaExistente?.campeonato ?? '',
      gols_marcados: partidaExistente?.gols_marcados ?? 0,
      gols_sofridos: partidaExistente?.gols_sofridos ?? 0,
    },
  })

  const localAtual = watch('local')
  const campeonatoAtual = watch('campeonato')

  async function onSubmit(values: PartidaInput) {
    setServerError(null)
    const result = editando
      ? await editarPartida(partidaExistente.id, values)
      : await criarPartida(values)
    if (result?.error) { setServerError(result.error); return }
    router.refresh()
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">

      {/* Data */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold uppercase tracking-widest text-brand-500">📅 Data</label>
        <Input type="date" {...register('data')} />
        {errors.data && <p className="text-xs text-red-500">{errors.data.message}</p>}
      </div>

      {/* Adversário */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold uppercase tracking-widest text-brand-500">⚽ Adversário</label>
        <Input placeholder="Ex: Flamengo" {...register('adversario')} />
        {errors.adversario && <p className="text-xs text-red-500">{errors.adversario.message}</p>}
      </div>

      {/* Local */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold uppercase tracking-widest text-brand-500">📍 Local</label>
        <div className="flex gap-2">
          {LOCAIS.map(({ value, emoji, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setValue('local', value)}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-lg border-2 py-2.5 text-sm font-medium transition-all',
                localAtual === value
                  ? 'border-brand-950 bg-brand-950 text-white'
                  : 'border-brand-200 bg-white text-brand-700 hover:border-brand-400'
              )}
            >
              <span>{emoji}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Campeonato */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold uppercase tracking-widest text-brand-500">🏆 Campeonato</label>
        {torneios.length > 0 ? (
          <Select value={campeonatoAtual ?? ''} onValueChange={(v) => setValue('campeonato', v)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione o campeonato" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">— Sem campeonato —</SelectItem>
              {torneios.map((t) => (
                <SelectItem key={t.id} value={t.nome}>
                  {t.nome} · {t.temporada}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <div className="rounded-md border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-500">
            Nenhum campeonato cadastrado.{' '}
            <a href="/configuracoes" className="underline hover:text-brand-950">Cadastrar em Configurações</a>
          </div>
        )}
      </div>

      {/* Placar */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold uppercase tracking-widest text-brand-500">🥅 Placar</label>
        <div className="flex items-center justify-center gap-4">
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-medium uppercase tracking-wide text-brand-500">Nossos gols</span>
            <input
              type="number" min={0}
              {...register('gols_marcados', { valueAsNumber: true })}
              className="w-20 rounded-lg border border-brand-300 bg-brand-50 px-2 py-2 text-center text-2xl font-bold text-brand-950 focus:border-brand-950 focus:bg-white focus:outline-none"
            />
          </div>
          <span className="mt-5 text-2xl font-bold text-brand-300">×</span>
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-medium uppercase tracking-wide text-brand-500">Gols sofridos</span>
            <input
              type="number" min={0}
              {...register('gols_sofridos', { valueAsNumber: true })}
              className="w-20 rounded-lg border border-brand-300 bg-brand-50 px-2 py-2 text-center text-2xl font-bold text-brand-950 focus:border-brand-950 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {serverError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Salvando...' : editando ? 'Salvar alterações' : 'Registrar partida'}
      </Button>
    </form>
  )
}
