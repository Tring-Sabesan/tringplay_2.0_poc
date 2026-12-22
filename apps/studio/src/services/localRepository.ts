/** Generic async repository over localStorage. Replace with an HTTP implementation for the backend. */
export interface Repository<T extends { id: string }> {
  list(): Promise<T[]>
  get(id: string): Promise<T | undefined>
  save(item: T): Promise<T>
  remove(id: string): Promise<void>
}
const delay = () => new Promise((r) => setTimeout(r, 250))

export function createLocalRepository<T extends { id: string }>(key: string, seed: T[]): Repository<T> {
  const read = (): T[] => {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw) as T[]
    localStorage.setItem(key, JSON.stringify(seed))
    return seed
  }
  const write = (items: T[]) => localStorage.setItem(key, JSON.stringify(items))
  return {
    async list() { await delay(); return read() },
    async get(id) { await delay(); return read().find((i) => i.id === id) },
    async save(item) {
      await delay()
      const items = read(); const i = items.findIndex((x) => x.id === item.id)
      if (i >= 0) items[i] = item; else items.unshift(item)
      write(items); return item
    },
    async remove(id) { await delay(); write(read().filter((i) => i.id !== id)) },
  }
}
