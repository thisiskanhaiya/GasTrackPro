<template>
  <div :class="['card p-5', colorClass]">
    <p class="text-sm font-medium text-gray-500 mb-1">{{ label }}</p>
    <p class="text-3xl font-bold" :class="valueColorClass">{{ value }}</p>
    <p v-if="sub" class="text-xs text-gray-400 mt-1">{{ sub }}</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: String,
  value: [String, Number],
  sub: String,
  color: { type: String, default: 'default' }
})

const colorClass = computed(() => ({
  yellow: 'border-yellow-200 bg-yellow-50',
  green: 'border-green-200 bg-green-50',
  blue: 'border-blue-200 bg-blue-50',
  red: 'border-red-200 bg-red-50',
  default: ''
}[props.color] || ''))

const valueColorClass = computed(() => ({
  yellow: 'text-yellow-600',
  green: 'text-green-600',
  blue: 'text-blue-600',
  red: 'text-red-600',
  default: 'text-gray-900'
}[props.color] || 'text-gray-900'))
</script>
