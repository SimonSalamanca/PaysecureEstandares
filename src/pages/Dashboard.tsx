import { Link } from 'react-router-dom'
import { Calculator, Percent, ArrowLeftRight, RotateCcw } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const modules = [
  {
    to: '/transaction/calculator',
    icon: Calculator,
    title: 'Calcular Transacción',
    desc: 'Simula pagos, transferencias y recargas con comisiones e impuestos',
    color: 'bg-blue-50 text-[#1F3864]',
  },
  {
    to: '/transaction/commissions',
    icon: Percent,
    title: 'Consultar Comisiones',
    desc: 'Revisa las tarifas vigentes por tipo y rol de usuario',
    color: 'bg-green-50 text-success',
  },
  {
    to: '/transaction/exchange',
    icon: ArrowLeftRight,
    title: 'Convertir Divisas',
    desc: 'Convierte entre USD, COP, EUR y MXN con tasa actualizada',
    color: 'bg-purple-50 text-purple-700',
  },
  {
    to: '/transaction/reversal',
    icon: RotateCcw,
    title: 'Solicitar Reverso',
    desc: 'Anula total o parcialmente una transacción existente',
    color: 'bg-orange-50 text-orange-700',
  },
]

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modules.map((mod) => (
          <Link key={mod.to} to={mod.to}>
            <Card className="group hover:shadow-lg transition-shadow duration-150 cursor-pointer">
              <CardContent className="flex items-start gap-4 pt-6">
                <div className={`p-3 rounded-xl ${mod.color}`}>
                  <mod.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-sora text-foreground group-hover:text-[#1F3864] transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-foreground-soft mt-1">{mod.desc}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
