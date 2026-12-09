import { useEffect, useState, type FormEvent } from 'react'
import { createTodo, listTodos, removeTodo, updateTodo, type Todo } from './api'
import TodoItem from './TodoItem'

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [title, setTitle] = useState('')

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

  function retry() {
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

  const left = todos.filter((t) => !t.completed).length

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-xl overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <header className="flex items-baseline justify-between px-4 pt-6 pb-4 sm:px-6">
          <h1 className="text-2xl font-semibold text-slate-900">My Todos</h1>
          {todos.length > 0 && (
            <p className="text-sm text-slate-500">{left === 0 ? 'All done 🎉' : `${left} left`}</p>
          )}
        </header>

        <form onSubmit={handleAdd} className="flex gap-2 px-4 pb-4 sm:px-6">
          <label htmlFor="new-todo" className="sr-only">
            New todo
          </label>
          <input
            id="new-todo"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a new todo..."
            maxLength={255}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
          />
          <button
            type="submit"
            disabled={!title.trim() || busy}
            aria-label="Add todo"
            className="rounded-lg bg-indigo-600 px-4 text-xl font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:bg-slate-300"
          >
            +
          </button>
        </form>

        {error && (
          <div role="alert" className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200 sm:mx-6">
            <span>{error}</span>
            <button
              type="button"
              onClick={retry}
              className="shrink-0 rounded-md bg-red-600 px-3 py-1 font-medium text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <p className="border-t border-slate-100 px-6 py-10 text-center text-slate-500">Loading...</p>
        ) : todos.length === 0 ? (
          !error && (
            <p className="border-t border-slate-100 px-6 py-10 text-center text-slate-500">
              No todos yet. Add your first one above.
            </p>
          )
        ) : (
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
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
                  })
                }
              />
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}

function errorMessage(e: unknown) {
  // fetch throws a TypeError when it cannot reach the server at all.
  if (e instanceof TypeError) return 'Cannot reach the server. Is the API running?'
  return e instanceof Error ? e.message : 'Something went wrong'
}
