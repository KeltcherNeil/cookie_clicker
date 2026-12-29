import cursorImg from '../assets/cursor.png'
import grandmaImg from '../assets/grandma.png'
import upgradeFingerImg from '../assets/upgrade_finger.png'
import upgradeCreamImg from '../assets/upgrade_cream.png'
import upgradeGrandmaMailImg from '../assets/upgrade_grandma_mail.png'

export type BuildingId = 'cursor' | 'grandma'

export type UpgradeId =
  | 'reinforced-index-finger'
  | 'carpal-tunnel-prevention-cream'
  | 'forwards-from-grandma'

export type AchievementId =
  | 'wake-and-bake'
  | 'making-some-dough'
  | 'casual-baking'
  | 'hardcore-baking'
  | 'clicktastic'
  | 'click'
  | 'double-click'
  | 'grandmas-cookies'

export interface BuildingDef {
  id: BuildingId
  name: string
  pluralName: string
  basePrice: number
  baseCps: number
  description: string
  icon: string
}

export interface UpgradeDef {
  id: UpgradeId
  name: string
  price: number
  description: string
  quote: string
  unlockBuilding: BuildingId
  unlockCount: number
  icon: string
}

export interface AchievementDef {
  id: AchievementId
  name: string
  description: string
  icon: string
  check: (state: GameState, cps: CpsBreakdown) => boolean
}

export interface GameSettings {
  sound: boolean
  fancyGraphics: boolean
  shortNumbers: boolean
}

export interface GameState {
  bakeryName: string
  cookies: number
  cookiesEarned: number
  handmadeCookies: number
  bigCookieClicks: number
  runStartedAt: number
  buildings: Record<BuildingId, number>
  upgrades: UpgradeId[]
  achievements: AchievementId[]
  settings: GameSettings
  lastSavedAt: number
}

export interface CpsBreakdown {
  cursorUnitCps: number
  grandmaUnitCps: number
  cursorTotalCps: number
  grandmaTotalCps: number
  totalCps: number
  cookiesPerClick: number
}

export const BUILDINGS: BuildingDef[] = [
  {
    id: 'cursor',
    name: 'Cursor',
    pluralName: 'cursors',
    basePrice: 15,
    baseCps: 0.1,
    description: 'Autoclicks once every 10 seconds.',
    icon: cursorImg,
  },
  {
    id: 'grandma',
    name: 'Grandma',
    pluralName: 'grandmas',
    basePrice: 100,
    baseCps: 1,
    description: 'A nice grandma to bake more cookies.',
    icon: grandmaImg,
  },
]

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'reinforced-index-finger',
    name: 'Reinforced index finger',
    price: 100,
    description: 'The mouse and cursors are twice as efficient.',
    quote: 'prod prod',
    unlockBuilding: 'cursor',
    unlockCount: 1,
    icon: upgradeFingerImg,
  },
  {
    id: 'carpal-tunnel-prevention-cream',
    name: 'Carpal tunnel prevention cream',
    price: 500,
    description: 'The mouse and cursors are twice as efficient.',
    quote: 'it... it hurts to click...',
    unlockBuilding: 'cursor',
    unlockCount: 1,
    icon: upgradeCreamImg,
  },
  {
    id: 'forwards-from-grandma',
    name: 'Forwards from grandma',
    price: 1000,
    description: 'Grandmas are twice as efficient.',
    quote: "RE:RE:thought you'd get a kick out of this ;))",
    unlockBuilding: 'grandma',
    unlockCount: 1,
    icon: upgradeGrandmaMailImg,
  },
]

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'wake-and-bake',
    name: 'Wake and bake',
    description: 'Bake 1 cookie in one ascension.',
    icon: upgradeFingerImg,
    check: (state) => state.cookiesEarned >= 1,
  },
  {
    id: 'making-some-dough',
    name: 'Making some dough',
    description: 'Bake 1,000 cookies in one ascension.',
    icon: grandmaImg,
    check: (state) => state.cookiesEarned >= 1000,
  },
  {
    id: 'casual-baking',
    name: 'Casual baking',
    description: 'Bake 1 cookie per second.',
    icon: cursorImg,
    check: (_state, cps) => cps.totalCps >= 1,
  },
  {
    id: 'hardcore-baking',
    name: 'Hardcore baking',
    description: 'Bake 10 cookies per second.',
    icon: upgradeGrandmaMailImg,
    check: (_state, cps) => cps.totalCps >= 10,
  },
  {
    id: 'clicktastic',
    name: 'Clicktastic',
    description: 'Make 1,000 cookies from clicking.',
    icon: upgradeCreamImg,
    check: (state) => state.handmadeCookies >= 1000,
  },
  {
    id: 'click',
    name: 'Click',
    description: 'Have 1 cursor.',
    icon: cursorImg,
    check: (state) => state.buildings.cursor >= 1,
  },
  {
    id: 'double-click',
    name: 'Double-click',
    description: 'Have 2 cursors.',
    icon: upgradeFingerImg,
    check: (state) => state.buildings.cursor >= 2,
  },
  {
    id: 'grandmas-cookies',
    name: "Grandma's cookies",
    description: 'Have 1 grandma.',
    icon: grandmaImg,
    check: (state) => state.buildings.grandma >= 1,
  },
]

export const PRICE_MULTIPLIER = 1.15

export function getBuildingPrice(basePrice: number, owned: number): number {
  return Math.ceil(basePrice * Math.pow(PRICE_MULTIPLIER, owned))
}

