import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { workers as seedWorkers } from '@/mock-data/workers'

const STORAGE_KEY = 'gt_workers'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export const useWorkerStore = defineStore('workers', () => {
  const allWorkers = ref(load() || [...seedWorkers])

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allWorkers.value))
  }

  const workerList = computed(() => allWorkers.value.filter(w => w.role === 'worker'))

  function getWorkerById(id) {
    return allWorkers.value.find(w => w.id === id) || null
  }

  function getWorkerByEmployeeId(employeeId) {
    return allWorkers.value.find(w => w.employeeId === employeeId) || null
  }

  function createWorker({ name, employeeId, password, mobile, email, zone }) {
    if (allWorkers.value.find(w => w.employeeId === employeeId)) {
      return { success: false, error: 'Employee ID already exists' }
    }
    const initials = name.trim().split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2)
    const worker = {
      id: 'w' + Date.now(),
      employeeId,
      name: name.trim(),
      mobile: mobile || '',
      email: email || '',
      role: 'worker',
      password,
      avatar: initials,
      status: 'active',
      joinDate: new Date().toISOString().split('T')[0],
      zone: zone || 'Unassigned'
    }
    allWorkers.value.push(worker)
    save()
    return { success: true, worker }
  }

  return { workerList, getWorkerById, getWorkerByEmployeeId, createWorker }
})
