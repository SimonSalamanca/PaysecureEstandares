import { useState, useEffect } from 'react'
import { Trash2 } from 'lucide-react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { apiRequest } from '@/api/client'

interface User {
  id: string
  email: string
  role: string
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const data = await apiRequest<User[]>('/admin/users')
      setUsers(data)
    } catch {
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/admin/users/${id}`, { method: 'DELETE' })
      setUsers((prev) => prev.filter((u) => u.id !== id))
    } catch {
      // ignore
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Card>
        <CardTitle className="pt-6 px-6">Usuarios Registrados</CardTitle>
        <CardContent className="pt-4">
          {loading ? (
            <p className="text-sm text-foreground-soft">Cargando...</p>
          ) : (
            <div className="space-y-3">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border"
                >
                  <div>
                    <p className="font-medium text-sm">{user.email}</p>
                    <p className="text-xs text-foreground-soft">
                      ID: {user.id} · Rol:{' '}
                      <span className="font-medium text-primary">{user.role}</span>
                    </p>
                  </div>
                  {user.role !== 'admin' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(user.id)}
                    >
                      <Trash2 className="w-4 h-4 text-error" />
                    </Button>
                  )}
                </div>
              ))}
              {users.length === 0 && (
                <p className="text-sm text-foreground-soft text-center">
                  No hay usuarios registrados
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}