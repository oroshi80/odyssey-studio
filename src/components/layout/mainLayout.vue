<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import NavBar from '@/components/NavBar.vue'
import FooterPage from '@/components/FooterPage.vue'
import { Icon } from '@iconify/vue'
import { commands } from '@/utils/TerminalCmd'
import BaseTerminalLayout from '@/components/layout/BaseTerminalLayout.vue'

// Theme detection - checks for dark mode
const isDark = ref(false)

const binaryInterval = ref<number>()
// const scanlineInterval = ref<number>()

const scrolled = ref(false)
const showNavbar = ref(true)
const lastScrollY = ref(0)
const matrixColumns = ref<
  Array<{ id: number; left: string; duration: number; delay: number; chars: string }>
>([])
const binaryChars = ref<string[]>([])
const scanlinePosition = ref(0)
const terminalLines = ref<Array<{ id: number; text: string; type: string; showCursor?: boolean }>>(
  [],
)
const terminalLineCounter = ref(0)

const typeCommand = async (command: string, delay = 40) => {
  const prompt = 'root@odyssey-studio:~# '

  // Add or update the prompt line with command being typed
  for (let i = 0; i <= command.length; i++) {
    const typingLine = terminalLines.value.find((line) => line.type === 'typing')
    if (typingLine) {
      typingLine.text = prompt + command.substring(0, i)
      typingLine.showCursor = true
    } else {
      terminalLines.value.push({
        id: terminalLineCounter.value++,
        text: prompt + command.substring(0, i),
        type: 'typing',
        showCursor: true,
      })
    }

    if (i < command.length) {
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
}

const executeCommand = async () => {
  const randomCommand = commands[Math.floor(Math.random() * commands.length)]

  // Type the command after the prompt
  await typeCommand(randomCommand.cmd, 40)

  // Convert typing line to command line (remove cursor)
  const typingLine = terminalLines.value.find((line) => line.type === 'typing')
  if (typingLine) {
    typingLine.type = 'command'
    typingLine.showCursor = false
  }

  // Wait a bit before showing output
  await new Promise((resolve) => setTimeout(resolve, 300))

  // Resolve output string if it's a function
  const outputString =
    typeof randomCommand.output === 'function' ? randomCommand.output() : randomCommand.output

  // Show output line by line
  const outputLines = outputString.split('\n')
  for (const line of outputLines) {
    terminalLines.value.push({
      id: terminalLineCounter.value++,
      text: line,
      type: 'output',
      showCursor: false,
    })

    // Keep only last 25 lines
    if (terminalLines.value.length > 25) {
      terminalLines.value.shift()
    }
    await new Promise((resolve) => setTimeout(resolve, 20))
  }

  // Add prompt after output with cursor
  terminalLines.value.push({
    id: terminalLineCounter.value++,
    text: 'root@odyssey-studio:~# ',
    type: 'prompt',
    showCursor: true,
  })

  // Keep only last 25 lines
  if (terminalLines.value.length > 25) {
    terminalLines.value.shift()
  }

  // Wait before next command
  await new Promise((resolve) => setTimeout(resolve, 3000 + Math.random() * 4000))

  // Sometimes clear the screen
  if (Math.random() > 0.7) {
    // Type clear command (the prompt is already there)
    const promptLine = terminalLines.value.find((line) => line.type === 'prompt')
    if (promptLine) {
      promptLine.type = 'typing'
      await typeCommand('clear', 40)

      // Convert typing line to command line
      const clearTypingLine = terminalLines.value.find((line) => line.type === 'typing')
      if (clearTypingLine) {
        clearTypingLine.type = 'command'
        clearTypingLine.showCursor = false
      }
    }

    // Wait a moment then clear
    await new Promise((resolve) => setTimeout(resolve, 500))
    terminalLines.value = []
    await new Promise((resolve) => setTimeout(resolve, 300))
  } else {
    // Remove the prompt before typing next command (it will be added as typing line)
    const promptIndex = terminalLines.value.findIndex((line) => line.type === 'prompt')
    if (promptIndex !== -1) {
      terminalLines.value.splice(promptIndex, 1)
    }
  }

  // Execute next command
  executeCommand()
}

const handleScroll = () => {
  const currentScrollY = window.scrollY
  scrolled.value = currentScrollY > 10

  // Show navbar when scrolling up, hide when scrolling down
  if (currentScrollY < lastScrollY.value || currentScrollY < 100) {
    showNavbar.value = true
  } else if (currentScrollY > lastScrollY.value && currentScrollY > 100) {
    showNavbar.value = false
  }

  lastScrollY.value = currentScrollY
}

// Check theme from HTML or system preference
const checkTheme = () => {
  const htmlElement = document.documentElement
  isDark.value =
    htmlElement.classList.contains('dark') ||
    (!htmlElement.classList.contains('light') &&
      globalThis.matchMedia('(prefers-color-scheme: dark)').matches)
}

const generateBinary = () => {
  const chars: string[] = []
  const array = new Uint32Array(200)
  globalThis.crypto.getRandomValues(array)

  for (let i = 0; i < 200; i++) {
    chars.push(array[i] % 2 === 0 ? '1' : '0')
  }
  binaryChars.value = chars
}

const getRandomMatrixChar = (): string => {
  const array = new Uint32Array(2)
  globalThis.crypto.getRandomValues(array)

  // First random value decides branch
  if (array[0] % 2 === 0) {
    // Second random value decides 0 or 1
    return array[1] % 2 === 0 ? '1' : '0'
  }

  // Random uppercase letter A–Z
  const letterCode = 65 + (array[0] % 26)
  return String.fromCodePoint(letterCode)
}

const getMatrixChars = (): string => {
  return Array.from({ length: 15 }, getRandomMatrixChar).join('\n')
}

// Computed styles based on theme
const themeColors = computed(() => {
  if (isDark.value) {
    return {
      primary: '#00ff00',
      primaryRgb: '0, 255, 0',
      bg: '#000000',
      text: '#00ff00',
    }
  } else {
    return {
      primary: '#ff6b00',
      primaryRgb: '255, 107, 0',
      bg: '#f5e6d3',
      text: '#ff6b00',
    }
  }
})

//Smoother Scanline Animation
let scanlineAnimationFrame: number | null = null
// let lastScanlineUpdate = 0

const animateScanline = () => {
  scanlinePosition.value = (scanlinePosition.value + 0.4) % 100 // Very small increment

  scanlineAnimationFrame = requestAnimationFrame(animateScanline)
}

onMounted(() => {
  globalThis.addEventListener('scroll', handleScroll)
  checkTheme()

  // Observe theme changes
  const observer = new MutationObserver(checkTheme)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  globalThis.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', checkTheme)

  // Initialize matrix
  matrixColumns.value = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: `${(i / 30) * 100}%`,
    duration: 3 + Math.random() * 2,
    delay: Math.random() * 2,
    chars: getMatrixChars(),
  }))

  generateBinary()
  binaryInterval.value = setInterval(generateBinary, 3000)

  // scanlineInterval.value = setInterval(() => {
  //   scanlinePosition.value = (scanlinePosition.value + 1) % 100
  // }, 50)
  // Start scanline animation
  scanlineAnimationFrame = requestAnimationFrame(animateScanline)

  // Start terminal
  setTimeout(executeCommand, 1000)
})

