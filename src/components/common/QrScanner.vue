<template>
  <div class="relative rounded-xl overflow-hidden bg-black" :style="{ height: height + 'px' }">
    <!-- Camera feed -->
    <video
      ref="videoEl"
      class="w-full h-full object-cover"
      autoplay
      playsinline
      muted
    />

    <!-- Scanning frame overlay -->
    <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div class="relative w-48 h-48">
        <!-- Corner brackets -->
        <span class="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-400 rounded-tl-lg"></span>
        <span class="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-400 rounded-tr-lg"></span>
        <span class="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-400 rounded-bl-lg"></span>
        <span class="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-400 rounded-br-lg"></span>
        <!-- Scan line animation -->
        <div class="scan-line absolute left-1 right-1 h-0.5 bg-blue-400 opacity-80"></div>
      </div>
    </div>

    <!-- Status bar -->
    <div class="absolute bottom-0 left-0 right-0 px-4 py-2 bg-black/60 text-center">
      <p v-if="error" class="text-red-400 text-xs">{{ error }}</p>
      <p v-else-if="scanning" class="text-blue-300 text-xs animate-pulse">Scanning for QR code…</p>
      <p v-else class="text-gray-400 text-xs">Initialising camera…</p>
    </div>

    <!-- Flash on detect -->
    <div
      v-if="flashVisible"
      class="absolute inset-0 bg-white/30 pointer-events-none transition-opacity duration-200"
    />

    <!-- Hidden canvas for frame grabbing -->
    <canvas ref="canvasEl" class="hidden" />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import jsQR from 'jsqr'

const props = defineProps({
  height: { type: Number, default: 260 },
  active: { type: Boolean, default: true }
})
const emit = defineEmits(['scan'])

const videoEl = ref(null)
const canvasEl = ref(null)
const scanning = ref(false)
const error = ref('')
const flashVisible = ref(false)

let stream = null
let rafId = null
let lastCode = ''
let lastCodeTime = 0

async function startCamera() {
  error.value = ''
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
    })
    videoEl.value.srcObject = stream
    await videoEl.value.play()
    scanning.value = true
    tick()
  } catch (e) {
    error.value = e.name === 'NotAllowedError'
      ? 'Camera access denied. Please allow camera permission.'
      : 'Camera not available on this device.'
  }
}

function tick() {
  if (!videoEl.value || videoEl.value.readyState < 2) {
    rafId = requestAnimationFrame(tick)
    return
  }
  const canvas = canvasEl.value
  const video = videoEl.value
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const code = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: 'dontInvert'
  })
  if (code) {
    const now = Date.now()
    // Debounce: same code must not fire again within 2 seconds
    if (code.data !== lastCode || now - lastCodeTime > 2000) {
      lastCode = code.data
      lastCodeTime = now
      triggerFlash()
      emit('scan', code.data)
    }
  }
  rafId = requestAnimationFrame(tick)
}

function triggerFlash() {
  flashVisible.value = true
  setTimeout(() => { flashVisible.value = false }, 250)
}

function stopCamera() {
  scanning.value = false
  if (rafId) cancelAnimationFrame(rafId)
  if (stream) {
    stream.getTracks().forEach(t => t.stop())
    stream = null
  }
}

onMounted(startCamera)
onBeforeUnmount(stopCamera)
</script>

<style scoped>
.scan-line {
  animation: scanMove 2s linear infinite;
}
@keyframes scanMove {
  0%   { top: 4px; }
  50%  { top: calc(100% - 4px); }
  100% { top: 4px; }
}
</style>
