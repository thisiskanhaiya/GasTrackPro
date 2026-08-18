import { workers } from '@/mock-data/workers'

export function authenticate(employeeId, password, role) {
  const user = workers.find(
    w => w.employeeId === employeeId && w.password === password && w.role === role
  )
  if (!user) return null
  // Return safe copy without password
  const { password: _pw, ...safe } = user
  return safe
}
