interface RateTimestampProps {
  timestamp: string
}

export function RateTimestamp({ timestamp }: RateTimestampProps) {
  return (
    <p className="text-xs text-foreground-soft/60 text-center font-mono">
      Tasa consultada: {timestamp}
    </p>
  )
}
