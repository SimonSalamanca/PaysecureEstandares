import { Check, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface EligibilityPanelProps {
  eligible: boolean
  alreadyReverted?: boolean
}

export function EligibilityPanel({ eligible, alreadyReverted }: EligibilityPanelProps) {
  if (alreadyReverted) {
    return (
      <Badge variant="secondary" className="gap-1">
        <X className="w-3 h-3" />
        Ya revertida
      </Badge>
    )
  }

  return eligible ? (
    <Badge variant="success" className="gap-1">
      <Check className="w-3 h-3" />
      Elegible para reverso
    </Badge>
  ) : (
    <Badge variant="error" className="gap-1">
      <X className="w-3 h-3" />
      No elegible
    </Badge>
  )
}
