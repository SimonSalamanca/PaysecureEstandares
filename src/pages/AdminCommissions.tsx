import { useState, useEffect } from 'react'
import { Save } from 'lucide-react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { apiRequest } from '@/api/client'
import { useTransactionStore } from '@/store/transactionStore'
import { z } from 'zod'
import type { Commission } from '@/types'

const rateSchema = z.string().regex(/^\d+(\.\d+)?$/, 'Tasa inválida: solo números y punto decimal')

export default function AdminCommissions() {
  const store = useTransactionStore()
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [rateErrors, setRateErrors] = useState<Record<string, string>>({})

  const fetchCommissions = async () => {
    setLoading(true)
    try {
      const data = await apiRequest<Commission[]>('/commissions')
      setCommissions(data)
    } catch {
      setCommissions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCommissions()
  }, [])

  const handleRateChange = (id: string, rate: string) => {
    setCommissions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, rate } : c))
    )
    const result = rateSchema.safeParse(rate)
    if (!result.success) {
      setRateErrors((prev) => ({ ...prev, [id]: result.error.errors[0]?.message ?? 'Tasa inválida' }))
    } else {
      setRateErrors((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
    }
  }

  const handleSave = async (id: string) => {
    const commission = commissions.find((c) => c.id === id)
    if (!commission) return
    const result = rateSchema.safeParse(commission.rate)
    if (!result.success) {
      setRateErrors((prev) => ({ ...prev, [id]: 'Corrige la tasa antes de guardar' }))
      return
    }
    setSaving(id)
    try {
      await apiRequest(`/admin/commissions/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ rate: commission.rate }),
      })
      store.fetchCommissions()
      setRateErrors((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
    } catch {
      setRateErrors((prev) => ({ ...prev, [id]: 'Error al guardar. Intenta nuevamente.' }))
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardTitle className="pt-6 px-6">Gestión de Tarifas</CardTitle>
        <CardContent className="pt-4">
          {loading ? (
            <p className="text-sm text-foreground-soft">Cargando...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Tasa (%)</TableHead>
                  <TableHead>Vigencia</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commissions.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.transactionType}</TableCell>
                    <TableCell>{c.userRole}</TableCell>
                    <TableCell className="w-28">
                      <Input
                        value={c.rate}
                        onChange={(e) => handleRateChange(c.id, e.target.value)}
                        className={`h-8 text-sm font-mono ${rateErrors[c.id] ? 'border-error' : ''}`}
                      />
                      {rateErrors[c.id] && (
                        <p className="text-xs text-error mt-1">{rateErrors[c.id]}</p>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-foreground-soft">{c.validFrom}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSave(c.id)}
                        disabled={saving === c.id}
                      >
                        <Save className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}