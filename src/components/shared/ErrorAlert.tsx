import { AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ErrorAlertProps {
  message: string
  className?: string
}

export function ErrorAlert({ message, className }: ErrorAlertProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border border-error/30 bg-red-50 p-4',
        className
      )}
    >
      <AlertTriangle className="w-5 h-5 text-error shrink-0 mt-0.5" />
      <p className="text-sm text-error font-medium">{message}</p>
    </div>
  )
}
