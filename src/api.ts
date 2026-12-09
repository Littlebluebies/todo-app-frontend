// Same shape as the backend's Todo type.
export type Todo = {
  id: number
  title: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

const BASE_URL = `${import.meta.env.VITE_API_URL ?? 'http://localhost:3000'}/api/todos`

// One place that sends every request and turns a non-2xx response into an Error.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(BASE_URL + path, {
    ...init,
    headers: { 'Content-Type': 'application/json' },
  })
  if (!res.ok) {
    // The API sends { error: "..." }; fall back to the status text if the body is not JSON.
    const body = await res.json().catch(() => null)
    throw new Error(body?.error ?? `${res.status} ${res.statusText}`)
  }
  // 204 No Content has no body to parse.
  return (res.status === 204 ? undefined : await res.json()) as T
}

export function listTodos() {
  return request<Todo[]>('')
}

export function createTodo(title: string) {
  return request<Todo>('', { method: 'POST', body: JSON.stringify({ title }) })
}

export function updateTodo(id: number, patch: { title?: string; completed?: boolean }) {
  return request<Todo>(`/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
}

export function removeTodo(id: number) {
  return request<void>(`/${id}`, { method: 'DELETE' })
}
