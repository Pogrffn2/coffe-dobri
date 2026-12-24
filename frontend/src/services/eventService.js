
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export async function getEvents() {
  const response = await fetch(`${API_URL}/events`)

  if (!response.ok) {
    throw new Error(`Ошибка загрузки мероприятий: ${response.status}`)
  }

  const result = await response.json()

  // Поддерживаем оба формата ответа Laravel:
  // [...] и { data: [...] }
  const events = Array.isArray(result) ? result : result.data

  if (!Array.isArray(events)) {
    throw new Error('Некорректный формат списка мероприятий')
  }

  return events
}