onUnmounted(() => {
  globalThis.removeEventListener('scroll', handleScroll)
  // Clean up intervals and animations
  if (binaryInterval.value) {
    clearInterval(binaryInterval.value)
  }
  if (scanlineAnimationFrame !== null) {
    cancelAnimationFrame(scanlineAnimationFrame)
  }
})

const scrollToTop = () => {
  globalThis.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <BaseTerminalLayout>
    <div
      id="top"
      class="min-h-screen flex flex-col relative overflow-hidden transition-colors duration-500"
      :class="isDark ? 'bg-black' : 'bg-[#f5e6d3]'"
      :style="{
        '--primary-color': themeColors.primary,
        '--primary-rgb': themeColors.primaryRgb,
        '--bg-color': themeColors.bg,
      }"
    >
      <!-- Terminal Background -->
      <div class="terminal-background" :class="{ 'dark-mode': isDark }">
        <div v-for="line in terminalLines" :key="line.id" class="terminal-line">
          <span>{{ line.text }}</span>
          <span v-if="line.showCursor" class="cursor-indicator" :class="{ 'dark-mode': isDark }"
            >█</span
          >
        </div>
      </div>

      <!-- Navbar -->
      <nav
        class="z-50 w-full border-b-2 shadow-lg terminal-nav transition-all duration-500"
        :class="
          isDark
            ? 'border-green-500 bg-black/50 backdrop-blur shadow-green-500/30'
            : 'border-orange-500 bg-amber-50/50 backdrop-blur shadow-orange-500/30'
        "
      >
        <NavBar />
      </nav>

      <!-- Main content -->
      <main class="flex-grow overflow-auto relative z-20">
        <router-view />
      </main>

      <!-- Footer -->
      <footer class="mt-4 relative z-10">
        <FooterPage />
      </footer>

      <!-- Scroll to top button -->
      <transition name="slide-fade">
        <div v-show="scrolled" class="fixed bottom-6 right-6 z-50">
          <div
            class="terminal-button group cursor-pointer"
            :class="{ 'dark-mode': isDark }"
            @click="scrollToTop"
          >
            <Icon
              :icon="isDark ? 'mdi:chevron-up' : 'mdi:arrow-up-bold'"
              class="transition-all duration-300 group-hover:-translate-y-1"
              :class="isDark ? 'text-green-400' : 'text-orange-500'"
              height="32"
              width="32"
            />
            <span class="terminal-text" :class="{ 'dark-mode': isDark }">TOP</span>
          </div>
        </div>
      </transition>
    </div>
  </BaseTerminalLayout>
