<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h2 class="text-xl font-bold text-gray-900">Assign Inventory</h2>
      <p class="text-sm text-gray-500">Scan QR codes to assign items to a worker's cart</p>
    </div>

    <!-- Worker selector -->
    <div class="card p-4">
      <label class="block text-sm font-semibold text-gray-700 mb-2">Select Worker</label>
      <div class="relative">
        <input
          v-model="workerSearch"
          @focus="workerDropdown = true"
          @blur="hideDropdown"
          type="text"
          class="input-field"
          placeholder="Search worker by name or ID…"
          autocomplete="off"
        />
        <!-- Dropdown -->
        <div
          v-if="workerDropdown && workerResults.length"
          class="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-52 overflow-y-auto"
        >
          <button
            v-for="w in workerResults"
            :key="w.id"
            @mousedown.prevent="selectWorker(w)"
            class="flex items-center gap-3 w-full px-4 py-3 hover:bg-blue-50 transition-colors text-left"
          >
            <div class="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {{ w.avatar }}
            </div>
            <div>
              <p class="font-medium text-gray-900 text-sm">{{ w.name }}</p>
              <p class="text-xs text-gray-500 font-mono">{{ w.employeeId }} · {{ w.zone }}</p>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Main two-column layout (once worker selected) -->
    <div v-if="selectedWorker" class="grid grid-cols-1 lg:grid-cols-2 gap-6">

      <!-- LEFT: QR Scanner + Manual Add -->
      <div class="space-y-4">
        <div class="card overflow-hidden">
          <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 class="font-semibold text-gray-900 flex items-center gap-2">
              <svg class="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"/>
              </svg>
              QR Scanner
            </h3>
            <button @click="scannerActive = !scannerActive" :class="scannerActive ? 'badge-yellow' : 'badge-green'" class="badge cursor-pointer">
              {{ scannerActive ? 'Pause' : 'Resume' }}
            </button>
          </div>
          <div class="p-4">
            <QrScanner v-if="scannerActive" :height="240" @scan="onScan" />
            <div v-else class="h-60 bg-gray-100 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400">
              <svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.069A1 1 0 0121 8.847v6.306a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/>
              </svg>
              <p class="text-sm">Scanner paused</p>
            </div>
          </div>

          <!-- Last scanned result -->
          <div v-if="lastScan" class="mx-4 mb-4 p-3 rounded-lg bg-blue-50 border border-blue-100 text-sm text-blue-800 flex items-center gap-2">
            <svg class="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            Scanned: <span class="font-mono font-semibold">{{ lastScan }}</span>
          </div>
        </div>

        <!-- Manual add section -->
        <div class="card p-4">
          <h3 class="font-semibold text-gray-900 mb-3 text-sm">Manual Add</h3>
          <div class="space-y-3">
            <div>
              <label class="block text-xs font-medium text-gray-600 mb-1">Product</label>
              <select v-model="manualProductId" class="input-field text-sm">
                <option value="">— Select product —</option>
                <optgroup v-for="cat in productCategories" :key="cat" :label="cat">
                  <option v-for="p in productsByCategory(cat)" :key="p.id" :value="p.id">
                    {{ p.name }} ({{ p.sku }})
                  </option>
                </optgroup>
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-600 mb-1">Quantity</label>
              <input v-model.number="manualQty" type="number" min="1" class="input-field text-sm" placeholder="1" />
            </div>
            <button @click="addManual" :disabled="!manualProductId || manualQty < 1" class="btn-primary w-full text-sm py-2 disabled:opacity-40 disabled:cursor-not-allowed">
              Add to Cart
            </button>
          </div>
        </div>
      </div>

      <!-- RIGHT: Worker cart -->
      <div class="card overflow-hidden flex flex-col">
        <div class="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {{ selectedWorker.avatar }}
            </div>
            <div>
              <p class="font-semibold text-gray-900 text-sm">{{ selectedWorker.name }}</p>
              <p class="text-xs text-gray-500 font-mono">{{ selectedWorker.employeeId }}</p>
            </div>
          </div>
          <span class="badge-blue badge">{{ cartItems.length }} items</span>
        </div>

        <div class="flex-1 overflow-y-auto">
          <div v-if="!cartItems.length" class="flex flex-col items-center justify-center py-16 text-gray-400 gap-2">
            <svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
            </svg>
            <p class="text-sm">No inventory assigned yet</p>
          </div>

          <div v-else class="divide-y divide-gray-100">
            <div
              v-for="item in cartItems"
              :key="item.productId"
              class="flex items-center gap-3 px-5 py-3"
            >
              <!-- Category icon -->
              <div class="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                <span class="text-xs font-bold text-blue-500">{{ item.category?.slice(0,2).toUpperCase() }}</span>
              </div>

              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">{{ item.name }}</p>
                <p class="text-xs text-gray-400 font-mono">{{ item.sku }}</p>
              </div>

              <!-- Qty controls -->
              <div class="flex items-center gap-1.5 flex-shrink-0">
                <button
                  @click="changeQty(item, -1)"
                  class="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors"
                >
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4"/></svg>
                </button>
                <span class="w-10 text-center text-sm font-semibold text-gray-900">{{ item.quantity }}</span>
                <button
                  @click="changeQty(item, 1)"
                  class="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors"
                >
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
                </button>
                <span class="text-xs text-gray-400 w-8">{{ item.unit }}</span>
                <button @click="removeItem(item)" class="ml-1 text-gray-300 hover:text-red-400 transition-colors">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer summary -->
        <div v-if="cartItems.length" class="px-5 py-3 border-t border-gray-100 bg-gray-50 text-xs text-gray-500">
          Total {{ cartItems.reduce((s, i) => s + i.quantity, 0) }} units across {{ cartItems.length }} product types
        </div>
      </div>
    </div>

    <!-- No worker selected placeholder -->
    <div v-else class="card p-12 text-center text-gray-400">
      <svg class="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
      </svg>
      <p class="text-sm">Search and select a worker above to start assigning inventory</p>
    </div>

    <!-- QR Scan confirm modal -->
    <AppModal v-model="showScanModal" title="Item Scanned">
      <div v-if="scannedProduct" class="space-y-4">
        <div class="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
          <div class="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
            <svg class="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div>
            <p class="font-semibold text-gray-900">{{ scannedProduct.name }}</p>
            <p class="text-xs text-gray-500 font-mono">{{ scannedProduct.sku }} · {{ scannedProduct.category }}</p>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Quantity to add</label>
          <input v-model.number="scanQty" type="number" min="1" class="input-field" />
          <p class="text-xs text-gray-400 mt-1">Unit: {{ scannedProduct.unit }}</p>
        </div>
        <div class="flex gap-3">
          <button @click="showScanModal = false" class="btn-secondary flex-1">Cancel</button>
          <button @click="confirmScan" class="btn-primary flex-1">Add {{ scanQty }} {{ scannedProduct.unit }}</button>
        </div>
      </div>
      <div v-else class="space-y-4">
        <div class="p-4 bg-red-50 rounded-xl text-center">
          <p class="font-medium text-red-700">Unknown QR Code</p>
          <p class="text-xs text-red-500 mt-1 font-mono">{{ unknownSku }}</p>
          <p class="text-xs text-gray-500 mt-2">This QR code doesn't match any product in the catalog.</p>
        </div>
        <button @click="showScanModal = false" class="btn-secondary w-full">Dismiss</button>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useWorkerStore } from '@/stores/workerStore'
