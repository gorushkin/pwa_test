import { useEffect, useState } from 'react'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

function isInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in navigator && navigator.standalone === true)
}

function isIosDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

export function InstallApp() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(isInstalled)
  const [ios] = useState(isIosDevice)

  useEffect(() => {
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }
    const handleInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleInstallPrompt)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  const install = async () => {
    if (!installPrompt) return
    setInstallPrompt(null)
    await installPrompt.prompt()
  }

  if (installed) return null

  if (!window.isSecureContext) {
    return <p className="install-hint">Для установки на Android откройте приложение по HTTPS. Адрес компьютера в локальной сети с HTTP не подходит.</p>
  }

  if (installPrompt) {
    return <button className="button button-secondary install-button" type="button" onClick={install}>Установить приложение</button>
  }

  if (ios) {
    return <p className="install-hint">Для установки откройте страницу в Safari, нажмите «Поделиться» → «На экран Домой».</p>
  }

  if (/Android/.test(navigator.userAgent)) {
    return <p className="install-hint">В меню Chrome выберите «Установить приложение» или «Добавить на главный экран».</p>
  }

  return null
}
