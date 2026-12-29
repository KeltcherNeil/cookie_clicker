import { useState } from 'react'
import cookieImg from '../assets/cookie.png'
import {
  type BuildingDef,
  type BuildingId,
  BUILDINGS,
  type CpsBreakdown,
  formatCookies,
  formatCps,
  type GameState,
  getBulkBuyPrice,
  getBulkSellRefund,
  type UpgradeDef,
  type UpgradeId,
  UPGRADES,
} from '../game/data'

type BulkMode = 'buy' | 'sell'
type BulkAmount = 1 | 10 | 100

interface StorePanelProps {
  state: GameState
  cps: CpsBreakdown
  onBuyUpgrade: (upgradeId: UpgradeId) => void
  onBuyBuilding: (buildingId: BuildingId, amount: number) => void
  onSellBuilding: (buildingId: BuildingId, amount: number) => void
}

export function StorePanel({
  state,
  cps,
  onBuyUpgrade,
  onBuyBuilding,
  onSellBuilding,
}: StorePanelProps) {
  const [bulkMode, setBulkMode] = useState<BulkMode>('buy')
  const [bulkAmount, setBulkAmount] = useState<BulkAmount>(1)
  const [hoveredUpgrade, setHoveredUpgrade] = useState<{
    def: UpgradeDef
    top: number
  } | null>(null)
  const [hoveredBuilding, setHoveredBuilding] = useState<{
    def: BuildingDef
    top: number
  } | null>(null)

  const unlockedUpgrades = UPGRADES.filter(
    (u) =>
      !state.upgrades.includes(u.id) &&
      state.buildings[u.unlockBuilding] >= u.unlockCount,
  ).sort((a, b) => a.price - b.price)

  const getBuildingStats = (id: BuildingId) => {
    const owned = state.buildings[id]
    const unitCps = id === 'cursor' ? cps.cursorUnitCps : cps.grandmaUnitCps
    const totalCpsForBuilding =
      id === 'cursor' ? cps.cursorTotalCps : cps.grandmaTotalCps
    const pct =
      cps.totalCps > 0
        ? Math.round((totalCpsForBuilding / cps.totalCps) * 1000) / 10
        : 0
    return { owned, unitCps, totalCpsForBuilding, pct }
  }

  return (
    <aside id="sectionRight" className="section-right" aria-label="Store">
      <div className="store-title">Store</div>

      <div
        id="upgrades"
        className={`store-upgrades ${unlockedUpgrades.length > 0 ? 'has-items' : ''}`}
      >
        {unlockedUpgrades.length === 0 ? (
          <div className="upgrades-empty" aria-hidden="true" />
        ) : (
          unlockedUpgrades.map((upgrade) => {
            const canAfford = state.cookies >= upgrade.price
            return (
              <button
                key={upgrade.id}
                type="button"
                className={`upgrade-slot ${canAfford ? 'enabled' : 'disabled'}`}
                aria-label={`${upgrade.name}, cost ${upgrade.price} cookies`}
                onClick={() => onBuyUpgrade(upgrade.id)}
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  setHoveredUpgrade({ def: upgrade, top: rect.top })
                  setHoveredBuilding(null)
                }}
                onMouseLeave={() => setHoveredUpgrade(null)}
              >
                <img src={upgrade.icon} alt="" draggable={false} />
              </button>
            )
          })
        )}
      </div>

      <div id="storeBulk" className="store-bulk">
        <div className="bulk-group">
          <button
            id="storeBulkBuy"
            type="button"
            className={`bulk-btn ${bulkMode === 'buy' ? 'is-selected' : ''}`}
            onClick={() => setBulkMode('buy')}
          >
            Buy
          </button>
          <button
            id="storeBulkSell"
            type="button"
            className={`bulk-btn ${bulkMode === 'sell' ? 'is-selected' : ''}`}
            onClick={() => setBulkMode('sell')}
          >
            Sell
          </button>
        </div>
        <div className="bulk-group">
          {([1, 10, 100] as BulkAmount[]).map((amt) => (
            <button
              key={amt}
              id={`storeBulk${amt}`}
              type="button"
              className={`bulk-btn ${bulkAmount === amt ? 'is-selected' : ''}`}
              onClick={() => setBulkAmount(amt)}
            >
              {amt}
            </button>
          ))}
        </div>
      </div>

      <div id="products" className="store-products">
        {BUILDINGS.map((b) => {
          const owned = state.buildings[b.id]
          const isBuy = bulkMode === 'buy'
          const priceOrRefund = isBuy
            ? getBulkBuyPrice(b.basePrice, owned, bulkAmount)
            : getBulkSellRefund(b.basePrice, owned, bulkAmount)
          const enabled = isBuy ? state.cookies >= priceOrRefund : owned > 0

          return (
            <button
              key={b.id}
              id={`product-${b.id}`}
              type="button"
              className={`product-btn ${enabled ? 'enabled' : 'disabled'}`}
              onClick={() => {
                if (isBuy) {
                  onBuyBuilding(b.id, bulkAmount)
                } else {
                  onSellBuilding(b.id, bulkAmount)
                }
              }}
              onMouseEnter={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                setHoveredBuilding({ def: b, top: rect.top })
                setHoveredUpgrade(null)
              }}
              onMouseLeave={() => setHoveredBuilding(null)}
            >
              <div className="product-icon">
                <img src={b.icon} alt="" draggable={false} />
              </div>
              <div className="product-content">
                <div className="product-name">{b.name}</div>
                <div
                  className={`product-price ${
                    isBuy ? (enabled ? 'can-afford' : 'cannot-afford') : 'is-sell'
                  }`}
                >
                  <img
                    src={cookieImg}
                    alt=""
                    className="price-cookie-icon"
                    draggable={false}
                  />
                  <span>
                    {isBuy ? '' : '+'}
                    {formatCookies(priceOrRefund, state.settings.shortNumbers)}
                  </span>
                </div>
              </div>
              <div className="product-owned">{owned > 0 ? owned : ''}</div>
            </button>
          )
        })}
      </div>

      {hoveredUpgrade && (
        <div
          className="cc-tooltip"
          style={{
            top: `${Math.max(12, Math.min(window.innerHeight - 200, hoveredUpgrade.top))}px`,
          }}
        >
          <div className="tooltip-header">
            <img
              src={hoveredUpgrade.def.icon}
              alt=""
              className="tooltip-icon"
            />
            <div className="tooltip-title-col">
              <div className="tooltip-name">{hoveredUpgrade.def.name}</div>
              <div className="tooltip-tag">[Upgrade]</div>
            </div>
            <div
              className={`tooltip-price ${
                state.cookies >= hoveredUpgrade.def.price
                  ? 'can-afford'
                  : 'cannot-afford'
              }`}
            >
              <img src={cookieImg} alt="" className="price-cookie-icon" />
              {formatCookies(
                hoveredUpgrade.def.price,
                state.settings.shortNumbers,
              )}
            </div>
          </div>
          <div className="tooltip-divider" />
          <div className="tooltip-desc">{hoveredUpgrade.def.description}</div>
          <div className="tooltip-quote">&ldquo;{hoveredUpgrade.def.quote}&rdquo;</div>
        </div>
      )}

      {hoveredBuilding && (() => {
        const b = hoveredBuilding.def
        const stats = getBuildingStats(b.id)
        const isBuy = bulkMode === 'buy'
        const displayPrice = isBuy
          ? getBulkBuyPrice(b.basePrice, stats.owned, bulkAmount)
          : getBulkSellRefund(b.basePrice, stats.owned, bulkAmount)
        const canAfford = isBuy
          ? state.cookies >= displayPrice
          : stats.owned > 0

        return (
          <div
            className="cc-tooltip"
            style={{
              top: `${Math.max(12, Math.min(window.innerHeight - 220, hoveredBuilding.top))}px`,
            }}
          >
            <div className="tooltip-header">
              <img src={b.icon} alt="" className="tooltip-icon" />
              <div className="tooltip-title-col">
                <div className="tooltip-name">{b.name}</div>
                <div className="tooltip-tag">[owned: {stats.owned}]</div>
              </div>
              <div
                className={`tooltip-price ${
                  isBuy
                    ? canAfford
                      ? 'can-afford'
                      : 'cannot-afford'
                    : 'is-sell'
                }`}
              >
                <img src={cookieImg} alt="" className="price-cookie-icon" />
                {isBuy ? '' : '+'}
                {formatCookies(displayPrice, state.settings.shortNumbers)}
              </div>
            </div>
            <div className="tooltip-divider" />
            <div className="tooltip-quote">&ldquo;{b.description}&rdquo;</div>
            <div className="tooltip-stats-box">
              <div>
                each {b.name.toLowerCase()} produces{' '}
                <strong>
                  {formatCps(stats.unitCps, state.settings.shortNumbers)}
                </strong>{' '}
                {stats.unitCps === 1 ? 'cookie' : 'cookies'} per second
              </div>
              {stats.owned > 0 && (
                <div>
                  {stats.owned}{' '}
                  {stats.owned === 1 ? b.name.toLowerCase() : b.pluralName}{' '}
                  producing{' '}
                  <strong>
                    {formatCps(
                      stats.totalCpsForBuilding,
                      state.settings.shortNumbers,
                    )}
                  </strong>{' '}
                  cookies per second (<strong>{stats.pct}%</strong> of total
                  CpS)
                </div>
              )}
            </div>
          </div>
        )
      })()}
    </aside>
  )
}