import { useInventoryStore } from '@/stores/inventoryStore'
import { products } from '@/mock-data/products'
import QrScanner from '@/components/common/QrScanner.vue'
import AppModal from '@/components/common/AppModal.vue'

const workerStore = useWorkerStore()
const inventoryStore = useInventoryStore()

// Worker search
const workerSearch = ref('')
const workerDropdown = ref(false)
const selectedWorker = ref(null)

const workerResults = computed(() => {
  const q = workerSearch.value.toLowerCase().trim()
  if (!q) return workerStore.workerList
  return workerStore.workerList.filter(w =>
    w.name.toLowerCase().includes(q) || w.employeeId.toLowerCase().includes(q)
  )
})

function selectWorker(w) {
  selectedWorker.value = w
  workerSearch.value = w.name
  workerDropdown.value = false
}

function hideDropdown() {
  setTimeout(() => { workerDropdown.value = false }, 150)
}

// Scanner
const scannerActive = ref(true)
const lastScan = ref('')
const showScanModal = ref(false)
const scannedProduct = ref(null)
const unknownSku = ref('')
const scanQty = ref(1)

function onScan(code) {
  lastScan.value = code
  const product = products.find(p => p.sku === code || p.id === code)
  if (product) {
    scannedProduct.value = product
  } else {
    scannedProduct.value = null
    unknownSku.value = code
  }
  scanQty.value = 1
  showScanModal.value = true
}

function confirmScan() {
  if (scannedProduct.value && selectedWorker.value) {
    inventoryStore.assignItem(selectedWorker.value.id, scannedProduct.value, scanQty.value)
  }
  showScanModal.value = false
}

// Manual add
const manualProductId = ref('')
const manualQty = ref(1)

function addManual() {
  if (!manualProductId.value || !selectedWorker.value) return
  const product = products.find(p => p.id === manualProductId.value)
  if (product) inventoryStore.assignItem(selectedWorker.value.id, product, manualQty.value)
  manualProductId.value = ''
  manualQty.value = 1
}

// Cart
const cartItems = computed(() =>
  selectedWorker.value ? inventoryStore.getWorkerInventory(selectedWorker.value.id) : []
)

function changeQty(item, delta) {
  const newQty = item.quantity + delta
  if (newQty <= 0) {
    inventoryStore.removeItem(selectedWorker.value.id, item.productId)
  } else {
    inventoryStore.updateQuantity(selectedWorker.value.id, item.productId, newQty)
  }
}

function removeItem(item) {
  inventoryStore.removeItem(selectedWorker.value.id, item.productId)
}

// Product helpers
const productCategories = computed(() => [...new Set(products.map(p => p.category))])
function productsByCategory(cat) {
  return products.filter(p => p.category === cat)
}
</script>
