import { useEffect, useState } from 'react'
import grandmaBgImg from '../assets/grandma_bg.jpg'
import grandmaImg from '../assets/grandma.png'
import {
  ACHIEVEMENTS,
  type AchievementDef,
  type CpsBreakdown,
  formatCookies,
  formatCps,
  formatDuration,
  type GameSettings,
  type GameState,
  getNewsPool,
  UPGRADES,
} from '../game/data'

export type MiddleTab = 'none' | 'options' | 'stats' | 'info' | 'legacy'

interface MiddlePanelProps {
  state: GameState
  cps: CpsBreakdown
  activeTab: MiddleTab
  onSelectTab: (tab: MiddleTab) => void
  onUpdateSettings: (patch: Partial<GameSettings>) => void
  onManualSave: () => void
  onWipeSave: () => void
  onOpenBakeryName: () => void
  toastAchievement: AchievementDef | null
  onDismissToast: () => void
  saveNotice: string | null
}

export function MiddlePanel({
  state,
  cps,
  activeTab,
  onSelectTab,
  onUpdateSettings,
  onManualSave,
  onWipeSave,
  onOpenBakeryName,
  toastAchievement,
  onDismissToast,
  saveNotice,
}: MiddlePanelProps) {
  const [newsIndex, setNewsIndex] = useState(0)
  const [newsFading, setNewsFading] = useState(false)
  const [confirmWipe, setConfirmWipe] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  const newsPool = getNewsPool(state)
  const currentNews = newsPool[newsIndex % newsPool.length]

  const cycleNews = () => {
    setNewsFading(true)
    window.setTimeout(() => {
      setNewsIndex((prev) => (prev + 1) % newsPool.length)
      setNewsFading(false)
    }, 240)
  }

  useEffect(() => {
    const id = window.setInterval(() => {
      setNewsFading(true)
      window.setTimeout(() => {
        setNewsIndex((prev) => prev + 1)
        setNewsFading(false)
      }, 240)
    }, 7500)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (activeTab !== 'stats') return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [activeTab])

  const totalBuildings = state.buildings.cursor + state.buildings.grandma
  const visibleGrandmas = Math.min(state.buildings.grandma, 42)
  const toggleTab = (tab: MiddleTab) => {
    setConfirmWipe(false)
    if (tab === 'stats' && activeTab !== 'stats') {
      setNow(Date.now())
    }
    onSelectTab(activeTab === tab ? 'none' : tab)
  }

  return (
    <main id="sectionMiddle" className="section-middle">
      <header id="topBar" className="top-bar">
        <div className="top-bar-buttons left">
          <button
            id="prefsButton"
            type="button"
            className={`panel-btn ${activeTab === 'options' ? 'is-selected' : ''}`}
            onClick={() => toggleTab('options')}
          >
            Options
          </button>
          <button
            id="statsButton"
            type="button"
            className={`panel-btn ${activeTab === 'stats' ? 'is-selected' : ''}`}
            onClick={() => toggleTab('stats')}
          >
            Stats
          </button>
        </div>

        <button
          id="commentsText"
          type="button"
          className={`news-ticker ${newsFading ? 'is-fading' : ''}`}
          onClick={cycleNews}
          title="Click for next headline"
        >
          {currentNews}
        </button>

        <div className="top-bar-buttons right">
          <button
            id="logButton"
            type="button"
            className={`panel-btn ${activeTab === 'info' ? 'is-selected' : ''}`}
            onClick={() => toggleTab('info')}
          >
            Info
          </button>
          <button
            id="legacyButton"
            type="button"
            className={`panel-btn ${activeTab === 'legacy' ? 'is-selected' : ''}`}
            onClick={() => toggleTab('legacy')}
          >
            Legacy
            <span className="legacy-zero">0</span>
          </button>
        </div>
      </header>

      <div className="middle-separator-h" aria-hidden="true" />

      <div id="rows" className="middle-content">
        {activeTab === 'none' && (
          <>
            {state.buildings.grandma > 0 ? (
              <div
                id="rowGrandma"
                className="building-row grandma-row"
                style={{ backgroundImage: `url(${grandmaBgImg})` }}
                aria-label={`${state.buildings.grandma} grandmas baking cookies`}
              >
                <div className="row-shadow-top" aria-hidden="true" />
                <div className="row-shadow-bottom" aria-hidden="true" />
                <div className="row-label">
                  Grandmas
                  <span className="row-count">{state.buildings.grandma}</span>
                </div>
                <div className="grandma-sprites-layer">
                  {Array.from({ length: visibleGrandmas }).map((_, idx) => {
                    const row = idx % 2
                    const col = Math.floor(idx / 2)
                    const spacing = Math.min(46, Math.max(22, 620 / Math.max(visibleGrandmas / 2, 1)))
                    return (
                      <img
                        key={idx}
                        src={grandmaImg}
                        alt=""
                        draggable={false}
                        className={`grandma-sprite ${state.settings.fancyGraphics ? 'bobbing' : ''}`}
                        style={{
                          left: `${12 + col * spacing + row * 16}px`,
                          bottom: `${row === 0 ? 4 : 22}px`,
                          zIndex: row === 0 ? 20 + idx : idx,
                          animationDelay: `${(idx * 0.23) % 2.4}s`,
                        }}
                      />
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="middle-empty-state">
                <p>Purchase a Grandma in the Store to fill your bakery.</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'options' && (
          <section className="menu-overlay" aria-label="Options">
            <button
              type="button"
              className="menu-close-btn"
              onClick={() => onSelectTab('none')}
              aria-label="Close options"
            >
              x
            </button>
            <h2 className="menu-title">Options</h2>

            <div className="menu-section">
              <div className="menu-subheading">General</div>
              <div className="options-row">
                <button
                  type="button"
                  className="option-btn"
                  onClick={onManualSave}
                >
                  Save
                </button>
                <span className="option-hint">
                  Autosaves every 15 seconds.{' '}
                  {saveNotice ? <strong>{saveNotice}</strong> : null}
                </span>
              </div>
              <div className="options-row">
                <button
                  type="button"
                  className="option-btn"
                  onClick={onOpenBakeryName}
                >
                  Rename bakery
                </button>
                <span className="option-hint">Change your bakery&apos;s name.</span>
              </div>
              <div className="options-row">
                {!confirmWipe ? (
                  <button
                    type="button"
                    className="option-btn danger"
                    onClick={() => setConfirmWipe(true)}
                  >
                    Wipe save
                  </button>
                ) : (
                  <div className="wipe-confirm-group">
                    <button
                      type="button"
                      className="option-btn danger"
                      onClick={() => {
                        setConfirmWipe(false)
                        onWipeSave()
                      }}
                    >
                      Yes, wipe save
                    </button>
                    <button
                      type="button"
                      className="option-btn"
                      onClick={() => setConfirmWipe(false)}
                    >
                      Cancel
                    </button>
                  </div>
                )}
                <span className="option-hint">
                  {confirmWipe
                    ? 'This resets all cookies, buildings, upgrades, and achievements.'
                    : 'Delete your progress and start over.'}
                </span>
              </div>
            </div>

            <div className="menu-section">
              <div className="menu-subheading">Settings</div>
              <div className="options-row">
                <button
                  type="button"
                  className={`option-btn ${state.settings.sound ? 'is-on' : ''}`}
                  onClick={() =>
                    onUpdateSettings({ sound: !state.settings.sound })
                  }
                >
                  Sound {state.settings.sound ? 'ON' : 'OFF'}
                </button>
                <span className="option-hint">
                  Synthesized click, purchase, and achievement effects.
                </span>
              </div>
              <div className="options-row">
                <button
                  type="button"
                  className={`option-btn ${state.settings.fancyGraphics ? 'is-on' : ''}`}
                  onClick={() =>
                    onUpdateSettings({
                      fancyGraphics: !state.settings.fancyGraphics,
                    })
                  }
                >
                  Fancy graphics {state.settings.fancyGraphics ? 'ON' : 'OFF'}
                </button>
                <span className="option-hint">
                  Sunburst glow, extra crumbs, and animated waves.
                </span>
              </div>
              <div className="options-row">
                <button
                  type="button"
                  className={`option-btn ${state.settings.shortNumbers ? 'is-on' : ''}`}
                  onClick={() =>
                    onUpdateSettings({
                      shortNumbers: !state.settings.shortNumbers,
                    })
                  }
                >
                  Short numbers {state.settings.shortNumbers ? 'ON' : 'OFF'}
                </button>
                <span className="option-hint">
                  Format large numbers as million/billion.
                </span>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'stats' && (
          <section className="menu-overlay" aria-label="Statistics">
            <button
              type="button"
              className="menu-close-btn"
              onClick={() => onSelectTab('none')}
              aria-label="Close stats"
            >
              x
            </button>
            <h2 className="menu-title">Statistics</h2>

            <div className="menu-section">
              <div className="menu-subheading">General</div>
              <ul className="stats-list">
                <li>
                  <span>Cookies in bank :</span>{' '}
                  <strong>
                    {formatCookies(state.cookies, state.settings.shortNumbers)}
                  </strong>
                </li>
                <li>
                  <span>Cookies baked (this ascension) :</span>{' '}
                  <strong>
                    {formatCookies(
                      state.cookiesEarned,
                      state.settings.shortNumbers,
                    )}
                  </strong>
                </li>
                <li>
                  <span>Run started :</span>{' '}
                  <strong>
                    {formatDuration(now - state.runStartedAt)} ago
                  </strong>
                </li>
                <li>
                  <span>Buildings owned :</span>{' '}
                  <strong>{totalBuildings}</strong>
                </li>
                <li>
                  <span>Cookies per second :</span>{' '}
                  <strong>
                    {formatCps(cps.totalCps, state.settings.shortNumbers)}
                  </strong>
                </li>
                <li>
                  <span>Cookies per click :</span>{' '}
                  <strong>
                    {formatCookies(
                      cps.cookiesPerClick,
                      state.settings.shortNumbers,
                    )}
                  </strong>
                </li>
                <li>
                  <span>Cookie clicks :</span>{' '}
                  <strong>
                    {state.bigCookieClicks.toLocaleString('en-US')}
                  </strong>
                </li>
                <li>
                  <span>Hand-made cookies :</span>{' '}
                  <strong>
                    {formatCookies(
                      state.handmadeCookies,
                      state.settings.shortNumbers,
                    )}
                  </strong>
                </li>
              </ul>
            </div>

            <div className="menu-section">
              <div className="menu-subheading">
                Upgrades unlocked{' '}
                <span>
                  {state.upgrades.length}/{UPGRADES.length}
                </span>
              </div>
              <div className="crate-grid">
                {UPGRADES.map((u) => {
                  const owned = state.upgrades.includes(u.id)
                  return (
                    <div
                      key={u.id}
                      className={`crate-slot ${owned ? 'unlocked' : 'locked'}`}
                      title={
                        owned
                          ? `${u.name} — ${u.description}`
                          : 'Locked upgrade'
                      }
                    >
                      {owned ? <img src={u.icon} alt={u.name} /> : '?'}
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="menu-section">
              <div className="menu-subheading">
                Achievements{' '}
                <span>
                  {state.achievements.length}/{ACHIEVEMENTS.length}
                </span>
              </div>
              <div className="crate-grid">
                {ACHIEVEMENTS.map((a) => {
                  const owned = state.achievements.includes(a.id)
                  return (
                    <div
                      key={a.id}
                      className={`crate-slot ${owned ? 'unlocked achievement' : 'locked'}`}
                      title={
                        owned ? `${a.name} — ${a.description}` : 'Locked achievement'
                      }
                    >
                      {owned ? <img src={a.icon} alt={a.name} /> : '?'}
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'info' && (
          <section className="menu-overlay" aria-label="Info">
            <button
              type="button"
              className="menu-close-btn"
              onClick={() => onSelectTab('none')}
              aria-label="Close info"
            >
              x
            </button>
            <h2 className="menu-title">Info</h2>
            <div className="menu-section">
              <div className="menu-subheading">Scope</div>
              <p className="info-copy">
                This recreation covers the classic Cookie Clicker early game up
                through the Grandma and her first upgrade:
              </p>
              <ul className="stats-list">
                <li>
                  <strong>Cursor</strong> — Base price 15, produces 0.1 CpS
                </li>
                <li>
                  <strong>Grandma</strong> — Base price 100, produces 1 CpS
                </li>
                <li>
                  <strong>Reinforced index finger</strong> — 100 cookies (unlocks
                  at 1 Cursor)
                </li>
                <li>
                  <strong>Carpal tunnel prevention cream</strong> — 500 cookies
                  (unlocks at 1 Cursor)
                </li>
                <li>
                  <strong>Forwards from grandma</strong> — 1,000 cookies
                  (unlocks at 1 Grandma)
                </li>
              </ul>
              <p className="info-copy subtle">
                All artwork is custom-generated in a matching painterly style.
                Progress is saved automatically to your browser&apos;s local
                storage.
              </p>
            </div>
          </section>
        )}

        {activeTab === 'legacy' && (
          <section className="menu-overlay" aria-label="Legacy">
            <button
              type="button"
              className="menu-close-btn"
              onClick={() => onSelectTab('none')}
              aria-label="Close legacy"
            >
              x
            </button>
            <h2 className="menu-title">Legacy</h2>
            <div className="menu-section">
              <p className="info-copy">
                Prestige and ascension are not included in this build, which
                stops at the Grandma and her first upgrade.
              </p>
            </div>
          </section>
        )}
      </div>

      {toastAchievement && (
        <button
          type="button"
          className="achievement-toast"
          onClick={onDismissToast}
          aria-live="polite"
        >
          <div className="toast-icon">
            <img src={toastAchievement.icon} alt="" />
          </div>
          <div className="toast-text">
            <span className="toast-label">Achievement unlocked</span>
            <span className="toast-name">{toastAchievement.name}</span>
          </div>
        </button>
      )}
    </main>
  )
}
