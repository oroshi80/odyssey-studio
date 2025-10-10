<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import NavBar from '@/components/NavBar.vue'
import FooterPage from '@/components/FooterPage.vue'
import { Icon } from '@iconify/vue'
import { commands } from '@/utils/TerminalCmd'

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
    <!-- CRT Screen Effect -->
    <div class="crt-screen" :class="{ 'dark-mode': isDark }"></div>

    <!-- CRT Scanline -->
    <div
      class="scanline"
      :class="{ 'dark-mode': isDark }"
      :style="{ top: `${scanlinePosition}%` }"
    ></div>

    <!-- Matrix Animation -->
    <div class="matrix-container">
      <div
        v-for="col in matrixColumns"
        :key="col.id"
        class="matrix-column"
        :class="{ 'dark-mode': isDark }"
        :style="{
          left: col.left,
          animationDuration: `${col.duration}s`,
          animationDelay: `${col.delay}s`,
        }"
      >
        {{ col.chars }}
      </div>
    </div>

    <!-- Binary Flow -->
    <div class="binary-flow">
      <div class="binary-line">
        <span
          v-for="(char, i) in binaryChars"
          :key="i"
          class="binary-char"
          :class="{ 'dark-mode': isDark }"
        >
          {{ char }}
        </span>
      </div>
    </div>

    <!-- Terminal Grid -->
    <div class="terminal-grid" :class="{ 'dark-mode': isDark }"></div>

    <!-- Glitch Overlay -->
    <div class="glitch-overlay" :class="{ 'dark-mode': isDark }"></div>

    <!-- Vintage Paper Texture (Light Mode) -->
    <div v-if="!isDark" class="paper-texture"></div>

    <!-- Terminal Background -->
    <div class="terminal-background" :class="{ 'dark-mode': isDark }">
      <div v-for="line in terminalLines" :key="line.id" class="terminal-line">
        <span>{{ line.text }}</span>
        <span v-if="line.showCursor" class="cursor-indicator" :class="{ 'dark-mode': isDark }"
          >█</span
        >
      </div>
    </div>

    <!-- CRT Bezel Corner Decorations -->
    <div class="crt-bezel top-left" :class="{ 'dark-mode': isDark }"></div>
    <div class="crt-bezel top-right" :class="{ 'dark-mode': isDark }"></div>
    <div class="crt-bezel bottom-left" :class="{ 'dark-mode': isDark }"></div>
    <div class="crt-bezel bottom-right" :class="{ 'dark-mode': isDark }"></div>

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
</template>

<style scoped>
/* CRT Screen Effect */
.crt-screen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background:
    radial-gradient(ellipse at center, transparent 0%, rgba(255, 107, 0, 0.15) 100%),
    repeating-linear-gradient(0deg, transparent 0px, rgba(255, 107, 0, 0.02) 1px, transparent 2px);
  pointer-events: none;
  z-index: 35;
  animation: flicker 0.15s infinite alternate;
}

.crt-screen.dark-mode {
  background:
    radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.7) 100%),
    repeating-linear-gradient(0deg, transparent 0px, rgba(0, 255, 0, 0.03) 1px, transparent 2px);
}

@keyframes flicker {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.97;
  }
}

/* CRT Scanline */
.scanline {
  position: fixed;
  left: 0;
  width: 100%;
  height: 3px;
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgba(255, 107, 0, 0.3) 50%,
    transparent 100%
  );
  pointer-events: none;
  z-index: 36;
  filter: blur(2px);
}

.scanline.dark-mode {
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgba(0, 255, 0, 0.4) 50%,
    transparent 100%
  );
}

/* Matrix Animation */
.matrix-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 1;
  pointer-events: none;
}

.matrix-column {
  position: absolute;
  font-family: 'Courier New', monospace;
  font-size: 14px;
  color: rgba(255, 107, 0, 0.25);
  text-shadow: 0 0 5px rgba(255, 107, 0, 0.4);
  font-weight: bold;
  white-space: pre;
  line-height: 1.5;
  animation: matrixFall linear infinite;
}

