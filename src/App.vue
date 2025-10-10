<template>
  <div>
    <Toaster theme="system" richColors />
    <!-- Main cursor - only shown if enabled -->
    <div
      v-if="cursorEnabled"
      class="cursor-main"
      :class="{ 'dark-theme': isDark, 'light-theme': !isDark }"
      :style="{
        left: `${cursorPos.x}px`,
        top: `${cursorPos.y}px`,
      }"
    >
      <!-- Pointer arrow -->
      <svg class="cursor-pointer" width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87a.5.5 0 0 0 .35-.85L6.35 2.85a.5.5 0 0 0-.85.35Z"
          class="pointer-fill"
        />
        <path
          d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87a.5.5 0 0 0 .35-.85L6.35 2.85a.5.5 0 0 0-.85.35Z"
          class="pointer-stroke"
          stroke-width="1.5"
        />
      </svg>

      <!-- Glow effect -->
      <div class="cursor-glow"></div>
    </div>

    <!-- Trail lines - only shown if enabled -->
    <svg v-if="cursorEnabled" class="trail-canvas" :style="{ width: '100vw', height: '100vh' }">
      <path
        v-for="line in trailLines"
        :key="line.id"
        :d="line.path"
        class="trail-line"
        :class="{ 'dark-theme': isDark, 'light-theme': !isDark }"
        :style="{ opacity: line.opacity }"
        fill="none"
        stroke-width="2"
        stroke-linecap="round"
      />
    </svg>

    <RouterView />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { RouterView } from 'vue-router'

import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'

const cursorPos = ref({ x: 0, y: 0 })
const trailPoints = ref<Array<{ x: number; y: number }>>([])
const trailLines = ref<Array<{ id: number; path: string; opacity: number }>>([])
const isDark = ref(true)
const cursorEnabled = ref(true)
const chromaticAberrationEnabled = ref(true)
let fadeInterval: number | null = null

// Load preferences
onMounted(() => {
  // Load cursor preference
  const savedCursor = localStorage.getItem('custom-cursor-enabled')
  cursorEnabled.value = savedCursor === null ? true : savedCursor === 'true'

  // Load chromatic aberration preference
  const savedChromaticAberration = localStorage.getItem('custom-chromatic-aberration-enabled')
  chromaticAberrationEnabled.value =
    savedChromaticAberration === null ? true : savedChromaticAberration === 'true'

  updateTheme()
  globalThis.addEventListener('mousemove', handleMouseMove)

  // Watch for theme changes
  const observer = new MutationObserver(updateTheme)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  // Fade out trail lines
  fadeInterval = setInterval(() => {
    trailLines.value = trailLines.value
      .map((line) => ({ ...line, opacity: line.opacity - 0.05 }))
      .filter((line) => line.opacity > 0)
  }, 50)

  // Listen for toggle events
  globalThis.addEventListener('toggle-custom-cursor', handleCursorToggle as EventListener)
  globalThis.addEventListener(
    'toggle-chromatic-aberration',
    handleChromaticAberrationToggle as EventListener,
  )

  return () => observer.disconnect()
})

onBeforeUnmount(() => {
  globalThis.removeEventListener('mousemove', handleMouseMove)
  globalThis.removeEventListener('toggle-custom-cursor', handleCursorToggle as EventListener)
  globalThis.removeEventListener(
    'toggle-chromatic-aberration',
    handleChromaticAberrationToggle as EventListener,
  )
  if (fadeInterval) {
    clearInterval(fadeInterval)
  }
})

// Handle cursor toggle from ThemeSelector
const handleCursorToggle = (e: CustomEvent) => {
  cursorEnabled.value = e.detail.enabled
}

// Handle chromatic aberration toggle from ThemeSelector
const handleChromaticAberrationToggle = (e: CustomEvent) => {
  chromaticAberrationEnabled.value = e.detail.enabled
}

// Watch cursor enabled state and update body class
watch(
  cursorEnabled,
  (enabled) => {
    localStorage.setItem('custom-cursor-enabled', String(enabled))
    if (enabled) {
      document.body.classList.add('custom-cursor-active')
    } else {
      document.body.classList.remove('custom-cursor-active')
      trailPoints.value = []
      trailLines.value = []
    }
  },
  { immediate: true },
)

// Watch chromatic aberration state and update html class
watch(
  chromaticAberrationEnabled,
  (enabled) => {
    localStorage.setItem('custom-chromatic-aberration-enabled', String(enabled))
    if (enabled) {
      document.documentElement.classList.add('chromatic-aberration')
    } else {
      document.documentElement.classList.remove('chromatic-aberration')
    }
  },
  { immediate: true },
)

