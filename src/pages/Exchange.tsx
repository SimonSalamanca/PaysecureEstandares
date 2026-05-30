import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CurrencyInput } from '@/components/ui/CurrencyInput'
import { CurrencyPairSelector } from '@/features/exchange/CurrencyPairSelector'
import { ExchangeRateDisplay } from '@/features/exchange/ExchangeRateDisplay'
import { ConversionResult } from '@/features/exchange/ConversionResult'
import { PrecisionNote } from '@/features/exchange/PrecisionNote'
import { RateTimestamp } from '@/features/exchange/RateTimestamp'
import { useTransactionStore } from '@/store/transactionStore'
import { useAuthStore } from '@/store/authStore'
import { montoSchema } from '@/utils/schemas'
import { convertCurrency } from '@/api/exchange'

const OTHER_CURRENCIES: Record<string, string> = {
  USD: 'COP', COP: 'USD', EUR: 'USD', MXN: 'USD',
}

export default function Exchange() {
  const navigate = useNavigate()
  const store = useTransactionStore()
  const preferredCurrency = useAuthStore((s) => s.user?.preferredCurrency ?? 'USD')

  const [fromCurrency, setFromCurrency] = useState(preferredCurrency)
  const [toCurrency, setToCurrency] = useState(OTHER_CURRENCIES[preferredCurrency] ?? 'COP')
  useEffect(() => { store.fetchCurrencies() }, [])

  const setConvertedAmount = store.setConvertedAmount

  const [monto, setMonto] = useState('')
  const [montoError, setMontoError] = useState('')
  const [result, setResult] = useState<{ resultado: string; tasa: string; timestamp: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleMontoChange = useCallback((value: string) => {
    setMonto(value)
    const result = montoSchema.safeParse(value)
    if (!result.success && value.length > 0) {
      setMontoError(result.error.errors[0]?.message ?? '')
    } else {
      setMontoError('')
    }
    // Clear previous result when input changes
    setResult(null)
  }, [])

  // Auto-convert when inputs change
  useEffect(() => {
    if (!monto || montoError || !fromCurrency || !toCurrency) {
      setResult(null)
      return
    }
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const res = await convertCurrency(monto, fromCurrency, toCurrency)
        setResult(res)
      } catch (err: any) {
        setError(err.message ?? 'Error al convertir')
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [monto, montoError, fromCurrency, toCurrency])

  const handleSwap = useCallback(() => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
    setResult(null)
  }, [fromCurrency, toCurrency])

  const handleUseConverted = useCallback(() => {
    if (result) {
      setConvertedAmount(result.resultado, toCurrency)
      navigate(`/transaction/calculator?amount=${result.resultado}&currency=${toCurrency}`)
    }
  }, [result, toCurrency, navigate, setConvertedAmount])

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardTitle className="pt-6 px-6">Conversor de Divisas</CardTitle>
        <CardContent className="space-y-5 pt-4">
          <CurrencyPairSelector
            fromCurrency={fromCurrency}
            toCurrency={toCurrency}
            onFromChange={(v) => { setFromCurrency(v); setResult(null) }}
            onToChange={(v) => { setToCurrency(v); setResult(null) }}
            onSwap={handleSwap}
            currencies={store.currencies}
          />

          <CurrencyInput
            value={monto}
            onChange={handleMontoChange}
            currency={fromCurrency}
            label="Monto a convertir"
            error={montoError}
          />

          {loading && (
            <p className="text-sm text-center text-foreground-soft">Calculando...</p>
          )}

          {error && (
            <p className="text-sm text-center text-error">{error}</p>
          )}

          {result && !montoError && (
            <>
              <ExchangeRateDisplay
                fromCurrency={fromCurrency}
                toCurrency={toCurrency}
                tasa={result.tasa}
              />

              <ConversionResult
                value={result.resultado}
                currency={toCurrency}
              />

              <PrecisionNote />
              <RateTimestamp timestamp={result.timestamp} />

              <div className="flex justify-center pt-2">
                <Button onClick={handleUseConverted}>
                  <RefreshCw className="w-5 h-5" />
                  Usar monto convertido
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
