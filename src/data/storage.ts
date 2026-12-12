import { seedState } from './seed'
import type { AppState } from './types'

/**
 * Persistence boundary. Everything goes through load/save so localStorage can be
 * swapped for an account-backed store later without touching the UI.
 */
const KEY = 'ironclub:state'

export function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seedState()
    return migrate(JSON.parse(raw))
  } catch (err) {
    console.error('Failed to load state, reseeding', err)
    return seedState()
  }
}

export function save(state: AppState): void {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function reset(): AppState {
  localStorage.removeItem(KEY)
  return seedState()
}

function migrate(data: { version?: number }): AppState {
  if (data.version === 1) return data as AppState
  throw new Error(`Unknown state version ${data.version}`)
}
