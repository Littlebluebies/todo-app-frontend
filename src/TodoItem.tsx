import { useState, type KeyboardEvent } from 'react'
import type { Todo } from './api'

type Props = {
  todo: Todo
  busy: boolean
  onToggle: () => Promise<boolean>
  onRename: (title: string) => Promise<boolean>
  onDelete: () => Promise<boolean>
}

const iconButton =
  'rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40'

export default function TodoItem({ todo, busy, onToggle, onRename, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.title)

  function startEditing() {
    setDraft(todo.title)
    setEditing(true)
  }

  async function save() {
    const title = draft.trim()
    if (!title || title === todo.title) return setEditing(false)
    // Leave edit mode only after the API saved it, so a failed save keeps what was typed.
    if (await onRename(title)) setEditing(false)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') save()
    if (e.key === 'Escape') setEditing(false)
  }

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={onToggle}
        disabled={busy || editing}
        aria-label={`Mark "${todo.title}" as ${todo.completed ? 'not done' : 'done'}`}
        className="size-5 shrink-0 cursor-pointer accent-indigo-600 disabled:cursor-not-allowed"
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
          className="min-w-0 flex-1 rounded-lg border border-indigo-300 px-2 py-1 outline-none focus:ring-2 focus:ring-indigo-500"
        />
      ) : (
        <span
          onDoubleClick={busy ? undefined : startEditing}
          className={`min-w-0 flex-1 break-words ${todo.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}
        >
          {todo.title}
        </span>
      )}

      {!editing && (
        // Double-click is mouse-only, so this button is the way in on touch screens and keyboards.
        <button type="button" onClick={startEditing} disabled={busy} aria-label={`Edit "${todo.title}"`} className={`${iconButton} hover:text-indigo-600`}>
          <svg viewBox="0 0 20 20" fill="currentColor" className="size-4" aria-hidden="true">
            <path d="M13.6 2.6a2 2 0 0 1 2.8 2.8l-8.9 8.9-3.8 1 1-3.8 8.9-8.9Z" />
          </svg>
        </button>
      )}

      <button type="button" onClick={onDelete} disabled={busy} aria-label={`Delete "${todo.title}"`} className={`${iconButton} hover:text-red-600`}>
        <svg viewBox="0 0 20 20" fill="currentColor" className="size-4" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M8 2a1 1 0 0 0-1 1v1H4a1 1 0 0 0 0 2h12a1 1 0 1 0 0-2h-3V3a1 1 0 0 0-1-1H8Zm-3 6h10l-.7 8.1A2 2 0 0 1 12.3 18H7.7a2 2 0 0 1-2-1.9L5 8Z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </li>
  )
}
