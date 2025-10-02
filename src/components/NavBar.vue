<script setup lang="ts">
import { ref, computed } from 'vue'
import { Button } from '@/components/ui/button'
import ThemeSelector from '@/components/ThemeSelector.vue'
import { Menu, X } from 'lucide-vue-next'
import { useColorMode } from '@vueuse/core'
import { useRouter } from 'vue-router'

const router = useRouter()

const mode = useColorMode()
const isDark = computed(() => mode.value === 'dark')

const mobileMenuOpen = ref(false)
const activeRoute = ref('home')

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

const setActive = (id: string) => {
  mobileMenuOpen.value = false // Close menu immediately
  activeRoute.value = id
  const route = id === 'home' ? '/home' : `/${id}`
  router.push(route)
}

// watch route changes to update activeRoute
router.afterEach((to) => {
  const path = to.path === '/' ? 'home' : to.path.replace('/', '')
  activeRoute.value = path
})
</script>

<template>
  <!-- Navigation Bar -->
  <div class="w-full sm:max-w-7xl sm:mx-auto sm:px-6 lg:px-8">
    <div class="flex justify-between items-center h-20">
      <!-- Logo -->
      <div class="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity">
        <router-link to="/">
          <img
            src="@/assets/odyssey-studio-logo.png"
            alt="Odyssey Studio Logo"
            class="h-20 w-20 object-contain"
          />
        </router-link>
        <router-link to="/">
          <span
            class="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent -ml-10"
          >
            Odyssey Studio
          </span>
        </router-link>
      </div>

      <!-- Desktop Navigation -->
      <div class="hidden md:flex items-center space-x-1">
        <Button
          v-for="item in navItems"
          :key="item.id"
          variant="ghost"
          class="matrix-button relative px-4 py-2 font-mono group"
          :class="{ 'dark-mode': isDark }"
          @click="setActive(item.id)"
        >
          <span class="relative z-10">{{ item.label }}</span>

          <!-- Matrix shimmer -->
          <span
            class="absolute inset-0 opacity-0 group-hover:opacity-100 animate-matrix-rain"
            :class="
              isDark
                ? 'bg-gradient-to-b from-transparent via-green-500/20 to-transparent'
                : 'bg-gradient-to-b from-transparent via-amber-500/20 to-transparent'
            "
          ></span>

          <!-- Scanline -->
          <span
            class="absolute inset-0 opacity-0 group-hover:opacity-100 animate-scan"
            :class="
              isDark
                ? 'bg-gradient-to-t from-transparent via-green-500/10 to-transparent'
                : 'bg-gradient-to-t from-transparent via-amber-500/10 to-transparent'
            "
          ></span>

          <!-- Active underline -->
          <span
            v-if="activeRoute === item.id"
            class="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 rounded-full"
            :class="
              isDark
                ? 'bg-green-500 shadow-[0_0_10px_#00ff00]'
                : 'bg-amber-500 shadow-[0_0_10px_#ff6b00]'
            "
          />
        </Button>

        <div class="ml-4 pl-4 border-l">
          <ThemeSelector />
        </div>
      </div>

      <!-- Mobile Menu Button -->
      <div class="md:hidden flex items-center space-x-2">
        <ThemeSelector />
        <Button
          variant="ghost"
          size="icon"
          @click="mobileMenuOpen = !mobileMenuOpen"
          :aria-label="mobileMenuOpen ? 'Close menu' : 'Open menu'"
        >
          <Menu v-if="!mobileMenuOpen" class="h-5 w-5" />
          <X v-else class="h-5 w-5" />
        </Button>
      </div>
    </div>
  </div>

  <!-- Mobile Menu -->
  <Transition
    enter-active-class="transition-all duration-200 ease-out"
    enter-from-class="opacity-0 -translate-y-2"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition-all duration-150 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 -translate-y-2"
  >
    <div v-if="mobileMenuOpen" class="md:hidden border-t bg-background/95 backdrop-blur">
      <div class="px-4 py-3 space-y-1">
        <Button
          v-for="item in navItems"
          :key="item.id"
          :variant="activeRoute === item.id ? 'default' : 'ghost'"
          class="w-full justify-start font-mono"
          @click="setActive(item.id)"
        >
          {{ item.label }}
        </Button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.supports-backdrop-blur {
  backdrop-filter: blur(8px);
}

/* Matrix effects */
@keyframes matrix-rain {
  0% {
    background-position: 0 -200%;
  }
  100% {
    background-position: 0 200%;
  }
}
.animate-matrix-rain {
  background-size: 100% 200%;
  animation: matrix-rain 1.8s linear infinite;
}

@keyframes scan {
  0% {
    transform: translateY(100%);
  }
  100% {
    transform: translateY(-100%);
  }
}
.animate-scan {
  animation: scan 2.5s linear infinite;
}

/* Matrix Button - Light Mode (Amber) */
.matrix-button {
  color: #885804; /* amber-500 */
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.matrix-button:hover {
  text-shadow:
    0 0 5px #ff6b00,
    0 0 10px #ff6b00;
}

/* Matrix Button - Dark Mode (Green) */
.matrix-button.dark-mode {
  color: #22c55e; /* green-500 */
}

.matrix-button.dark-mode:hover {
  text-shadow:
    0 0 5px #00ff00,
    0 0 10px #00ff00;
}
</style>
