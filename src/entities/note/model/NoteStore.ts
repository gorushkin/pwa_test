import { makeAutoObservable } from 'mobx'
import { browserStorage, readSavedText, writeSavedText } from '../../../shared/lib/noteStorage'
import type { StoragePort } from '../../../shared/lib/noteStorage'

export class NoteStore {
  draft = ''
  savedText = ''
  error = ''
  status = ''
  private readonly storage: StoragePort

  constructor(storage: StoragePort = browserStorage) {
    this.storage = storage
    makeAutoObservable(this)
    this.load()
  }

  get isDirty() {
    return this.draft !== this.savedText
  }

  setDraft(text: string) {
    this.draft = text
    this.error = ''
    this.status = ''
  }

  save() {
    try {
      writeSavedText(this.storage, this.draft)
      this.savedText = this.draft
      this.error = ''
      this.status = 'Сохранено на этом устройстве'
    } catch {
      this.error = 'Не удалось сохранить заметку. Проверьте доступность хранилища.'
      this.status = ''
    }
  }

  reset() {
    this.load()
  }

  private load() {
    try {
      const text = readSavedText(this.storage) ?? ''
      this.savedText = text
      this.draft = text
      this.error = ''
      this.status = ''
    } catch {
      this.error = 'Не удалось прочитать сохранённую заметку.'
      this.status = ''
    }
  }
}

export const noteStore = new NoteStore()
