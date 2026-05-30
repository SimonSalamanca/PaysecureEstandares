import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { useAuthStore } from '@/store/authStore'
import Dashboard from '@/pages/Dashboard'
import Calculator from '@/pages/Calculator'
import Commissions from '@/pages/Commissions'
import Exchange from '@/pages/Exchange'
import Reversal from '@/pages/Reversal'
import AdminUsers from '@/pages/AdminUsers'
import AdminPanel from '@/pages/AdminPanel'
import AdminCommissions from '@/pages/AdminCommissions'
import Login from '@/pages/Login'
import Register from '@/pages/Register'

export default function App() {
  const init = useAuthStore((s) => s.init)

  useEffect(() => {
    init()
  }, [init])

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="transaction/calculator" element={<Calculator />} />
          <Route path="transaction/commissions" element={<Commissions />} />
          <Route path="transaction/exchange" element={<Exchange />} />
          <Route path="transaction/reversal" element={<Reversal />} />
          <Route path="admin/users" element={<AdminUsers />} />
          <Route path="admin/panel" element={<AdminPanel />} />
          <Route path="admin/commissions" element={<AdminCommissions />} />
        </Route>
      </Route>
    </Routes>
  )
}
