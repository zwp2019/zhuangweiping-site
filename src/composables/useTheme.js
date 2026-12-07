import { ref } from 'vue'

const STORAGE_KEY = 'zwp-theme'
const theme = ref('dark')
let initialized = false

function applyTheme(value) {
  theme.value = value
  document.documentElement.dataset.theme = value
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', value === 'light' ? '#f5f5f7' : '#050507')
  }
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // ignore storage errors
  }
}

export function useTheme() {
  if (!initialized && typeof document !== 'undefined') {
    initialized = true
    const current = document.documentElement.dataset.theme
    if (current === 'light' || current === 'dark') {
      theme.value = current
    } else {
      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved === 'light' || saved === 'dark') {
          applyTheme(saved)
        } else {
          applyTheme('dark')
        }
      } catch {
        applyTheme('dark')
      }
    }
  }

  function toggleTheme(event) {
    const next = theme.value === 'dark' ? 'light' : 'dark'

    if (
      typeof document.startViewTransition !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      applyTheme(next)
      return
    }

    const x = event?.clientX ?? window.innerWidth - 60
    const y = event?.clientY ?? 36
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )

    const transition = document.startViewTransition(() => {
      applyTheme(next)
    })

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`
          ]
        },
        {
          duration: 560,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      )
    })
  }

  return {
    theme,
    toggleTheme
  }
}
