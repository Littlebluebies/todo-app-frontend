import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createTodo, listTodos, removeTodo, updateTodo, type Todo } from './api'
import TodoItem from './TodoItem'

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // State is only set in the callbacks, after the request has finished.
  function fetchTodos() {
    return listTodos()
      .then(
        (list) => {
          setTodos(list)
          setError(null)
        },
        (e) => setError(errorMessage(e)),
      )
      .finally(() => setLoading(false))
  }

  // Load once on mount: this is what makes the list survive a page refresh.
  useEffect(() => {
    fetchTodos()
  }, [])

  function reload() {
    setLoading(true)
    setError(null)
    fetchTodos()
  }

  // Runs one API call: disables the buttons while it is in flight and shows any error.
  // The list on screen only changes inside `action`, after the API has answered (no optimistic updates).
  async function run(action: () => Promise<void>): Promise<boolean> {
    setBusy(true)
    setError(null)
    try {
      await action()
      return true
    } catch (e) {
      setError(errorMessage(e))
      return false
    } finally {
      setBusy(false)
    }
  }

  function replace(updated: Todo) {
    setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    await run(async () => {
      const todo = await createTodo(title.trim())
      setTodos((prev) => [todo, ...prev])
      setTitle('')
    })
  }

  const done = todos.filter((t) => t.completed).length
  const left = todos.length - done

  return (
    <main className="min-h-screen px-0 sm:px-4 sm:py-14">
      {/* The sheet: ruled paper with a pink margin line. Every row below sits on one ruled line. */}
      <div className="relative mx-auto flex min-h-screen max-w-[620px] flex-col bg-paper pb-6 sm:min-h-[680px] sm:rounded-md sm:shadow-[0_1px_0_#d6dbeb,0_22px_44px_-22px_rgba(42,40,56,0.35)]">
        <div aria-hidden="true" className="absolute inset-y-0 left-10 w-0.5 bg-margin sm:left-16" />
        <div aria-hidden="true" className="absolute top-28 left-[22px] hidden flex-col gap-44 sm:flex">
          <span className="size-[18px] rounded-full bg-desk shadow-[inset_0_1px_2px_rgba(42,40,56,0.18)]" />
          <span className="size-[18px] rounded-full bg-desk shadow-[inset_0_1px_2px_rgba(42,40,56,0.18)]" />
          <span className="size-[18px] rounded-full bg-desk shadow-[inset_0_1px_2px_rgba(42,40,56,0.18)]" />
        </div>

        <div className="flex flex-1 flex-col pr-4 pl-14 sm:pr-10 sm:pl-[88px]">
          <header className="pt-9 sm:pt-11">
            <h1 className="font-hand text-[3.25rem] leading-none sm:text-[3.5rem]">today's list</h1>
            <p className="flex h-12 items-center border-b border-rule text-base font-bold text-ink-soft" aria-live="polite">
              {loading ? (
                'opening your notes…'
              ) : todos.length === 0 ? (
                'a fresh page'
              ) : left === 0 ? (
                <span className="bg-lemon px-1.5 text-ink">all done, go touch grass</span>
              ) : (
                <>
                  <span className="bg-lemon px-1.5 text-ink">{left} left</span>
                  <span className="px-2">·</span>
                  {done} done
                </>
              )}
            </p>
          </header>

          <form onSubmit={handleAdd} className="flex min-h-14 items-center gap-3 border-b border-rule">
            <label htmlFor="new-todo" className="sr-only">
              New todo
            </label>
            <input
              id="new-todo"
              ref={inputRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="write a new todo…"
              maxLength={255}
              autoComplete="off"
              className="h-11 min-w-0 flex-1 bg-transparent text-base font-bold placeholder:font-semibold placeholder:text-ink-soft focus:outline-none"
            />
            <button
              type="submit"
              disabled={!title.trim() || busy || loading}
              className="h-11 shrink-0 rounded-full bg-ink px-5 text-base font-extrabold text-paper transition-[transform,opacity] duration-150 ease-out hover:-translate-y-px active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-30"
            >
              add
            </button>
          </form>

          {error && (
            <div role="alert" className="mt-3 flex items-center gap-3 rounded-lg bg-peach py-2 pr-2 pl-4 text-sm font-bold text-[#8a2a1f]">
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={reload}
                className="h-11 shrink-0 rounded-full bg-ink px-4 font-extrabold text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                reload list
              </button>
            </div>
          )}

          {loading ? (
            <p className="flex min-h-14 items-center border-b border-rule font-bold text-ink-soft">loading…</p>
          ) : todos.length === 0 ? (
            !error && (
              <div className="py-10 text-center">
                <p className="font-hand text-4xl leading-tight">nothing here yet</p>
                <p className="mt-1 font-bold text-ink-soft">write your first todo on the line above</p>
              </div>
            )
          ) : (
            <ul>
              {todos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  busy={busy}
                  onToggle={() => run(async () => replace(await updateTodo(todo.id, { completed: !todo.completed })))}
                  onRename={(newTitle) => run(async () => replace(await updateTodo(todo.id, { title: newTitle })))}
                  onDelete={() =>
                    run(async () => {
                      await removeTodo(todo.id)
                      setTodos((prev) => prev.filter((t) => t.id !== todo.id))
                      // The focused delete button is gone, so hand focus back to the add field.
                      inputRef.current?.focus()
                    })
                  }
                />
              ))}
            </ul>
          )}

          {/* Blank ruled lines fill the rest of the sheet. */}
          <div aria-hidden="true" className="min-h-28 flex-1 bg-[repeating-linear-gradient(transparent_0_55px,var(--color-rule)_55px_56px)]" />
        </div>
      </div>
    </main>
  )
}

function errorMessage(e: unknown) {
  // fetch throws a TypeError when it cannot reach the server at all.
  if (e instanceof TypeError) return "Can't reach the server. Is the API running?"
  return e instanceof Error ? e.message : 'Something went wrong'
}
