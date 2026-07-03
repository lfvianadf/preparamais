import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'

interface LinhaSemanal {
  atletaId: string
  nome: string
  cargasPorDia: number[]
  total: number
}

export function CargaSemanalGrid({
  dias,
  linhas,
}: {
  dias: string[]
  linhas: LinhaSemanal[]
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Atleta</TableHead>
          {dias.map((dia) => (
            <TableHead key={dia}>{dia}</TableHead>
          ))}
          <TableHead>Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {linhas.map((linha) => (
          <TableRow key={linha.atletaId}>
            <TableCell>{linha.nome}</TableCell>
            {linha.cargasPorDia.map((carga, i) => (
              <TableCell key={i} className="tabular-nums">
                {carga || '—'}
              </TableCell>
            ))}
            <TableCell className="font-medium tabular-nums">{linha.total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