export function getBulkBuyPrice(
  basePrice: number,
  owned: number,
  amount: number,
): number {
  let total = 0
  for (let i = 0; i < amount; i++) {
    total += getBuildingPrice(basePrice, owned + i)
  }
  return total
}

export function getBulkSellRefund(
  basePrice: number,
  owned: number,
  amount: number,
): number {
  const count = Math.min(owned, amount)
  let total = 0
  for (let i = 0; i < count; i++) {
    total += Math.floor(getBuildingPrice(basePrice, owned - 1 - i) * 0.25)
  }
  return total
}

export function computeCpsBreakdown(state: GameState): CpsBreakdown {
  let cursorMultiplier = 1
  if (state.upgrades.includes('reinforced-index-finger')) cursorMultiplier *= 2
  if (state.upgrades.includes('carpal-tunnel-prevention-cream'))
    cursorMultiplier *= 2

  let grandmaMultiplier = 1
  if (state.upgrades.includes('forwards-from-grandma')) grandmaMultiplier *= 2

  const cursorUnitCps = 0.1 * cursorMultiplier
  const grandmaUnitCps = 1 * grandmaMultiplier
  const cursorTotalCps = state.buildings.cursor * cursorUnitCps
  const grandmaTotalCps = state.buildings.grandma * grandmaUnitCps

  return {
    cursorUnitCps,
    grandmaUnitCps,
    cursorTotalCps,
    grandmaTotalCps,
    totalCps: cursorTotalCps + grandmaTotalCps,
    cookiesPerClick: 1 * cursorMultiplier,
  }
}

export function formatCookies(value: number, shortNumbers = true): string {
  const abs = Math.abs(value)
  if (!Number.isFinite(value)) return '0'
  if (shortNumbers && abs >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(3)} billion`
  }
  if (shortNumbers && abs >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(3)} million`
  }
  return Math.floor(value).toLocaleString('en-US')
}

export function formatCps(value: number, shortNumbers = true): string {
  const abs = Math.abs(value)
  if (shortNumbers && abs >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(3)} billion`
  }
  if (shortNumbers && abs >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(3)} million`
  }
  if (abs === 0) return '0'
  const rounded = Math.round(value * 10) / 10
  if (Number.isInteger(rounded)) return rounded.toLocaleString('en-US')
  return rounded.toLocaleString('en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const parts: string[] = []
  if (hours > 0) parts.push(`${hours} hour${hours === 1 ? '' : 's'}`)
  if (minutes > 0) parts.push(`${minutes} minute${minutes === 1 ? '' : 's'}`)
  if (parts.length === 0 || seconds > 0) {
    parts.push(`${seconds} second${seconds === 1 ? '' : 's'}`)
  }
  return parts.join(', ')
}

export function getNewsPool(state: GameState): string[] {
  const earned = state.cookiesEarned
  const pool: string[] = []

  if (earned < 5) {
    pool.push('You feel like making cookies. But nobody wants to eat your cookies.')
  } else if (earned < 50) {
    pool.push(
      'Your first batch goes to the trash. The neighborhood raccoon barely touches it.',
    )
  } else if (earned < 100) {
    pool.push('Your family accepts to try some of your cookies.')
  } else if (earned < 500) {
    pool.push('Your cookies are popular in the neighborhood.')
  } else if (earned < 1000) {
    pool.push('People are starting to talk about your cookies.')
  } else {
    pool.push('Your cookies are talked about for miles around.')
  }

  if (state.buildings.grandma >= 1) {
    pool.push(
      '"Moist cookies." -grandma',
      '"We\'re nice grandmas." -grandma',
      '"Indentured servitude." -grandma',
      '"Come give grandma a kiss." -grandma',
      '"Why don\'t you visit more often?" -grandma',
      '"Call me..." -grandma',
    )
  }

  if (state.buildings.cursor >= 1 && earned >= 15) {
    pool.push(
      'News : strange clicking noises reported coming from local bakery.',
    )
  }

  if (earned >= 100) {
    pool.push(
      'News : local cookie stand attracts suspiciously enthusiastic crowd.',
    )
  }

  if (earned >= 500) {
    pool.push(
      'News : "I just can\'t stop clicking," says exhausted neighborhood baker.',
    )
  }

  return pool
}

export const RANDOM_BAKERY_NAMES = [
  'Crumbly Haven',
  'Sugarplum',
  'Choco Loco',
  'Butterscotch',
  'Warm Oven',
  'Doughy Delight',
  'Sweet Batch',
  'Crispy Edge',
  'Golden Chip',
  'Velvet Crumb',
]

export function createInitialState(): GameState {
  return {
    bakeryName: 'Your',
    cookies: 0,
    cookiesEarned: 0,
    handmadeCookies: 0,
    bigCookieClicks: 0,
    runStartedAt: Date.now(),
    buildings: {
      cursor: 0,
      grandma: 0,
    },
    upgrades: [],
    achievements: [],
    settings: {
      sound: true,
      fancyGraphics: true,
      shortNumbers: true,
    },
    lastSavedAt: Date.now(),
  }
}

export function formatBakeryTitle(name: string): string {
  const trimmed = name.trim() || 'Your'
  if (trimmed.toLowerCase() === 'your') return "Your bakery"
  return trimmed.endsWith('s') || trimmed.endsWith('S')
    ? `${trimmed}' bakery`
    : `${trimmed}'s bakery`
}
