import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CurrencyInput } from '@/components/ui/CurrencyInput'
import { TransactionTypeSelector } from '@/features/transaction/TransactionTypeSelector'
import { CommissionTable } from '@/features/commission/CommissionTable'
import { CommissionBreakdown } from '@/features/commission/CommissionBreakdown'
import { useTransactionCalc } from '@/hooks/useTransactionCalc'
import { useTransactionStore } from '@/store/transactionStore'
import { useAuthStore } from '@/store/authStore'
import type { TransactionType, UserRole } from '@/types'

export default function Commissions() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const store = useTransactionStore()
  const authUser = useAuthStore((s) => s.user)

  const simRole = (authUser?.userRole ?? 'Turista') as UserRole
  const [simType, setSimType] = useState<TransactionType>('Pago')
  const [simMonto, setSimMonto] = useState('')
  const [preloaded, setPreloaded] = useState(false)

  useEffect(() => {
    store.fetchCommissions()
  }, [])

  useEffect(() => {
    const txId = searchParams.get('txId')
    if (txId && !preloaded && store.lastTransaction) {
      const tx = store.lastTransaction
      if (tx) {
        setSimType('Pago')
        setSimMonto(tx.montoBase)
        setPreloaded(true)
      }
    }
  }, [searchParams, preloaded, store.lastTransaction])

  const calcResult = useTransactionCalc(simMonto, simType, simRole, store.commissions)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <div className="flex items-center justify-between pt-6 px-6">
          <CardTitle>Tarifas Vigentes</CardTitle>
          <Button variant="ghost" onClick={() => navigate('/transaction/calculator')}>
            Nueva Transacción →
          </Button>
        </div>
        <CardContent className="pt-4">
          <CommissionTable commissions={store.commissions} />
        </CardContent>
      </Card>

      <Card>
        <CardTitle className="pt-6 px-6">Simulador de Comisión</CardTitle>
        <CardContent className="space-y-5 pt-4">
          <p className="text-sm text-foreground-soft">
            Rol: <span className="font-medium text-primary">{simRole}</span>
            {' · '}Moneda: <span className="font-medium text-primary">{authUser?.preferredCurrency ?? 'USD'}</span>
          </p>
          <TransactionTypeSelector value={simType} onChange={setSimType} />
          <CurrencyInput
            value={simMonto}
            onChange={setSimMonto}
            label="Monto a simular"
          />
          {calcResult && <CommissionBreakdown result={calcResult} currency={authUser?.preferredCurrency ?? 'USD'} />}
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <Button variant="secondary" onClick={() => navigate('/transaction/exchange')}>
          <ArrowRight className="w-4 h-4" />
          Convertir Divisa
        </Button>
      </div>
    </div>
  )
}
