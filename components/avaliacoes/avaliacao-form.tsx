'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown } from 'lucide-react'
import { avaliacaoSchema, type AvaliacaoInput } from '@/lib/validations/avaliacao'
import { createAvaliacao } from '@/app/(app)/avaliacoes/actions'
import type { Database } from '@/types/database.types'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'

type Atleta = Database['public']['Tables']['atletas']['Row']

function Campo({
  name,
  label,
  register,
  step = '0.01',
}: {
  name: keyof AvaliacaoInput
  label: string
  register: ReturnType<typeof useForm<AvaliacaoInput>>['register']
  step?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} type="number" step={step} {...register(name, { valueAsNumber: true })} />
    </div>
  )
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-md border border-brand-300" open>
      <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-medium text-brand-950">
        {titulo}
        <ChevronDown className="h-4 w-4 text-brand-500 transition-transform group-open:rotate-180" />
      </summary>
      <div className="grid grid-cols-2 gap-4 border-t border-brand-200 p-4">{children}</div>
    </details>
  )
}

export function AvaliacaoForm({ atletas, onSuccess }: { atletas: Atleta[]; onSuccess: () => void }) {
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AvaliacaoInput>({
    resolver: zodResolver(avaliacaoSchema),
    defaultValues: {
      numero_avaliacao: 1,
      temporada: new Date().getFullYear(),
    },
  })

  async function onSubmit(values: AvaliacaoInput) {
    setServerError(null)
    const result = await createAvaliacao(values)
    if (result?.error) {
      setServerError('Não foi possível salvar a avaliação.')
      return
    }
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pr-1">
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 flex flex-col gap-1.5">
          <Label>Atleta</Label>
          <Select onValueChange={(value) => setValue('atleta_id', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione o atleta" />
            </SelectTrigger>
            <SelectContent>
              {atletas.map((atleta) => (
                <SelectItem key={atleta.id} value={atleta.id}>
                  {atleta.nome_profissional}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.atleta_id && <p className="text-xs text-brand-700">Selecione um atleta.</p>}
        </div>
        <Campo name="numero_avaliacao" label="Número" register={register} step="1" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="data_coleta">Data</Label>
          <Input id="data_coleta" type="date" {...register('data_coleta')} />
        </div>
        <Campo name="temporada" label="Temporada" register={register} step="1" />
      </div>

      <Secao titulo="Composição corporal">
        <Campo name="peso_kg" label="Peso (kg)" register={register} />
        <Campo name="estatura_m" label="Estatura (m)" register={register} />
        <Campo name="imc" label="IMC" register={register} />
        <Campo name="gordura_pct" label="% Gordura" register={register} />
        <Campo name="massa_magra_pct" label="% Massa magra" register={register} />
        <Campo name="peso_muscular_kg" label="Peso muscular (kg)" register={register} />
        <Campo name="peso_gordura_kg" label="Peso gordura (kg)" register={register} />
        <Campo name="peso_osseo_kg" label="Peso ósseo (kg)" register={register} />
        <Campo name="peso_residual_kg" label="Peso residual (kg)" register={register} />
        <Campo name="peso_ideal_kg" label="Peso ideal (kg)" register={register} />
        <Campo name="dc_subescapular" label="DC subescapular" register={register} />
        <Campo name="dc_tricipital" label="DC tricipital" register={register} />
        <Campo name="dc_supra_iliaca" label="DC supra-ilíaca" register={register} />
        <Campo name="dc_abdominal" label="DC abdominal" register={register} />
        <Campo name="soma_dobras" label="Soma das dobras" register={register} />
        <Campo name="punho_mm" label="Punho (mm)" register={register} />
        <Campo name="femur_mm" label="Fêmur (mm)" register={register} />
      </Secao>

      <Secao titulo="Saltos (SJ, CMJ)">
        <Campo name="sj_cm" label="SJ (cm)" register={register} />
        <Campo name="cmj_cm" label="CMJ (cm)" register={register} />
        <Campo name="cmj_potencia_w" label="Potência CMJ (W)" register={register} />
        <Campo name="cmj_potencia_w_kg" label="Potência CMJ (W/kg)" register={register} />
        <Campo name="cmj_tempo_solo_ms" label="Tempo solo CMJ (ms)" register={register} />
        <Campo name="cmj_tempo_voo_ms" label="Tempo voo CMJ (ms)" register={register} />
        <Campo name="carga_otima_kg" label="Carga ótima (kg)" register={register} />
      </Secao>

      <Secao titulo="Força isométrica">
        <Campo name="forca_ext_e_kg" label="Extensão esquerda (kg)" register={register} />
        <Campo name="forca_ext_d_kg" label="Extensão direita (kg)" register={register} />
        <Campo name="forca_flex_e_kg" label="Flexão esquerda (kg)" register={register} />
        <Campo name="forca_flex_d_kg" label="Flexão direita (kg)" register={register} />
        <Campo name="assimetria_quad_pct" label="Assimetria quadríceps (%)" register={register} />
        <Campo name="assimetria_post_pct" label="Assimetria posterior (%)" register={register} />
        <Campo name="relacao_iq_e_pct" label="Relação I/Q esquerda (%)" register={register} />
        <Campo name="relacao_iq_d_pct" label="Relação I/Q direita (%)" register={register} />
        <Campo name="forca_adu_e_kg" label="Adutor esquerdo (kg)" register={register} />
        <Campo name="forca_adu_d_kg" label="Adutor direito (kg)" register={register} />
        <Campo name="assimetria_adu_pct" label="Assimetria adutor (%)" register={register} />
      </Secao>

      <Secao titulo="Testes funcionais (Y-Test, Hop Tests)">
        <Campo name="y_test_mid" label="Y-Test MID" register={register} />
        <Campo name="y_test_mie" label="Y-Test MIE" register={register} />
        <Campo name="y_test_pct" label="Y-Test (%)" register={register} />
        <Campo name="single_hop_mid" label="Single Hop MID" register={register} />
        <Campo name="single_hop_mie" label="Single Hop MIE" register={register} />
        <Campo name="single_hop_pct" label="Single Hop (%)" register={register} />
        <Campo name="triple_hop_mid" label="Triple Hop MID" register={register} />
        <Campo name="triple_hop_mie" label="Triple Hop MIE" register={register} />
        <Campo name="triple_hop_pct" label="Triple Hop (%)" register={register} />
        <Campo name="cross_hop_mid" label="Cross Hop MID" register={register} />
        <Campo name="cross_hop_mie" label="Cross Hop MIE" register={register} />
        <Campo name="cross_hop_pct" label="Cross Hop (%)" register={register} />
        <Campo name="slb_test_mid" label="SLB Test MID" register={register} />
        <Campo name="slb_test_mie" label="SLB Test MIE" register={register} />
        <Campo name="slb_test_pct" label="SLB Test (%)" register={register} />
        <Campo name="flex_tornozelo_e" label="Flex. tornozelo esquerdo" register={register} />
        <Campo name="flex_tornozelo_d" label="Flex. tornozelo direito" register={register} />
        <Campo name="flex_quadril" label="Flex. quadril" register={register} />
      </Secao>

      <Secao titulo="Velocidade e agilidade">
        <Campo name="velocidade_10m" label="Velocidade 10m (s)" register={register} />
        <Campo name="velocidade_20m" label="Velocidade 20m (s)" register={register} />
        <Campo name="velocidade_30m" label="Velocidade 30m (s)" register={register} />
        <Campo name="t_car" label="T-CAR (s)" register={register} />
        <Campo name="soccer_test" label="Soccer Test (s)" register={register} />
        <Campo name="agility_505" label="Agility 505 (s)" register={register} />
      </Secao>

      {serverError && <p className="text-xs text-brand-700">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
        {isSubmitting ? 'Salvando...' : 'Salvar avaliação'}
      </Button>
    </form>
  )
}
