import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Shield } from 'lucide-react'
import type { Commission } from '@/types'

interface CommissionTableProps {
  commissions: Commission[]
}

export function CommissionTable({ commissions }: CommissionTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tipo</TableHead>
          <TableHead>Rol</TableHead>
          <TableHead className="text-right">Porcentaje</TableHead>
          <TableHead className="text-right">Vigencia</TableHead>
          <TableHead className="text-right"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {commissions.map((c) => (
          <TableRow key={c.id}>
            <TableCell className="font-medium">{c.transactionType}</TableCell>
            <TableCell className="text-foreground-soft">{c.userRole}</TableCell>
            <TableCell className="text-right font-mono font-medium">{c.rate}%</TableCell>
            <TableCell className="text-right text-foreground-soft font-mono text-xs">{c.validFrom}</TableCell>
            <TableCell className="text-right">
              <Badge variant="outline" className="gap-1 text-[10px]">
                <Shield className="w-3 h-3" />
                Auditable
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