// Detect theme
const updateTheme = () => {
  const htmlElement = document.documentElement
  isDark.value = htmlElement.classList.contains('dark')

  // Force re-render by triggering reactivity
  cursorPos.value = { ...cursorPos.value }
}

const handleMouseMove = (e: MouseEvent) => {
  const newPos = { x: e.clientX, y: e.clientY }
  const oldPos = cursorPos.value
  cursorPos.value = newPos

  if (!cursorEnabled.value) return

  updateTrailPoints(newPos)
  createTrailLine(newPos, oldPos)
}

const updateTrailPoints = (newPos: { x: number; y: number }) => {
  trailPoints.value.push(newPos)
  if (trailPoints.value.length > 20) {
    trailPoints.value.shift()
  }
}

const createTrailLine = (newPos: { x: number; y: number }, oldPos: { x: number; y: number }) => {
  if (trailPoints.value.length < 2) return

  const distance = calculateDistance(newPos, oldPos)

  // Only create lines when moving (not when stationary)
  if (distance <= 2) return

  const linePoints = trailPoints.value.slice(-8)
  if (linePoints.length < 2) return

  const path = buildSmoothPath(linePoints)
  addTrailLine(path)
}

const calculateDistance = (pos1: { x: number; y: number }, pos2: { x: number; y: number }) => {
  return Math.sqrt(Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2))
}

const buildSmoothPath = (linePoints: Array<{ x: number; y: number }>) => {
  let path = `M ${linePoints[0].x} ${linePoints[0].y}`

  for (let i = 1; i < linePoints.length - 1; i++) {
    const xc = (linePoints[i].x + linePoints[i + 1].x) / 2
    const yc = (linePoints[i].y + linePoints[i + 1].y) / 2
    path += ` Q ${linePoints[i].x} ${linePoints[i].y} ${xc} ${yc}`
  }

  const lastPoint = linePoints[linePoints.length - 1]
  path += ` L ${lastPoint.x} ${lastPoint.y}`

  return path
}

const addTrailLine = (path: string) => {
  const array = new Uint32Array(1)
  globalThis.crypto.getRandomValues(array)

  trailLines.value.push({
    id: Date.now() + array[0], // secure random addition
    path,
    opacity: 0.8,
  })

  if (trailLines.value.length > 8) {
    trailLines.value.shift()
  }
}
</script>

<style scoped>
.cursor-main {
  position: fixed;
  pointer-events: none;
  z-index: 9999;
  filter: drop-shadow(0 0 4px currentColor);
}

.cursor-pointer {
  position: relative;
  display: block;
}

.dark-theme .pointer-fill {
  fill: #00ff41;
}

.light-theme .pointer-fill {
  fill: #fbbf24;
}

.dark-theme .pointer-stroke {
  stroke: #003d16;
}

.light-theme .pointer-stroke {
  stroke: #92400e;
}

.cursor-glow {
  position: absolute;
  top: 8px;
  left: 8px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  filter: blur(8px);
  opacity: 0.4;
  animation: pulse 2s ease-in-out infinite;
}

.dark-theme .cursor-glow {
  background: #00ff41;
}

.light-theme .cursor-glow {
  background: #fbbf24;
}

.trail-canvas {
  position: fixed;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 9998;
}

.trail-line {
  transition: opacity 0.1s linear;
}

.dark-theme.trail-line {
  stroke: #00ff41;
  filter: drop-shadow(0 0 2px #00ff41);
}

.light-theme.trail-line {
  stroke: #fbbf24;
  filter: drop-shadow(0 0 2px #fbbf24);
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.2;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.5);
  }
}
</style>

<style>
/* Global styles to hide default cursor only when custom cursor is active */
body.custom-cursor-active,
body.custom-cursor-active * {
  cursor: none !important;
}

/* Global chromatic aberration effect */
.chromatic-aberration * {
  animation: rgbSplit 8s ease-in-out infinite;
}

@keyframes rgbSplit {
  0%,
  100% {
    text-shadow:
      -1px 0 0 rgba(255, 0, 0, 0.3),
      1px 0 0 rgba(0, 255, 255, 0.3);
  }
  50% {
    text-shadow:
      -2px 0 0 rgba(255, 0, 0, 0.5),
      2px 0 0 rgba(0, 255, 255, 0.5);
  }
}
</style>
