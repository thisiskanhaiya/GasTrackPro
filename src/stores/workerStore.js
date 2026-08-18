import { defineStore } from 'pinia'
import { workers } from '@/mock-data/workers'

export const useWorkerStore = defineStore('workers', () => {
  const workerList = workers.filter(w => w.role === 'worker')

  function getWorkerById(id) {
    return workers.find(w => w.id === id) || null
  }

  function getWorkerByEmployeeId(employeeId) {
    return workers.find(w => w.employeeId === employeeId) || null
  }

  return { workerList, getWorkerById, getWorkerByEmployeeId }
})
