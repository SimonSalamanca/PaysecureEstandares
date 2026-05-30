import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useTransactionStore } from '@/store/transactionStore'
import { Check, ArrowRight, Plus } from 'lucide-react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CurrencyInput } from '@/components/ui/CurrencyInput'
import { ResultBlock } from '@/components/ui/ResultBlock'
import { ConfirmModal } from '@/components/shared/ConfirmModal'
import { ErrorAlert } from '@/components/shared/ErrorAlert'
import { TransactionTypeSelector } from '@/features/transaction/TransactionTypeSelector'
import { BreakdownCard } from '@/features/transaction/BreakdownCard'
import { formatCurrencyDisplay } from '@/utils/formatCurrency'
import { useTransactionCalc } from '@/hooks/useTransactionCalc'
import { useAuthStore } from '@/store/authStore'
import { montoSchema } from '@/utils/schemas'
import type { TransactionType, UserRole } from '@/types'

export default function Calculator() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const store = useTransactionStore()
  const authUser = useAuthStore((s) => s.user)

  useEffect(() => {
    store.fetchCommissions()
  }, [])

  const userRole = (authUser?.userRole ?? 'Turista') as UserRole
  const currency = authUser?.preferredCurrency ?? 'USD'

  const [montoBase, setMontoBase] = useState('')
  const [transactionType, setTransactionType] = useState<TransactionType>('Pago')
  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [confirmedTxId, setConfirmedTxId] = useState<string | null>(null)
  const [montoError, setMontoError] = useState('')

  useEffect(() => {
    const amount = searchParams.get('amount')
    if (amount) setMontoBase(amount)
  }, [searchParams])

  const handleReset = useCallback(() => {
    setConfirmed(false)
    setConfirmedTxId(null)
    store.reset()
  }, [store])

  const handleTypeChange = useCallback((type: TransactionType) => {
    setTransactionType(type)
    handleReset()
  }, [handleReset])

  const calcResult = useTransactionCalc(montoBase, transactionType, userRole, store.commissions)

  const handleMontoChange = useCallback((value: string) => {
    setMontoBase(value)
    const result = montoSchema.safeParse(value)
    if (!result.success && value.length > 0) {
      setMontoError(result.error.errors[0]?.message ?? '')
    } else {
      setMontoError('')
    }
    handleReset()
  }, [handleReset])

  const handleConfirm = useCallback(async () => {
    if (!calcResult) return
    setShowConfirm(false)

    const success = await store.confirmTransaction(
      montoBase, transactionType, userRole, calcResult.total, currency,
    )

    if (success) {
      setConfirmedTxId(store.lastTransactionId)
      setConfirmed(true)
    }
  }, [calcResult, montoBase, transactionType, userRole, store])

  // The confirmed state should react to store changes
  useEffect(() => {
    if (store.lastTransactionId && store.lastTransaction) {
      setConfirmedTxId(store.lastTransactionId)
      setConfirmed(true)
    }
  }, [store.lastTransactionId, store.lastTransaction])

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardTitle className="pt-6 px-6">Calcular Transacción</CardTitle>
        <CardContent className="space-y-5 pt-4">
          <CurrencyInput
            value={montoBase}
            onChange={handleMontoChange}
            currency={currency}
            label="Monto base"
            error={montoError}
          />
          <TransactionTypeSelector value={transactionType} onChange={handleTypeChange} />
        </CardContent>
      </Card>

      {store.calcError && (
        <ErrorAlert message={store.calcError} />
      )}

      {calcResult && !montoError && (
        <>
          <BreakdownCard result={calcResult} currency={currency} />

          <ResultBlock value={calcResult.total} currency={currency} label="Total final" />

          {!confirmed && (
            <div className="flex justify-center">
              <Button
                size="lg"
                onClick={() => setShowConfirm(true)}
                disabled={store.loading}
              >
                {store.loading ? 'Confirmando...' : (
                  <>
                    <Check className="w-5 h-5" />
                    Confirmar Transacción
                  </>
                )}
              </Button>
            </div>
          )}

          {confirmed && (
            <div className="space-y-4">
              <Card className="bg-green-50 border-green-200">
                <CardContent className="pt-6">
                  <p className="text-sm text-green-800 font-medium text-center">
                    ✓ Transacción {confirmedTxId} confirmada — {formatCurrencyDisplay(store.lastTransaction?.total ?? '0', currency)}
                  </p>
                </CardContent>
              </Card>

              <div className="flex flex-wrap gap-3 justify-center">
                <Button
                  onClick={() => navigate(`/transaction/commissions?txId=${confirmedTxId}`)}
                >
                  <ArrowRight className="w-5 h-5" />
                  Ver Comisiones
                </Button>
                <Button variant="secondary" onClick={() => navigate('/transaction/exchange')}>
                  Convertir Divisa
                </Button>
                <Button variant="secondary" onClick={() => navigate('/transaction/reversal')}>
                  Solicitar Reverso
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  <Plus className="w-5 h-5" />
                  Nueva Transacción
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {!calcResult && montoBase && !montoError && (
        <p className="text-center text-sm text-error font-medium">
          Ingresa un monto válido mayor a cero
        </p>
      )}

      <ConfirmModal
        open={showConfirm}
        title="Confirmar Transacción"
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
      >
        <div className="space-y-2 font-mono text-sm">
          <div className="flex justify-between">
            <span className="text-foreground-soft">Monto base</span>
            <span>{formatCurrencyDisplay(calcResult?.montoBase ?? '0', currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Comisión ({calcResult?.tasaComision}%)</span>
            <span>{formatCurrencyDisplay(calcResult?.comision ?? '0', currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Impuesto ({calcResult?.tasaImpuesto}%)</span>
            <span>{formatCurrencyDisplay(calcResult?.impuesto ?? '0', currency)}</span>
          </div>
          <div className="border-t border-border pt-2 flex justify-between font-bold">
            <span>Total</span>
            <span>{formatCurrencyDisplay(calcResult?.total ?? '0', currency)}</span>
          </div>
        </div>
      </ConfirmModal>
    </div>
  )
}
