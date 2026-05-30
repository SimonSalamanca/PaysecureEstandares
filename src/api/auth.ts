import { apiRequest, setAuthToken } from './client'

interface AuthResponse {
  token: string
  user: { id: string; email: string; role: string; userRole: string; preferredCurrency: string }
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  setAuthToken(res.token)
  return res
}

export async function register(
  email: string,
  password: string,
  userRole = 'Turista',
  preferredCurrency = 'USD',
): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, userRole, preferredCurrency }),
  })
  setAuthToken(res.token)
  return res
}