<script setup lang="ts">
import { computed } from 'vue'

const isDark = computed(() => {
  const htmlElement = document.documentElement
  return (
    htmlElement.classList.contains('dark') ||
    (!htmlElement.classList.contains('light') &&
      globalThis.matchMedia('(prefers-color-scheme: dark)').matches)
  )
})
</script>

<template>
  <footer
    class="w-full terminal-nav transition-all duration-500 p-6"
    :class="
      isDark
        ? 'border-green-500 bg-black/50 backdrop-blur shadow-green-500/30'
        : 'border-orange-500 bg-amber-50/50 backdrop-blur shadow-orange-500/30'
    "
  >
    <div class="container mx-auto flex flex-col items-center justify-center space-y-2">
      <div class="text-sm dark:text-green-400 text-orange-200">
        &copy; 2002 - {{ new Date().getFullYear() }} Odyssey Studio
      </div>
      <div class="text-xs opacity-75 dark:text-green-400 text-orange-300">All rights reserved</div>
    </div>
  </footer>
</template>

<style scoped>
.terminal-nav::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent 0%, var(--primary-color) 50%, transparent 100%);
  animation: borderScan 3s linear infinite;
}

@keyframes borderScan {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}
</style>
