import { NoteEditor } from '../../../features/edit-note/ui/NoteEditor'

export function NotesPage() {
  return (
    <main className="notes-page">
      <header className="page-header">
        <div className="brand-mark" aria-hidden="true">N</div>
        <div>
          <p className="eyebrow">Личные заметки</p>
          <h1>Моя заметка</h1>
        </div>
      </header>
      <NoteEditor />
    </main>
  )
}
