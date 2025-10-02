<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useColorMode } from '@vueuse/core'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const colorMode = useColorMode()

// Animation states
const showNoise = ref(true)
const showNameInput = ref(false)
const showTypingSequence = ref(false)
const nameInput = ref('')
const displayedText = ref('')

// Noise effect
const noiseOpacity = ref(1)

// Sound
const knockSound = new Audio(new URL('@/assets/KnockKnock.mp3', import.meta.url).href)

// Dynamic lines based on username
const getLines = (name: string) => [
  { text: `Welcome ${name}, click logo to enter `, pause: 5000, clear: true },
  { text: `${name}. `, pause: 2000, clear: true },
  { text: `${name}, are you awake? `, pause: 3000, clear: true },
  { text: 'Knock knock ', pause: 3000, clear: false, sound: true },
]

const isDark = computed(() => colorMode.value === 'dark')

function typeLine(line: string, speed = 80): Promise<void> {
  return new Promise((resolve) => {
    let i = 0
    displayedText.value = ''
    const interval = setInterval(() => {
      if (i < line.length) {
        displayedText.value += line[i]
        i++
      } else {
        clearInterval(interval)
        resolve()
      }
    }, speed)
  })
}

async function runSequence(name: string) {
  const lines = getLines(name)
  for (const line of lines) {
    await typeLine(line.text)
    if (line.sound) {
      knockSound.play().catch(() => {})
    }
    await new Promise((r) => setTimeout(r, line.pause))
    if (line.clear) {
      displayedText.value = ''
    }
  }
}

function handleNameSubmit() {
  const trimmedName = nameInput.value.trim()
  if (trimmedName) {
    userStore.setUsername(trimmedName)
    showNameInput.value = false
    showTypingSequence.value = true
    runSequence(trimmedName)
  } else {
    // shake input field
    const inputField = document.querySelector('input')
    if (inputField) {
      inputField.classList.add('shake')
      setTimeout(() => inputField.classList.remove('shake'), 500)
    }
  }
}

onMounted(async () => {
  document.title = 'Odyssey Studio'
  // Check if user already entered name
  if (userStore.hasEnteredName) {
    showNoise.value = false
    showTypingSequence.value = true
    runSequence(userStore.username)
    return
  }

  // TV startup sequence
  // 1. Show white noise for 3 seconds
  await new Promise((r) => setTimeout(r, 3000))

  // 2. Fade out noise
  noiseOpacity.value = 0
  await new Promise((r) => setTimeout(r, 800))

  // 3. Hide noise and show name input
  showNoise.value = false
  showNameInput.value = true
})
</script>

<template>
  <main class="h-screen flex flex-col items-center justify-center relative overflow-hidden">
    <!-- TV White Noise -->
    <div
      v-if="showNoise"
      class="absolute inset-0 z-100 bg-black transition-opacity duration-800"
      :style="{ opacity: noiseOpacity }"
    >
      <div class="white-noise"></div>
      <div class="scanlines"></div>
      <div class="tv-static-overlay"></div>
    </div>

    <!-- Name Input Screen -->
    <div
      v-if="showNameInput"
      class="flex flex-col items-center justify-center gap-8 animate-fade-in"
    >
      <div class="text-center space-y-4">
        <h1
          class="font-mono text-3xl mb-8 terminal-glow"
          :class="isDark ? 'text-lime-500' : 'text-orange-600'"
        >
          IDENTITY VERIFICATION REQUIRED
        </h1>
        <p
          class="font-mono text-lg terminal-glow"
          :class="isDark ? 'text-lime-400' : 'text-orange-500'"
        >
          Enter your name/nickname/handle:
        </p>
      </div>

      <form @submit.prevent="handleNameSubmit" class="flex flex-col items-center gap-4">
        <div class="relative">
          <input
            v-model="nameInput"
            type="text"
            maxlength="20"
            autocomplete="off"
            class="terminal-input font-mono text-xl px-6 py-3 w-80 bg-transparent border-2 focus:outline-none transition-all duration-300"
            :class="
              isDark
                ? 'border-lime-500 text-lime-500 focus:shadow-lime'
                : 'border-orange-600 text-orange-600 focus:shadow-orange'
            "
            placeholder="Type here..."
            autofocus
          />
        </div>

        <button
          type="submit"
          class="terminal-button font-mono text-lg px-8 py-3 border-2 transition-all duration-300 hover:scale-105 active:scale-95"
          :class="
            isDark
              ? 'border-lime-500 text-lime-500 hover:bg-lime-500/10'
              : 'border-orange-600 text-orange-600 hover:bg-orange-600/10'
          "
        >
          [ ENTER ]
        </button>
      </form>

      <div
        class="font-mono text-sm mt-4 terminal-glow opacity-60"
        :class="isDark ? 'text-lime-500' : 'text-orange-500'"
      >
        Press Enter to continue...
      </div>
    </div>

    <!-- Typing Sequence Screen -->
    <div
      v-if="showTypingSequence"
      class="flex flex-col items-center justify-center gap-10 animate-fade-in"
    >
      <div class="font-mono text-2xl text-center mb-10 min-h-[2.5rem] terminal-glow">
        <span :class="isDark ? 'text-lime-500' : 'text-orange-600'">{{ displayedText }}</span>
        <span class="cursor-indicator" :class="isDark ? 'text-lime-500' : 'text-orange-600'">
          █
        </span>
      </div>

      <router-link to="/home" class="logo-container">
        <img
          src="@/assets/odyssey-studio-logo.png"
          alt="Odyssey Studio Logo"
          class="h-150 w-150 object-contain hover:scale-110 transition-transform duration-300"
        />
      </router-link>
    </div>
  </main>
