import { NavLink } from 'react-router-dom'
import { Calculator, Percent, ArrowLeftRight, RotateCcw, Wallet, Users, Shield, DollarSign } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'

const navItems = [
  { to: '/transaction/calculator', icon: Calculator, label: 'Calculadora' },
  { to: '/transaction/commissions', icon: Percent, label: 'Comisiones' },
  { to: '/transaction/exchange', icon: ArrowLeftRight, label: 'Conversor' },
  { to: '/transaction/reversal', icon: RotateCcw, label: 'Reverso' },
]

const adminItems = [
  { to: '/admin/users', icon: Users, label: 'Usuarios' },
  { to: '/admin/panel', icon: Shield, label: 'Panel Admin' },
  { to: '/admin/commissions', icon: DollarSign, label: 'Tarifas' },
]

export function Sidebar() {
  const user = useAuthStore((s) => s.user)
  const isAdmin = user?.role === 'admin'

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-primary flex flex-col z-40">
      <div className="p-6 border-b border-white/10">
        <NavLink to="/" className="flex items-center gap-2">
          <Wallet className="w-7 h-7 text-white" />
          <span className="text-xl font-bold font-sora text-white">PaySecure</span>
        </NavLink>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-white/15 text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
        {isAdmin && (
          <>
            <div className="pt-4 pb-1 px-4">
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Admin</p>
            </div>
            {adminItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-2">
          <div className={cn(
            'w-2 h-2 rounded-full',
            isAdmin ? 'bg-yellow-400' : 'bg-green-400',
          )} />
          <p className="text-xs text-white/50 font-medium">
            {user?.email} — {user?.role}
          </p>
        </div>
      </div>
    </aside>
  )
}
