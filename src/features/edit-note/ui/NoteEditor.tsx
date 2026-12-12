import { observer } from 'mobx-react-lite'
import { noteStore } from '../../../entities/note/model/NoteStore'

export const NoteEditor = observer(function NoteEditor() {
  return (
    <section className="editor-card" aria-label="Редактор заметки">
      <label className="editor-label" htmlFor="note-text">Текст заметки</label>
      <textarea
        id="note-text"
        className="note-textarea"
        placeholder="Начните писать здесь..."
        value={noteStore.draft}
        onChange={(event) => noteStore.setDraft(event.target.value)}
      />
      <div className="editor-footer">
        <p className="editor-message" role={noteStore.error ? 'alert' : 'status'}>
          {noteStore.error || noteStore.status || (noteStore.isDirty ? 'Есть несохранённые изменения' : 'Текст хранится только на этом устройстве')}
        </p>
        <div className="editor-actions">
          <button type="button" className="button button-secondary" onClick={() => noteStore.reset()}>Reset</button>
          <button type="button" className="button button-primary" onClick={() => noteStore.save()}>Save</button>
        </div>
      </div>
    </section>
  )
})
