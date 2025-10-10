// composables/useTerminalEffects.ts
import { ref, computed } from 'vue'

export function useTerminalEffects() {
  const isDark = ref(false)
  const scrolled = ref(false)
  const showNavbar = ref(true)
  const lastScrollY = ref(0)
  const matrixColumns = ref<
    Array<{ id: number; left: string; duration: number; delay: number; chars: string }>
  >([])
  const binaryChars = ref<string[]>([])
  const scanlinePosition = ref(0)

  let binaryInterval: number | undefined
  let scanlineAnimationFrame: number | null = null

  // Secure random replacement for Math.random()
  const secureRandom = (): number => {
    const array = new Uint32Array(1);
    globalThis.crypto.getRandomValues(array);
    return array[0] / (0xffffffff + 1); // normalize to [0,1)
  };


  const handleScroll = () => {
    const currentScrollY = window.scrollY
    scrolled.value = currentScrollY > 10

    if (currentScrollY < lastScrollY.value || currentScrollY < 100) {
      showNavbar.value = true
    } else if (currentScrollY > lastScrollY.value && currentScrollY > 100) {
      showNavbar.value = false
    }

    lastScrollY.value = currentScrollY
  }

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

    if (array[0] % 2 === 0) {
      return array[1] % 2 === 0 ? '1' : '0'
    }

    const letterCode = 65 + (array[0] % 26)
    return String.fromCodePoint(letterCode)
  }

  const getMatrixChars = (): string => {
    return Array.from({ length: 15 }, getRandomMatrixChar).join('\n')
  }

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

  const animateScanline = () => {
    scanlinePosition.value = (scanlinePosition.value + 0.4) % 100
    scanlineAnimationFrame = requestAnimationFrame(animateScanline)
  }

  const initEffects = () => {
    globalThis.addEventListener('scroll', handleScroll)
    checkTheme()

    const observer = new MutationObserver(checkTheme)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })

    globalThis.matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', checkTheme)

    matrixColumns.value = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: `${(i / 30) * 100}%`,
      duration: 3 + secureRandom() * 2, // secure instead of Math.random()
      delay: secureRandom() * 2,        // secure instead of Math.random()
      chars: getMatrixChars(),
    }))

    generateBinary()
    binaryInterval = setInterval(generateBinary, 3000)
    scanlineAnimationFrame = requestAnimationFrame(animateScanline)
  }


  const cleanupEffects = () => {
    globalThis.removeEventListener('scroll', handleScroll)
    if (binaryInterval) {
      clearInterval(binaryInterval)
    }
    if (scanlineAnimationFrame !== null) {
      cancelAnimationFrame(scanlineAnimationFrame)
    }
  }

  return {
    // State
    isDark,
    scrolled,
    showNavbar,
    matrixColumns,
    binaryChars,
    scanlinePosition,
    themeColors,

    // Methods
    initEffects,
    cleanupEffects,
    handleScroll,
  }
}
