import { useState, useEffect } from 'react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { apiRequest } from '@/api/client'

interface Transaction {
  id: string
  type: string
  userRole: string
  status: string
  montoBase: string
  total: string
  createdAt: string
}

interface Reversal {
  id: string
  transactionId: string
  montoDevuelto: string
  status: string
  createdAt: string
}

export default function AdminPanel() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [reversals, setReversals] = useState<Reversal[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'transactions' | 'reversals'>('transactions')

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [txData, revData] = await Promise.all([
          apiRequest<Transaction[]>('/admin/transactions'),
          apiRequest<Reversal[]>('/admin/reversals'),
        ])
        setTransactions(txData)
        setReversals(revData)
      } catch {
        // ignore
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardTitle className="pt-6 px-6">Panel de Administración</CardTitle>
        <CardContent className="pt-4">
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setTab('transactions')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === 'transactions'
                  ? 'bg-primary text-white'
                  : 'bg-surface text-foreground-soft hover:text-foreground'
              }`}
            >
              Transacciones
            </button>
            <button
              onClick={() => setTab('reversals')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === 'reversals'
                  ? 'bg-primary text-white'
                  : 'bg-surface text-foreground-soft hover:text-foreground'
              }`}
            >
              Reversos
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-foreground-soft">Cargando...</p>
          ) : tab === 'transactions' ? (
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-surface border border-border text-sm"
                >
                  <div>
                    <p className="font-medium">{tx.id}</p>
                    <p className="text-xs text-foreground-soft">
                      {tx.type} · {tx.userRole} · {tx.montoBase} USD
                    </p>
                  </div>
                  <span className="text-xs font-medium text-success">{tx.status}</span>
                </div>
              ))}
              {transactions.length === 0 && (
                <p className="text-sm text-foreground-soft text-center">
                  No hay transacciones
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {reversals.map((rev) => (
                <div
                  key={rev.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-surface border border-border text-sm"
                >
                  <div>
                    <p className="font-medium">{rev.id}</p>
                    <p className="text-xs text-foreground-soft">
                      TX: {rev.transactionId} · Monto: {rev.montoDevuelto} USD
                    </p>
                  </div>
                  <span className="text-xs font-medium text-foreground-soft">{rev.status}</span>
                </div>
              ))}
              {reversals.length === 0 && (
                <p className="text-sm text-foreground-soft text-center">
                  No hay reversos
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}