.matrix-column.dark-mode {
  color: rgba(0, 255, 0, 0.3);
  text-shadow: 0 0 5px rgba(0, 255, 0, 0.5);
}

@keyframes matrixFall {
  0% {
    transform: translateY(-100px);
  }
  100% {
    transform: translateY(100vh);
  }
}

/* Binary Flow */
.binary-flow {
  position: fixed;
  top: 40%;
  left: 0;
  width: 100%;
  height: 100px;
  overflow: hidden;
  z-index: 2;
  opacity: 0.15;
  pointer-events: none;
}

.binary-line {
  display: flex;
  gap: 10px;
  white-space: nowrap;
  animation: binaryScroll 20s linear infinite;
}

@keyframes binaryScroll {
  0% {
    transform: translateX(100%);
  }
  100% {
    transform: translateX(-100%);
  }
}

.binary-char {
  font-family: 'Courier New', monospace;
  font-size: 12px;
  color: #ff6b00;
  text-shadow: 0 0 3px rgba(255, 107, 0, 0.7);
}

.binary-char.dark-mode {
  color: #00ff00;
  text-shadow: 0 0 3px rgba(0, 255, 0, 0.7);
}

/* Terminal Grid */
.terminal-grid {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    linear-gradient(rgba(255, 107, 0, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 107, 0, 0.04) 1px, transparent 1px);
  background-size: 20px 20px;
  z-index: 1;
  pointer-events: none;
}

.terminal-grid.dark-mode {
  background-image:
    linear-gradient(rgba(0, 255, 0, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 255, 0, 0.05) 1px, transparent 1px);
}

/* Glitch Effect */
.glitch-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: transparent;
  z-index: 30;
  pointer-events: none;
  animation: glitch 5s infinite;
}

.glitch-overlay.dark-mode {
  animation: glitchDark 5s infinite;
}

@keyframes glitch {
  0%,
  90%,
  100% {
    opacity: 0;
  }
  92% {
    opacity: 1;
    transform: translate(2px, 2px);
    background: rgba(255, 107, 0, 0.05);
  }
  94% {
    opacity: 1;
    transform: translate(-2px, -2px);
    background: rgba(255, 107, 0, 0.05);
  }
}

@keyframes glitchDark {
  0%,
  90%,
  100% {
    opacity: 0;
  }
  92% {
    opacity: 1;
    transform: translate(2px, 2px);
    background: rgba(0, 255, 0, 0.05);
  }
  94% {
    opacity: 1;
    transform: translate(-2px, -2px);
    background: rgba(0, 255, 0, 0.05);
  }
}

/* Vintage Paper Texture */
.paper-texture {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(circle at 20% 50%, transparent 0%, rgba(139, 69, 19, 0.02) 50%),
    radial-gradient(circle at 80% 80%, transparent 0%, rgba(139, 69, 19, 0.02) 50%);
  pointer-events: none;
  z-index: 3;
  opacity: 0.5;
}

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

/* CRT Bezel Corners */
.crt-bezel {
  position: fixed;
  width: 40px;
  height: 40px;
  border: 2px solid rgba(255, 107, 0, 0.4);
  z-index: 37;
  pointer-events: none;
}

.crt-bezel.dark-mode {
  border-color: rgba(0, 255, 0, 0.4);
}

.crt-bezel.top-left {
  top: 10px;
  left: 10px;
  border-right: none;
  border-bottom: none;
  border-top-left-radius: 8px;
}

.crt-bezel.top-right {
  top: 10px;
  right: 10px;
  border-left: none;
  border-bottom: none;
  border-top-right-radius: 8px;
}

.crt-bezel.bottom-left {
  bottom: 10px;
  left: 10px;
  border-right: none;
  border-top: none;
  border-bottom-left-radius: 8px;
}

.crt-bezel.bottom-right {
  bottom: 10px;
  right: 10px;
  border-left: none;
  border-top: none;
  border-bottom-right-radius: 8px;
}

/* Terminal Nav */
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
