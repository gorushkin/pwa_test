export const NOTES_STORAGE_KEY = 'notes:v1'

export interface StoragePort {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

interface StoredNotes {
  version: 1
  activeNoteId: 'default'
  notes: Array<{ id: 'default'; text: string }>
}

export function readSavedText(storage: StoragePort): string | null {
  const raw = storage.getItem(NOTES_STORAGE_KEY)
  if (raw === null) return null

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw new Error('Сохранённая заметка повреждена')
  }

  if (
    typeof value !== 'object' || value === null ||
    !('version' in value) || value.version !== 1 ||
    !('activeNoteId' in value) || value.activeNoteId !== 'default' ||
    !('notes' in value) || !Array.isArray(value.notes) ||
    value.notes.length !== 1 ||
    typeof value.notes[0] !== 'object' || value.notes[0] === null ||
    value.notes[0].id !== 'default' || typeof value.notes[0].text !== 'string'
  ) {
    throw new Error('Сохранённая заметка повреждена')
  }

  return value.notes[0].text
}

export function writeSavedText(storage: StoragePort, text: string): void {
  const value: StoredNotes = {
    version: 1,
    activeNoteId: 'default',
    notes: [{ id: 'default', text }],
  }
  storage.setItem(NOTES_STORAGE_KEY, JSON.stringify(value))
}

export const browserStorage: StoragePort = {
  getItem(key) { return window.localStorage.getItem(key) },
  setItem(key, value) { window.localStorage.setItem(key, value) },
}
