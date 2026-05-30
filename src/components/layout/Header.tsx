import { useLocation, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/transaction/calculator': 'Calculadora de Transacciones',
  '/transaction/commissions': 'Tabla de Comisiones',
  '/transaction/exchange': 'Conversor de Divisas',
  '/transaction/reversal': 'Reverso de Transacciones',
}

export function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const title = pageTitles[location.pathname] ?? 'PaySecure'
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-white border-b border-border z-30 flex items-center justify-between px-8">
      <h1 className="text-lg font-bold font-sora text-primary">{title}</h1>
      <div className="flex items-center gap-3">
        <span className="text-sm text-foreground-soft">
          {user?.email}
          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-primary/10 text-primary text-xs font-medium">
            {user?.role}
          </span>
        </span>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </header>
  )
}
