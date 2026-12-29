import {
  type AchievementId,
  createInitialState,
  type GameState,
  type UpgradeId,
  ACHIEVEMENTS,
  UPGRADES,
} from './data'

const STORAGE_KEY = 'cookie_clicker_recreation_v1'

const validUpgradeIds = new Set<string>(UPGRADES.map((u) => u.id))
const validAchievementIds = new Set<string>(ACHIEVEMENTS.map((a) => a.id))

export function loadGameState(): GameState {
  const fallback = createInitialState()
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<GameState>
    if (!parsed || typeof parsed !== 'object') return fallback

    return {
      bakeryName:
        typeof parsed.bakeryName === 'string' && parsed.bakeryName.trim()
          ? parsed.bakeryName.slice(0, 28)
          : fallback.bakeryName,
      cookies:
        typeof parsed.cookies === 'number' && Number.isFinite(parsed.cookies)
          ? Math.max(0, parsed.cookies)
          : 0,
      cookiesEarned:
        typeof parsed.cookiesEarned === 'number' &&
        Number.isFinite(parsed.cookiesEarned)
          ? Math.max(0, parsed.cookiesEarned)
          : 0,
      handmadeCookies:
        typeof parsed.handmadeCookies === 'number' &&
        Number.isFinite(parsed.handmadeCookies)
          ? Math.max(0, parsed.handmadeCookies)
          : 0,
      bigCookieClicks:
        typeof parsed.bigCookieClicks === 'number' &&
        Number.isFinite(parsed.bigCookieClicks)
          ? Math.max(0, Math.floor(parsed.bigCookieClicks))
          : 0,
      runStartedAt:
        typeof parsed.runStartedAt === 'number' && parsed.runStartedAt > 0
          ? parsed.runStartedAt
          : fallback.runStartedAt,
      buildings: {
        cursor:
          typeof parsed.buildings?.cursor === 'number' &&
          Number.isFinite(parsed.buildings.cursor)
            ? Math.max(0, Math.floor(parsed.buildings.cursor))
            : 0,
        grandma:
          typeof parsed.buildings?.grandma === 'number' &&
          Number.isFinite(parsed.buildings.grandma)
            ? Math.max(0, Math.floor(parsed.buildings.grandma))
            : 0,
      },
      upgrades: Array.isArray(parsed.upgrades)
        ? (parsed.upgrades.filter((id) =>
            validUpgradeIds.has(String(id)),
          ) as UpgradeId[])
        : [],
      achievements: Array.isArray(parsed.achievements)
        ? (parsed.achievements.filter((id) =>
            validAchievementIds.has(String(id)),
          ) as AchievementId[])
        : [],
      settings: {
        sound:
          typeof parsed.settings?.sound === 'boolean'
            ? parsed.settings.sound
            : true,
        fancyGraphics:
          typeof parsed.settings?.fancyGraphics === 'boolean'
            ? parsed.settings.fancyGraphics
            : true,
        shortNumbers:
          typeof parsed.settings?.shortNumbers === 'boolean'
            ? parsed.settings.shortNumbers
            : true,
      },
      lastSavedAt:
        typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : Date.now(),
    }
  } catch {
    return fallback
  }
}

export function saveGameState(state: GameState): void {
  if (typeof window === 'undefined') return
  try {
    const payload: GameState = {
      ...state,
      lastSavedAt: Date.now(),
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore quota or storage errors cleanly
  }
}

export function clearGameState(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage errors cleanly
  }
}
