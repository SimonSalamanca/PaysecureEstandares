import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Search } from 'lucide-react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { CurrencyInput } from '@/components/ui/CurrencyInput'
import { ConfirmModal } from '@/components/shared/ConfirmModal'
import { EligibilityPanel } from '@/features/reversal/EligibilityPanel'
import { ReversalTypeSelector } from '@/features/reversal/ReversalTypeSelector'
import { ReversalBreakdown } from '@/features/reversal/ReversalBreakdown'
import { ReversalAuditBlock } from '@/features/reversal/ReversalAuditBlock'
import { useTransactionStore } from '@/store/transactionStore'
import { useReversalCalc } from '@/hooks/useReversalCalc'
import { getTransactionById } from '@/api/transactions'
import { formatCurrencyDisplay } from '@/utils/formatCurrency'
import { montoSchema } from '@/utils/schemas'
import type { Transaction } from '@/types'

export default function Reversal() {
  const navigate = useNavigate()
  const store = useTransactionStore()

  const [searchId, setSearchId] = useState('')
  const [foundTx, setFoundTx] = useState<Transaction | null>(null)
  const [isPartial, setIsPartial] = useState(false)
  const [montoParcial, setMontoParcial] = useState('')
  const [montoParcialError, setMontoParcialError] = useState('')
  const [showConfirm, setShowConfirm] = useState(false)
  const [searchError, setSearchError] = useState('')

  useEffect(() => {
    store.fetchMyTransactions()
  }, [])

  const calcResult = useReversalCalc(foundTx, montoParcial, isPartial)

  const handleSearch = useCallback(async () => {
    if (!searchId.trim()) {
      setSearchError('Ingresa un ID de transacción')
      return
    }
    setSearchError('')
    try {
      const tx = await getTransactionById(searchId.trim().toUpperCase())
      const myTx = store.myTransactions.find((t) => t.id === tx.id)
      if (!myTx) {
        setFoundTx(null)
        setSearchError('Transacción no encontrada o no pertenece a tu cuenta')
        return
      }
      setFoundTx(tx)
      setIsPartial(false)
      setMontoParcial('')
      store.setReversalStatus('idle')
    } catch {
      setFoundTx(null)
      setSearchError('Transacción no encontrada')
    }
  }, [searchId, store])

  const handleSelectTx = useCallback((tx: Transaction) => {
    setFoundTx(tx)
    setSearchId(tx.id)
    setSearchError('')
    setIsPartial(false)
    setMontoParcial('')
    store.setReversalStatus('idle')
  }, [store])

  const handleConfirm = useCallback(async () => {
    if (!foundTx) return
    setShowConfirm(false)
    await store.submitReversal(foundTx.id, isPartial, isPartial ? montoParcial : undefined)
  }, [foundTx, isPartial, montoParcial, store])

  const isReverted = foundTx ? store.revertedTransactions[foundTx.id] === 'revertido' : false
  const reversalStatus = store.reversalStatus
  const reversalResult = store.reversalResult

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardTitle className="pt-6 px-6">Reverso de Transacción</CardTitle>
        <CardContent className="pt-4 space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Buscar por ID (ej: TX001)"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleSearch}>
              <Search className="w-4 h-4" />
            </Button>
          </div>
          {searchError && (
            <p className="text-sm text-error font-medium">{searchError}</p>
          )}

          {store.myTransactions.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-foreground-soft font-medium uppercase tracking-wider">
                Tus transacciones
              </p>
              {store.myTransactions.map((tx) => (
                <button
                  key={tx.id}
                  onClick={() => handleSelectTx(tx)}
                  className={`w-full text-left p-3 rounded-lg bg-surface border transition-colors ${
                    foundTx?.id === tx.id
                      ? 'border-primary border-2'
                      : 'border-border hover:border-primary/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{tx.id}</p>
                      <p className="text-xs text-foreground-soft">
                        {tx.type} · {tx.montoBase} {tx.currency} · {tx.userRole}
                      </p>
                    </div>
                    <StatusBadge status={tx.status as any} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {foundTx && (
        <>
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold font-sora text-[#1F3864]">{foundTx.id}</h3>
                <div className="flex items-center gap-2">
                  <StatusBadge status={isReverted ? 'revertido' : foundTx.status as any} />
                  <button
                    onClick={() => { setFoundTx(null); setSearchId('') }}
                    className="text-xs text-foreground-soft hover:text-primary underline"
                  >
                    Cerrar
                  </button>
                </div>
              </div>

              <EligibilityPanel eligible={foundTx.reversalEligible} alreadyReverted={isReverted} />

              <div className="grid grid-cols-2 gap-4 font-mono text-sm">
                <div>
                  <p className="text-foreground-soft text-xs">Monto original</p>
                  <p className="font-medium">{foundTx.montoBase} {foundTx.currency}</p>
                </div>
                <div>
                  <p className="text-foreground-soft text-xs">Total</p>
                  <p className="font-medium">{foundTx.total} {foundTx.currency}</p>
                </div>
                <div>
                  <p className="text-foreground-soft text-xs">Tipo</p>
                  <p className="font-medium">{foundTx.type}</p>
                </div>
                <div>
                  <p className="text-foreground-soft text-xs">Rol</p>
                  <p className="font-medium">{foundTx.userRole}</p>
                </div>
              </div>

              {foundTx.reversalEligible && !isReverted && reversalStatus !== 'completed' && (
                <>
                  <ReversalTypeSelector isPartial={isPartial} onChange={setIsPartial} />
                  {isPartial && (
                    <CurrencyInput
                      value={montoParcial}
                      onChange={(v) => {
                        setMontoParcial(v)
                        const result = montoSchema.safeParse(v)
                        if (!result.success && v.length > 0) {
                          setMontoParcialError(result.error.errors[0]?.message ?? '')
                        } else {
                          setMontoParcialError('')
                        }
                      }}
                      currency={foundTx.currency}
                      label="Monto a devolver"
                      error={montoParcialError}
                    />
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {calcResult && reversalStatus === 'idle' && foundTx.reversalEligible && !isReverted && (
            <>
              <ReversalBreakdown result={calcResult} currency={foundTx.currency} />
              <div className="flex justify-center">
                <Button size="lg" onClick={() => setShowConfirm(true)} disabled={store.loading}>
                  {store.loading ? 'Procesando...' : 'Confirmar Reverso'}
                </Button>
              </div>
            </>
          )}

          {reversalStatus === 'processing' && (
            <Card>
              <CardContent className="pt-6 text-center space-y-3">
                <StatusBadge status="procesando" />
                <p className="text-sm text-foreground-soft">Procesando reverso...</p>
              </CardContent>
            </Card>
          )}

          {reversalStatus === 'completed' && reversalResult && (
            <>
              <div className="result-block text-center font-mono card-entry">
                <p className="text-sm text-foreground-soft mb-1">Monto devuelto</p>
                <span className="text-4xl font-medium">{formatCurrencyDisplay(reversalResult.montoDevuelto, foundTx.currency)}</span>
              </div>

              <ReversalAuditBlock result={reversalResult} transaction={foundTx} />

              <div className="flex justify-center">
                <Button onClick={() => navigate('/')}>
                  <ArrowLeft className="w-5 h-5" />
                  Volver al Dashboard
                </Button>
              </div>
            </>
          )}

          {reversalStatus === 'rejected' && (
            <Card className="border-error/30 bg-red-50">
              <CardContent className="pt-6 text-center space-y-3">
                <StatusBadge status="fallido" />
                <p className="text-sm text-error font-medium">
                  {store.calcError ?? 'Reverso rechazado. Intenta nuevamente.'}
                </p>
                <Button variant="secondary" onClick={() => store.setReversalStatus('idle')}>
                  Reintentar
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <ConfirmModal
        open={showConfirm}
        title="Confirmar Reverso"
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
      >
        <div className="space-y-2 font-mono text-sm">
          <div className="flex justify-between">
            <span className="text-foreground-soft">Transacción</span>
            <span className="font-medium">{foundTx?.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Monto original</span>
            <span className="font-medium">{formatCurrencyDisplay(foundTx?.total ?? '0', foundTx?.currency ?? 'USD')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Monto a devolver</span>
            <span className="font-medium">{formatCurrencyDisplay(calcResult?.montoDevuelto ?? '0', foundTx?.currency ?? 'USD')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Tipo</span>
            <span className="font-medium">{isPartial ? 'Parcial' : 'Total'}</span>
          </div>
        </div>
      </ConfirmModal>
    </div>
  )
}