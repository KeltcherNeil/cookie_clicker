import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BakeryNameModal } from './components/BakeryNameModal'
import { BigCookieStage } from './components/BigCookieStage'
import { MiddlePanel, type MiddleTab } from './components/MiddlePanel'
import { StorePanel } from './components/StorePanel'
import {
  ACHIEVEMENTS,
  type AchievementDef,
  type BuildingId,
  BUILDINGS,
  computeCpsBreakdown,
  createInitialState,
  formatCookies,
  type GameSettings,
  type GameState,
  getBulkBuyPrice,
  getBulkSellRefund,
  type UpgradeId,
  UPGRADES,
} from './game/data'
import {
  playAchievementSound,
  playBuySound,
  playClickSound,
  playSellSound,
} from './game/sound'
import { clearGameState, loadGameState, saveGameState } from './game/storage'

export function App() {
  const [state, setState] = useState<GameState>(() => loadGameState())
  const [activeTab, setActiveTab] = useState<MiddleTab>('none')
  const [bakeryModalOpen, setBakeryModalOpen] = useState(false)
  const [toastAchievement, setToastAchievement] =
    useState<AchievementDef | null>(null)
  const [saveNotice, setSaveNotice] = useState<string | null>(null)

  const toastTimerRef = useRef<number | null>(null)
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  const cps = useMemo(() => computeCpsBreakdown(state), [state])

  // Check and award any newly unlocked achievements
  const triggerAchievementToast = useCallback(
    (ach: AchievementDef, soundEnabled: boolean) => {
      if (soundEnabled) playAchievementSound()
      setToastAchievement(ach)
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToastAchievement(null)
      }, 4500)
    },
    [],
  )

  const applyAchievements = useCallback((next: GameState): GameState => {
    const nextCps = computeCpsBreakdown(next)
    const newlyUnlocked = ACHIEVEMENTS.filter(
      (a) => !next.achievements.includes(a.id) && a.check(next, nextCps),
    )
    if (newlyUnlocked.length === 0) return next

    const latest = newlyUnlocked[newlyUnlocked.length - 1]
    window.setTimeout(() => {
      triggerAchievementToast(latest, next.settings.sound)
    }, 0)

    return {
      ...next,
      achievements: [
        ...next.achievements,
        ...newlyUnlocked.map((a) => a.id),
      ],
    }
  }, [triggerAchievementToast])

  // Passive cookie generation loop (20 ticks/sec)
  useEffect(() => {
    let lastTime = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const dtSec = Math.min((now - lastTime) / 1000, 1)
      lastTime = now

      const currentCps = computeCpsBreakdown(stateRef.current).totalCps
      if (currentCps <= 0) return

      const gained = currentCps * dtSec
      setState((prev) =>
        applyAchievements({
          ...prev,
          cookies: prev.cookies + gained,
          cookiesEarned: prev.cookiesEarned + gained,
        }),
      )
    }, 50)
    return () => window.clearInterval(id)
  }, [applyAchievements])

  // Dynamic document title matching Cookie Clicker
  useEffect(() => {
    const count = Math.floor(state.cookies)
    const word = count === 1 ? 'cookie' : 'cookies'
    document.title = `${formatCookies(state.cookies, state.settings.shortNumbers)} ${word} - Cookie Clicker`
  }, [state.cookies, state.settings.shortNumbers])

  // Autosave every 15 seconds & on tab unload
  useEffect(() => {
    const interval = window.setInterval(() => {
      saveGameState(stateRef.current)
    }, 15000)
    const onUnload = () => saveGameState(stateRef.current)
    window.addEventListener('beforeunload', onUnload)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('beforeunload', onUnload)
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const handleCookieClick = useCallback(() => {
    setState((prev) => {
      const gain = computeCpsBreakdown(prev).cookiesPerClick
      if (prev.settings.sound) playClickSound()
      return applyAchievements({
        ...prev,
        cookies: prev.cookies + gain,
        cookiesEarned: prev.cookiesEarned + gain,
        handmadeCookies: prev.handmadeCookies + gain,
        bigCookieClicks: prev.bigCookieClicks + 1,
      })
    })
  }, [applyAchievements])

  const handleBuyUpgrade = useCallback(
    (upgradeId: UpgradeId) => {
      const upgrade = UPGRADES.find((u) => u.id === upgradeId)
      if (!upgrade) return

      setState((prev) => {
        if (prev.upgrades.includes(upgradeId)) return prev
        if (prev.cookies < upgrade.price) return prev
        if (prev.settings.sound) playBuySound()
        return applyAchievements({
          ...prev,
          cookies: prev.cookies - upgrade.price,
          upgrades: [...prev.upgrades, upgradeId],
        })
      })
    },
    [applyAchievements],
  )

  const handleBuyBuilding = useCallback(
    (buildingId: BuildingId, amount: number) => {
      const building = BUILDINGS.find((b) => b.id === buildingId)
      if (!building) return

      setState((prev) => {
        const owned = prev.buildings[buildingId]
        const price = getBulkBuyPrice(building.basePrice, owned, amount)
        if (prev.cookies < price) return prev
        if (prev.settings.sound) playBuySound()
        return applyAchievements({
          ...prev,
          cookies: prev.cookies - price,
          buildings: {
            ...prev.buildings,
            [buildingId]: owned + amount,
          },
        })
      })
    },
    [applyAchievements],
  )

  const handleSellBuilding = useCallback(
    (buildingId: BuildingId, amount: number) => {
      const building = BUILDINGS.find((b) => b.id === buildingId)
      if (!building) return

      setState((prev) => {
        const owned = prev.buildings[buildingId]
        if (owned <= 0) return prev
        const sold = Math.min(owned, amount)
        const refund = getBulkSellRefund(building.basePrice, owned, sold)
        if (prev.settings.sound) playSellSound()
        return {
          ...prev,
          cookies: prev.cookies + refund,
          buildings: {
            ...prev.buildings,
            [buildingId]: owned - sold,
          },
        }
      })
    },
    [],
  )

  const handleUpdateSettings = useCallback((patch: Partial<GameSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }))
  }, [])

  const handleManualSave = useCallback(() => {
    saveGameState(stateRef.current)
    setSaveNotice('Saved!')
    window.setTimeout(() => setSaveNotice(null), 2000)
  }, [])

  const handleWipeSave = useCallback(() => {
    clearGameState()
    setToastAchievement(null)
    setState(createInitialState())
    setActiveTab('none')
  }, [])

  const handleRenameBakery = useCallback((name: string) => {
    setState((prev) => ({
      ...prev,
      bakeryName: name.slice(0, 28) || 'Your',
    }))
  }, [])

  return (
    <div className="game-shell">
      <BigCookieStage
        bakeryName={state.bakeryName}
        cookies={state.cookies}
        totalCps={cps.totalCps}
        cookiesPerClick={cps.cookiesPerClick}
        cursorCount={state.buildings.cursor}
        achievementCount={state.achievements.length}
        totalAchievements={ACHIEVEMENTS.length}
        fancyGraphics={state.settings.fancyGraphics}
        shortNumbers={state.settings.shortNumbers}
        onCookieClick={handleCookieClick}
        onOpenBakeryName={() => setBakeryModalOpen(true)}
      />

      <div className="separator-left" aria-hidden="true" />

      <MiddlePanel
        state={state}
        cps={cps}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onUpdateSettings={handleUpdateSettings}
        onManualSave={handleManualSave}
        onWipeSave={handleWipeSave}
        onOpenBakeryName={() => setBakeryModalOpen(true)}
        toastAchievement={toastAchievement}
        onDismissToast={() => setToastAchievement(null)}
        saveNotice={saveNotice}
      />

      <div className="separator-right" aria-hidden="true" />

      <StorePanel
        state={state}
        cps={cps}
        onBuyUpgrade={handleBuyUpgrade}
        onBuyBuilding={handleBuyBuilding}
        onSellBuilding={handleSellBuilding}
      />

      {bakeryModalOpen && (
        <BakeryNameModal
          currentName={state.bakeryName}
          onSave={handleRenameBakery}
          onClose={() => setBakeryModalOpen(false)}
        />
      )}
    </div>
  )
}

export default App
