<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { Icon } from '@iconify/vue'
import { useColorMode } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'

// ------------------------------
// Color palette with OKLCH values
// ------------------------------
const colors = {
  blue: {
    class: 'bg-blue-500/40 hover:bg-blue-500/60',
    light: { primary: 'oklch(0.5 0.2 240)', ring: 'oklch(0.45 0.2 240)' },
    dark: { primary: 'oklch(0.7 0.2 240)', ring: 'oklch(0.6 0.2 240)' },
  },
  emerald: {
    class: 'bg-emerald-500/40 hover:bg-emerald-500/60',
    light: { primary: 'oklch(0.6 0.18 165)', ring: 'oklch(0.55 0.18 165)' },
    dark: { primary: 'oklch(0.7 0.18 165)', ring: 'oklch(0.65 0.18 165)' },
  },
  red: {
    class: 'bg-red-500/40 hover:bg-red-500/60',
    light: { primary: 'oklch(0.55 0.22 25)', ring: 'oklch(0.5 0.22 25)' },
    dark: { primary: 'oklch(0.65 0.22 25)', ring: 'oklch(0.6 0.22 25)' },
  },
  indigo: {
    class: 'bg-indigo-500/40 hover:bg-indigo-500/60',
    light: { primary: 'oklch(0.5 0.2 270)', ring: 'oklch(0.45 0.2 270)' },
    dark: { primary: 'oklch(0.7 0.2 270)', ring: 'oklch(0.65 0.2 270)' },
  },
  pink: {
    class: 'bg-pink-500/40 hover:bg-pink-500/60',
    light: { primary: 'oklch(0.65 0.2 350)', ring: 'oklch(0.6 0.2 350)' },
    dark: { primary: 'oklch(0.75 0.2 350)', ring: 'oklch(0.7 0.2 350)' },
  },
  purple: {
    class: 'bg-purple-500/40 hover:bg-purple-500/60',
    light: { primary: 'oklch(0.55 0.2 300)', ring: 'oklch(0.5 0.2 300)' },
    dark: { primary: 'oklch(0.7 0.2 300)', ring: 'oklch(0.65 0.2 300)' },
  },
  teal: {
    class: 'bg-teal-500/40 hover:bg-teal-500/60',
    light: { primary: 'oklch(0.55 0.15 180)', ring: 'oklch(0.5 0.15 180)' },
    dark: { primary: 'oklch(0.7 0.15 180)', ring: 'oklch(0.65 0.15 180)' },
  },
  yellow: {
    class: 'bg-yellow-500/40 hover:bg-yellow-500/60',
    light: { primary: 'oklch(0.75 0.15 90)', ring: 'oklch(0.7 0.15 90)' },
    dark: { primary: 'oklch(0.8 0.15 90)', ring: 'oklch(0.75 0.15 90)' },
  },
  gray: {
    class: 'bg-gray-500/40 hover:bg-gray-500/60',
    light: { primary: 'oklch(0.5 0 0)', ring: 'oklch(0.45 0 0)' },
    dark: { primary: 'oklch(0.7 0 0)', ring: 'oklch(0.65 0 0)' },
  },
  violet: {
    class: 'bg-violet-500/40 hover:bg-violet-500/60',
    light: { primary: 'oklch(0.55 0.22 285)', ring: 'oklch(0.5 0.22 285)' },
    dark: { primary: 'oklch(0.7 0.22 285)', ring: 'oklch(0.65 0.22 285)' },
  },
  orange: {
    class: 'bg-orange-500/40 hover:bg-orange-500/60',
    light: { primary: 'oklch(0.65 0.18 45)', ring: 'oklch(0.6 0.18 45)' },
    dark: { primary: 'oklch(0.75 0.18 45)', ring: 'oklch(0.7 0.18 45)' },
  },
}

// ------------------------------
// Theme mode
// ------------------------------
const mode = useColorMode({
  attribute: 'class',
  modes: {
    light: 'light',
    dark: 'dark',
  },
})

const selectedColor = ref('blue')
const isOpen = ref(false)
// Both default to true (enabled by default)
const customCursorEnabled = ref(true)
const customChromaticAberrationEnabled = ref(true)

// ------------------------------
// Initialize from storage
// ------------------------------
onMounted(() => {
  // Load saved color
  const savedColor = localStorage.getItem('theme-color')
  if (savedColor && colors[savedColor as keyof typeof colors]) {
    selectedColor.value = savedColor
  }

  // Load cursor preference (default true if not set)
  const savedCursor = localStorage.getItem('custom-cursor-enabled')
  customCursorEnabled.value = savedCursor === null ? true : savedCursor === 'true'

  // Load chromatic-aberration preference (default true if not set)
  const savedChromaticAberration = localStorage.getItem('custom-chromatic-aberration-enabled')
  customChromaticAberrationEnabled.value =
    savedChromaticAberration === null ? true : savedChromaticAberration === 'true'

  // Apply the color to document
  applyColorTheme(selectedColor.value)
})

