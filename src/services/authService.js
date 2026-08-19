import { workers as seedWorkers } from '@/mock-data/workers'

function getAllWorkers() {
  try {
    const raw = localStorage.getItem('gt_workers')
    return raw ? JSON.parse(raw) : seedWorkers
  } catch { return seedWorkers }
}

export function authenticate(employeeId, password, role) {
  const workers = getAllWorkers()
  const user = workers.find(
    w => w.employeeId === employeeId && w.password === password && w.role === role
  )
  if (!user) return null
  const { password: _pw, ...safe } = user
  return safe
}
