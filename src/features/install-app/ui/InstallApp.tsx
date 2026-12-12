import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type InstallStatus = 'idle' | 'pending' | 'accepted' | 'dismissed' | 'error' | 'installed'
type LogEntry = { time: string; message: string }

const logStorageKey = 'note-install-log'

function readLog(): LogEntry[] {
  try {
    const stored = JSON.parse(sessionStorage.getItem(logStorageKey) ?? '[]')
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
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
  const [status, setStatus] = useState<InstallStatus>('idle')
  const [ios] = useState(isIosDevice)
  const [logs, setLogs] = useState(readLog)
  const [showLogs, setShowLogs] = useState(false)
  const logsRef = useRef(logs)
  const loggedPageOpen = useRef(false)

  const addLog = useCallback((message: string) => {
    const next = [...logsRef.current, { time: new Date().toLocaleTimeString('ru-RU'), message }].slice(-50)
    logsRef.current = next
    setLogs(next)
    try {
      sessionStorage.setItem(logStorageKey, JSON.stringify(next))
    } catch {
      // Logging must not interrupt installation when storage is unavailable.
    }
  }, [])

  useEffect(() => {
    if (!loggedPageOpen.current) {
      loggedPageOpen.current = true
      addLog(`Страница открыта: защищённое соединение — ${window.isSecureContext ? 'да' : 'нет'}, отдельное окно — ${isInstalled() ? 'да' : 'нет'}`)
    }

    const handleInstallPrompt = (event: Event) => {
      event.preventDefault()
      addLog('Chrome сообщил, что установка доступна')
      setInstallPrompt(event as InstallPromptEvent)
    }
    const handleInstalled = () => {
      addLog('Получено событие appinstalled: установка завершена')
      setInstalled(true)
      setInstallPrompt(null)
      setStatus('installed')
    }
    const handleControllerChange = () => addLog('Service worker управляет страницей')

    window.addEventListener('beforeinstallprompt', handleInstallPrompt)
    window.addEventListener('appinstalled', handleInstalled)

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)
      navigator.serviceWorker.getRegistrations()
        .then((registrations) => addLog(`Service worker: регистраций ${registrations.length}, управляет страницей — ${navigator.serviceWorker.controller ? 'да' : 'нет'}`))
        .catch(() => addLog('Не удалось проверить service worker'))
    } else {
      addLog('Service worker недоступен в этом браузере или соединении')
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
      window.removeEventListener('appinstalled', handleInstalled)
      navigator.serviceWorker?.removeEventListener('controllerchange', handleControllerChange)
    }
  }, [addLog])

  const install = async () => {
    if (!installPrompt) return
    setInstallPrompt(null)
    setStatus('pending')
    addLog('Нажата кнопка установки; ожидаем ответ Chrome')
    try {
      const { outcome } = await installPrompt.prompt()
      addLog(outcome === 'accepted' ? 'Пользователь подтвердил установку' : 'Пользователь отменил установку')
      setStatus((current) => current === 'installed' ? current : outcome)
    } catch {
      addLog('Chrome не смог показать окно установки')
      setStatus((current) => current === 'installed' ? current : 'error')
    }
  }

  let installContent: ReactNode = null
  if (status === 'installed') {
    installContent = <p className="install-hint" role="status">Установка завершена. Ищите значок «Заметка» на главном экране или в списке приложений.</p>
  } else if (installed) {
    installContent = null
  } else if (!window.isSecureContext) {
    installContent = <p className="install-hint">Для установки на Android откройте приложение по HTTPS. Адрес компьютера в локальной сети с HTTP не подходит.</p>
  } else if (installPrompt) {
    installContent = <button className="button button-secondary install-button" type="button" onClick={install}>Установить приложение</button>
  } else if (status === 'pending') {
    installContent = <p className="install-hint" role="status">Ожидаем ответа Chrome на установку…</p>
  } else if (status === 'accepted') {
    installContent = <p className="install-hint" role="status">Запрос принят. Подождите появления значка «Заметка» на главном экране или в списке приложений.</p>
  } else if (status === 'dismissed' || status === 'error') {
    installContent = <p className="install-hint" role="status">Установка не завершена. Повторите её через меню Chrome: «Установить приложение».</p>
  } else if (ios) {
    installContent = <p className="install-hint">Для установки откройте страницу в Safari, нажмите «Поделиться» → «На экран Домой».</p>
  } else if (/Android/.test(navigator.userAgent)) {
    installContent = <p className="install-hint">В меню Chrome выберите «Установить приложение» или «Добавить на главный экран».</p>
  }

  return (
    <div className="install-controls">
      {installContent}
      <button className="install-log-toggle" type="button" aria-expanded={showLogs} aria-controls="install-log" onClick={() => setShowLogs((value) => !value)}>
        {showLogs ? 'Скрыть логи установки' : 'Показать логи установки'}
      </button>
      {showLogs && (
        <div className="install-log" id="install-log" role="log" aria-label="Логи установки">
          <ol>{logs.map((entry, index) => <li key={index}><time>{entry.time}</time> {entry.message}</li>)}</ol>
        </div>
      )}
    </div>
  )
}