// ------------------------------
// Apply color theme to document
// ------------------------------
const applyColorTheme = (colorName: string) => {
  const color = colors[colorName as keyof typeof colors]
  if (!color) return

  const root = document.documentElement
  const isDark = root.classList.contains('dark')

  const values = isDark ? color.dark : color.light

  root.style.setProperty('--primary', values.primary)
  root.style.setProperty('--ring', values.ring)
  root.style.setProperty('--sidebar-primary', values.primary)
  root.style.setProperty('--sidebar-ring', values.ring)
  // root.setAttribute('data-theme-color', colorName)
  root.dataset.themeColor = colorName
}

// ------------------------------
// Toggle custom cursor
// ------------------------------
const toggleCursor = () => {
  customCursorEnabled.value = !customCursorEnabled.value
  localStorage.setItem('custom-cursor-enabled', String(customCursorEnabled.value))

  // Dispatch custom event to App.vue
  globalThis.dispatchEvent(
    new CustomEvent('toggle-custom-cursor', {
      detail: { enabled: customCursorEnabled.value },
    }),
  )
}

const toggleChromaticAberration = () => {
  customChromaticAberrationEnabled.value = !customChromaticAberrationEnabled.value
  localStorage.setItem(
    'custom-chromatic-aberration-enabled',
    String(customChromaticAberrationEnabled.value),
  )

  // Dispatch custom event to App.vue
  globalThis.dispatchEvent(
    new CustomEvent('toggle-chromatic-aberration', {
      detail: { enabled: customChromaticAberrationEnabled.value },
    }),
  )
}

// ------------------------------
// Watchers for persistence and theme updates
// ------------------------------
watch(selectedColor, (val) => {
  localStorage.setItem('theme-color', val)
  applyColorTheme(val)
})

watch(mode, () => {
  applyColorTheme(selectedColor.value)
})

// ------------------------------
// Computed icon based on current mode
// ------------------------------
const currentIcon = computed(() => {
  if (mode.value === 'dark') return 'radix-icons:moon'
  return 'radix-icons:sun'
})

// ------------------------------
// Mode toggle options
// ------------------------------
const modeOptions = [
  { value: 'light', icon: 'radix-icons:sun', label: 'Light' },
  { value: 'dark', icon: 'radix-icons:moon', label: 'Dark' },
  { value: 'auto', icon: 'radix-icons:desktop', label: 'System' },
]
</script>

<template>
  <Popover v-model:open="isOpen">
    <PopoverTrigger as-child>
      <Button variant="outline" size="icon" class="relative">
        <Icon :icon="currentIcon" class="h-5 w-5 transition-transform" />
        <span class="sr-only">Toggle theme</span>
      </Button>
    </PopoverTrigger>

    <PopoverContent class="w-48 p-3" align="end">
      <!-- Theme Mode Selection -->
      <div class="mb-3 pb-3 border-b border-border">
        <p class="text-xs font-medium mb-2 text-muted-foreground">Theme Mode</p>
        <div class="flex flex-col gap-1">
          <button
            v-for="option in modeOptions"
            :key="option.value"
            @click="mode = option.value as any"
            class="flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-accent transition-colors text-sm"
          >
            <div class="flex items-center gap-2">
              <Icon :icon="option.icon" class="h-4 w-4" />
              <span>{{ option.label }}</span>
            </div>
            <Icon v-if="mode === option.value" icon="mdi:check" class="h-4 w-4 text-primary" />
          </button>
        </div>
      </div>

      <!-- Color Selection -->
      <div class="mb-3 pb-3 border-b border-border">
        <p class="text-xs font-medium mb-2 text-muted-foreground">Accent Color</p>
        <div class="flex flex-wrap gap-3">
          <button
            v-for="(color, colorName) in colors"
            :key="colorName"
            @click="selectedColor = colorName"
            :class="[
              color.class,
              'h-8 w-8 rounded-full relative transition-all duration-200 ring-offset-background',
              selectedColor === colorName ? 'ring-2 ring-primary ring-offset-2' : 'hover:scale-110',
            ]"
            :title="colorName"
          >
            <Icon
              v-if="selectedColor === colorName"
              icon="mdi:check-bold"
              class="absolute inset-0 m-auto h-3.5 w-3.5 text-white drop-shadow"
            />
          </button>
        </div>
      </div>

      <!-- Custom Cursor Toggle -->
      <div>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Icon
              :icon="customCursorEnabled ? 'mdi:cursor-default-outline' : 'mdi:cursor-default'"
              class="h-4 w-4 text-muted-foreground"
            />
            <span class="text-sm">{{
              customCursorEnabled ? 'Custom Cursor' : 'Default Cursor'
            }}</span>
          </div>
          <Switch :checked="customCursorEnabled" @click="toggleCursor" />
        </div>
      </div>

      <!-- Chromatic Aberration Toggle -->
      <div class="mt-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Icon icon="mdi:blur-linear" class="h-4 w-4 text-muted-foreground" />
            <span class="text-sm">{{
              customChromaticAberrationEnabled ? 'Color fringing on' : 'Color fringing off'
            }}</span>
          </div>
          <Switch :checked="customChromaticAberrationEnabled" @click="toggleChromaticAberration" />
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
