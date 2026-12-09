import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { Todo } from './api'

type Props = {
  todo: Todo
  busy: boolean
  onToggle: () => Promise<boolean>
  onRename: (title: string) => Promise<boolean>
  onDelete: () => Promise<boolean>
}

// Each todo gets its own highlighter colour, picked by id so it never changes between renders.
const HIGHLIGHTERS = ['var(--color-mint)', 'var(--color-lilac)', 'var(--color-peach)']

const iconButton =
  'grid size-11 shrink-0 place-items-center rounded-xl text-ink-soft transition-colors duration-150 hover:bg-desk hover:text-ink focus-visible:outline-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-30'

export default function TodoItem({ todo, busy, onToggle, onRename, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.title)
  const editButton = useRef<HTMLButtonElement>(null)

  function startEditing() {
    setDraft(todo.title)
    setEditing(true)
  }

  // Leaving edit mode puts focus back on the edit button, so keyboard users don't lose their place.
  function stopEditing() {
    setEditing(false)
    requestAnimationFrame(() => editButton.current?.focus())
  }

  async function save() {
    if (busy) return // Enter pressed twice while the first save is still running.
    const title = draft.trim()
    if (!title || title === todo.title) return stopEditing()
    // Leave edit mode only after the API saved it, so a failed save keeps what was typed.
    if (await onRename(title)) stopEditing()
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') save()
    if (e.key === 'Escape') stopEditing()
  }

  const highlighter = { '--hl': HIGHLIGHTERS[todo.id % HIGHLIGHTERS.length] } as CSSProperties

  return (
    <li className="group flex min-h-14 items-center gap-3 border-b border-rule py-1.5">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={onToggle}
        disabled={busy || editing}
        aria-label={`Mark "${todo.title}" as ${todo.completed ? 'not done' : 'done'}`}
        className="ink-check shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      />

      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => setEditing(false)}
          maxLength={255}
          aria-label="Edit todo title"
          className="h-11 min-w-0 flex-1 rounded-lg bg-desk px-2 text-base font-bold outline-none focus:outline-2 focus:outline-ink"
        />
      ) : (
        <span
          onDoubleClick={busy ? undefined : startEditing}
          className="min-w-0 flex-1 text-base font-bold break-words"
        >
          <span data-done={todo.completed} style={highlighter} className="highlight rounded-sm px-1">
            {todo.title}
          </span>
        </span>
      )}

      {!editing && (
        <div className="flex shrink-0 sm:opacity-40 sm:transition-opacity sm:duration-150 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          {/* Double-click is mouse-only, so this button is the way in on touch screens and keyboards. */}
          <button ref={editButton} type="button" onClick={startEditing} disabled={busy} aria-label={`Edit "${todo.title}"`} className={iconButton}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true">
              <path d="M12.8 3.7a1.9 1.9 0 0 1 2.7 2.7L7 14.9l-3.5.9.9-3.5 8.4-8.6Z" />
            </svg>
          </button>
          <button type="button" onClick={onDelete} disabled={busy} aria-label={`Delete "${todo.title}"`} className={`${iconButton} hover:text-[#b4232c]`}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden="true">
              <path d="M4 6h12M8 6V4.5h4V6M5.5 6l.7 9.6c.1.8.7 1.4 1.5 1.4h4.6c.8 0 1.4-.6 1.5-1.4L14.5 6" />
            </svg>
          </button>
        </div>
      )}
    </li>
  )
}