</template>

<style scoped>
/* White Noise Animation */
.white-noise {
  position: absolute;
  inset: 0;
  background: #000;
  animation: noise 0.2s steps(10) infinite;
  opacity: 0.9;
}

@keyframes noise {
  0% {
    background-position: 0 0;
    filter: hue-rotate(0deg);
  }
  10% {
    background-position: -5% -10%;
  }
  20% {
    background-position: -15% 5%;
  }
  30% {
    background-position: 7% -25%;
  }
  40% {
    background-position: 20% 25%;
  }
  50% {
    background-position: -25% 10%;
  }
  60% {
    background-position: 15% 5%;
  }
  70% {
    background-position: 0 15%;
  }
  80% {
    background-position: 25% 35%;
  }
  90% {
    background-position: -10% 10%;
  }
  100% {
    background-position: 0 0;
  }
}

.white-noise::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url('data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="n"><feTurbulence baseFrequency="0.9" numOctaves="4" stitchTiles="stitch"/></filter><rect width="300" height="300" filter="url(%23n)" opacity="0.3"/></svg>');
  background-repeat: repeat;
  animation: noise-grain 0.1s steps(10) infinite;
}

@keyframes noise-grain {
  0%,
  100% {
    transform: translate(0, 0);
  }
  10% {
    transform: translate(-5%, -5%);
  }
  20% {
    transform: translate(-10%, 5%);
  }
  30% {
    transform: translate(5%, -10%);
  }
  40% {
    transform: translate(-5%, 15%);
  }
  50% {
    transform: translate(-10%, 5%);
  }
  60% {
    transform: translate(15%, 0);
  }
  70% {
    transform: translate(0, 10%);
  }
  80% {
    transform: translate(-15%, 0);
  }
  90% {
    transform: translate(10%, 5%);
  }
}

.scanlines {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    rgba(255, 255, 255, 0.03),
    rgba(255, 255, 255, 0.03) 1px,
    transparent 1px,
    transparent 2px
  );
  pointer-events: none;
  animation: scanline-move 8s linear infinite;
}

@keyframes scanline-move {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(100%);
  }
}

.tv-static-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.7) 100%);
  animation: flicker-static 0.15s infinite alternate;
}

@keyframes flicker-static {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}

/* Fade In Animation */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.animate-fade-in {
  animation: fade-in 1s ease-out;
}

/* Terminal Input */
.terminal-input {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  text-transform: uppercase;
  letter-spacing: 2px;
}

.terminal-input::placeholder {
  opacity: 0.5;
}

.terminal-input.focus\:shadow-lime:focus {
  box-shadow: 0 0 20px rgba(0, 255, 0, 0.5);
}

.terminal-input.focus\:shadow-orange:focus {
  box-shadow: 0 0 20px rgba(255, 107, 0, 0.5);
}

.input-cursor {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 2px;
  height: 60%;
  animation: blink 1s ease-in-out infinite;
}

/* Terminal Glow Effect */
.terminal-glow {
  text-shadow: 0 0 10px currentColor;
}

/* Terminal Button */
.terminal-button {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  box-shadow: 0 0 15px currentColor;
  position: relative;
  overflow: hidden;
}

.terminal-button::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(45deg, transparent, currentColor, transparent);
  opacity: 0;
  transition: opacity 0.3s;
}

.terminal-button:hover::before {
  opacity: 0.1;
}

/* Cursor Blink */
.cursor-indicator {
  display: inline-block;
  font-family: 'Courier New', monospace;
  font-size: 1.5rem;
  animation: blink 1.5s ease-in-out infinite;
}

@keyframes blink {
  0%,
  50%,
  100% {
    opacity: 1;
  }
  25%,
  75% {
    opacity: 0;
  }
}

/* Logo Container */
.logo-container {
  filter: drop-shadow(0 0 20px currentColor);
}

/* Shake Animation */
.shake {
  animation: shake 0.5s;
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20%,
  60% {
    transform: translateX(-10px);
  }
  40%,
  80% {
    transform: translateX(10px);
  }
}
</style>
