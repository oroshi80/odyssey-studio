<script setup lang="ts">
import BaseTerminalLayout from '@/components/layout/BaseTerminalLayout.vue'
</script>

<template>
  <BaseTerminalLayout>
    <!-- Simple top beam -->
    <div
      class="z-50 w-full border-black/20 border-b-2 shadow-lg terminal-nav transition-all duration-500"
    ></div>

    <!-- Main content -->
    <main class="flex-grow overflow-auto relative z-20">
      <router-view />
    </main>
  </BaseTerminalLayout>
</template>

<style scoped>
/* Only layout-specific styles if needed */
.terminal-nav {
  position: relative;
}

.terminal-nav::before {
  content: '';
  position: absolute;
  top: 0;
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
