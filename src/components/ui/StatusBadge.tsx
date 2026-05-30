import { Badge, type BadgeProps } from './badge'
import type { TransactionStatus } from '@/types'

const statusMap: Record<TransactionStatus, { variant: BadgeProps['variant']; label: string }> = {
  exitoso: { variant: 'success', label: 'Exitoso' },
  fallido: { variant: 'error', label: 'Fallido' },
  pendiente: { variant: 'warning', label: 'Pendiente' },
  procesando: { variant: 'secondary', label: 'Procesando' },
  revertido: { variant: 'default', label: 'Revertido' },
}

interface StatusBadgeProps {
  status: TransactionStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusMap[status] ?? { variant: 'secondary' as const, label: status }
  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  )
}
