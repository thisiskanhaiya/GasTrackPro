<template>
  <span :class="['badge', variantClass]">
    <slot />
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: { type: String, default: 'blue' }
})

const variantClass = computed(() => ({
  green: 'badge-green',
  yellow: 'badge-yellow',
  blue: 'badge-blue',
  red: 'badge-red'
}[props.variant] || 'badge-blue'))
</script>
