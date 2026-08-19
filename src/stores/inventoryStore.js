import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'gt_inventory'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch { return {} }
}

export const useInventoryStore = defineStore('inventory', () => {
  // { [workerId]: [{ productId, sku, name, unit, category, quantity }] }
  const inventory = ref(load())

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory.value))
  }

  function getWorkerInventory(workerId) {
    return inventory.value[workerId] || []
  }

  function assignItem(workerId, product, quantity) {
    if (!inventory.value[workerId]) {
      inventory.value[workerId] = []
    }
    const existing = inventory.value[workerId].find(i => i.productId === product.id)
    if (existing) {
      existing.quantity += quantity
    } else {
      inventory.value[workerId].push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        unit: product.unit,
        category: product.category,
        quantity
      })
    }
    save()
  }

  function removeItem(workerId, productId) {
    if (!inventory.value[workerId]) return
    inventory.value[workerId] = inventory.value[workerId].filter(i => i.productId !== productId)
    save()
  }

  function updateQuantity(workerId, productId, quantity) {
    if (!inventory.value[workerId]) return
    const item = inventory.value[workerId].find(i => i.productId === productId)
    if (item) {
      item.quantity = Math.max(0, quantity)
      save()
    }
  }

  return { inventory, getWorkerInventory, assignItem, removeItem, updateQuantity }
})