</template>

<style scoped>
/* Terminal Background */
.terminal-background {
  position: fixed;
  top: 7rem;
  left: 2rem;
  right: 2rem;
  bottom: 2rem;
  z-index: 5;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  line-height: 1.4;
  color: rgba(255, 107, 0, 0.4);
  pointer-events: none;
  overflow: hidden;
  text-shadow: 0 0 3px rgba(255, 107, 0, 0.3);
}

.terminal-background.dark-mode {
  color: rgba(0, 255, 0, 0.4);
  text-shadow: 0 0 3px rgba(0, 255, 0, 0.3);
}

.terminal-line {
  white-space: pre;
  margin-bottom: 2px;
  animation: fadeIn 0.2s ease-in;
}

.terminal-line.typing {
  color: rgba(255, 107, 0, 0.7);
  font-weight: bold;
}

.terminal-background.dark-mode .terminal-line.typing {
  color: rgba(0, 255, 0, 0.7);
}

.terminal-line.output {
  opacity: 0.8;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Cursor Indicator */
.cursor-indicator {
  top: 6rem;
  left: 2rem;
  z-index: 40;
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  color: #ff6b00;
  pointer-events: none;
  animation: blink 1.5s ease-in-out infinite;
}

.cursor-indicator.dark-mode {
  color: #00ff00;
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

/* Terminal Button */
.terminal-button {
  width: 60px;
  height: 60px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(245, 230, 211, 0.95);
  border: 2px solid #ff6b00;
  position: relative;
  gap: 4px;
  transition:
    transform 0.2s ease,
    box-shadow 0.3s ease;
  animation: buttonGlowLight 2s ease-in-out infinite;
  box-shadow: 0 0 15px rgba(255, 107, 0, 0.3);
}

.terminal-button.dark-mode {
  background: rgba(0, 0, 0, 0.9);
  border-color: #00ff00;
  animation: buttonGlow 2s ease-in-out infinite;
}

@keyframes buttonGlow {
  0%,
  100% {
    box-shadow: 0 0 20px rgba(0, 255, 0, 0.5);
  }
  50% {
    box-shadow: 0 0 40px rgba(0, 255, 0, 0.8);
  }
}

@keyframes buttonGlowLight {
  0%,
  100% {
    box-shadow: 0 0 15px rgba(255, 107, 0, 0.4);
  }
  50% {
    box-shadow: 0 0 30px rgba(255, 107, 0, 0.7);
  }
}

.terminal-button:hover {
  transform: scale(1.1);
}

.terminal-button:active {
  transform: scale(0.9);
}

.terminal-button::before {
  content: '';
  position: absolute;
  inset: -2px;
  background: linear-gradient(45deg, transparent, #ff6b00, transparent);
  z-index: -1;
  opacity: 0.3;
  animation: rotate 4s linear infinite;
}

.terminal-button.dark-mode::before {
  background: linear-gradient(45deg, transparent, #00ff00, transparent);
}

@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.terminal-button::after {
  content: '';
  position: absolute;
  inset: 4px;
  border: 1px solid rgba(255, 107, 0, 0.3);
}

.terminal-button.dark-mode::after {
  border-color: rgba(0, 255, 0, 0.3);
}

.terminal-text {
  font-family: 'Courier New', monospace;
  font-size: 10px;
  color: #ff6b00;
  font-weight: bold;
  text-shadow: 0 0 5px rgba(255, 107, 0, 0.7);
  letter-spacing: 1px;
}

.terminal-text.dark-mode {
  color: #00ff00;
  text-shadow: 0 0 5px rgba(0, 255, 0, 0.7);
}

/* Slide fade transition */
.slide-fade-enter-active {
  transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from {
  transform: translateY(40px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateY(40px);
  opacity: 0;
}
</style>
