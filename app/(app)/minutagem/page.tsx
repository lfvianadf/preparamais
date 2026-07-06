import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { DataTable } from '@/components/shared/data-table'
import { PartidasList } from '@/components/minutagem/partidas-list'
import { Trophy } from 'lucide-react'
import { getUsuario, getAtletasAtivos, getPartidas } from '@/lib/queries'

export default async function MinutagemPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const usuario = await getUsuario(user!.id)
  if (!usuario) return null

  const temporadaAtual = new Date().getFullYear()
  const [atletas, partidas] = await Promise.all([
    getAtletasAtivos(usuario.clube_id),
    getPartidas(usuario.clube_id),
  ])

  const partidaIds = partidas.map((p) => p.id)
  const [{ data: estatisticas }, { data: minutagemAtleta }, { data: torneios }] = await Promise.all([
    partidaIds.length
      ? supabase.from('estatisticas_atleta_partida').select('*').in('partida_id', partidaIds)
      : Promise.resolve({ data: [] }),
    supabase.from('v_minutagem_atleta').select('*').eq('temporada', temporadaAtual).order('minutos', { ascending: false }),
    supabase.from('torneios').select('id, nome, temporada').eq('clube_id', usuario.clube_id).eq('ativo', true).order('temporada', { ascending: false }).order('nome'),
  ])

  return (
    <div>
      <PageHeader title="Minutagem" subtitle="Partidas e resumo da temporada" />

      <PartidasList
        partidas={partidas}
        estatisticas={estatisticas ?? []}
        atletas={atletas}
        torneios={torneios ?? []}
      />

      <div className="mt-8 rounded-lg border border-brand-300 bg-white">
        <div className="border-b border-brand-200 px-4 py-3">
          <p className="text-sm font-medium text-brand-950">Resumo da temporada {temporadaAtual}</p>
        </div>
        {!minutagemAtleta || minutagemAtleta.length === 0 ? (
          <EmptyState icon={Trophy} title="Nenhum dado de minutagem nesta temporada" />
        ) : (
          <DataTable
            rowKey={(row) => row.atleta_id}
            data={minutagemAtleta}
            columns={[
              { header: 'Atleta', cell: (row) => row.nome_profissional },
              { header: 'Posição', cell: (row) => row.posicao },
              { header: 'Jogos', cell: (row) => row.jogos },
              { header: 'Minutos', cell: (row) => row.minutos },
              { header: 'Titularidades', cell: (row) => row.titularidades },
              { header: 'Gols', cell: (row) => row.gols },
              { header: 'Assistências', cell: (row) => row.assistencias },
              { header: 'Amarelos', cell: (row) => row.cartoes_amarelos },
              { header: 'Vermelhos', cell: (row) => row.cartoes_vermelhos },
            ]}
          />
        )}
      </div>
    </div>
  )
}
