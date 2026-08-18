import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { siteWorks as seedData } from '@/mock-data/siteWorks'

const STORAGE_KEY = 'gt_siteworks'

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function persist(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export const useSiteWorkStore = defineStore('siteWork', () => {
  const sites = ref(loadFromStorage() || [...seedData])

  // Persist on every mutation
  function save() {
    persist(sites.value)
  }

  const inProgressSites = computed(() =>
    sites.value.filter(s => s.status === 'in-progress').sort((a, b) =>
      new Date(b.startTime) - new Date(a.startTime)
    )
  )

  const completedSites = computed(() =>
    sites.value.filter(s => s.status === 'completed').sort((a, b) =>
      new Date(b.startTime) - new Date(a.startTime)
    )
  )

  function getSitesByWorker(workerId) {
    return sites.value
      .filter(s => s.workerId === workerId)
      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
  }

  function getInProgressByWorker(workerId) {
    return sites.value.filter(s => s.workerId === workerId && s.status === 'in-progress')
  }

  function getCompletedByWorker(workerId) {
    return sites.value
      .filter(s => s.workerId === workerId && s.status === 'completed')
      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
  }

  function getSiteById(id) {
    return sites.value.find(s => s.id === id) || null
  }

  function createSite(workerId, siteName, siteCode) {
    const newSite = {
      id: 'sw' + Date.now(),
      workerId,
      siteName,
      siteCode,
      materials: [],
      description: '',
      photos: [],
      startTime: new Date().toISOString(),
      endTime: null,
      status: 'in-progress'
    }
    sites.value.push(newSite)
    save()
    return newSite.id
  }

  function closeSite(siteId, { materials, description, photos }) {
    const idx = sites.value.findIndex(s => s.id === siteId)
    if (idx === -1) return false
    sites.value[idx] = {
      ...sites.value[idx],
      materials,
      description,
      photos,
      endTime: new Date().toISOString(),
      status: 'completed'
    }
    save()
    return true
  }

  return {
    sites,
    inProgressSites,
    completedSites,
    getSitesByWorker,
    getInProgressByWorker,
    getCompletedByWorker,
    getSiteById,
    createSite,
    closeSite
  }
})
