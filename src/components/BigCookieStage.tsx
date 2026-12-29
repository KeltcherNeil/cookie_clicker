import { useCallback, useEffect, useRef, useState } from 'react'
import cookieImg from '../assets/cookie.png'
import cursorImg from '../assets/cursor.png'
import {
  formatBakeryTitle,
  formatCookies,
  formatCps,
} from '../game/data'

interface FloatingNumber {
  id: number
  x: number
  y: number
  vx: number
  text: string
}

interface CrumbParticle {
  id: number
  x: number
  y: number
  vx: number
  size: number
  rotation: number
}

interface BigCookieStageProps {
  bakeryName: string
  cookies: number
  totalCps: number
  cookiesPerClick: number
  cursorCount: number
  achievementCount: number
  totalAchievements: number
  fancyGraphics: boolean
  shortNumbers: boolean
  onCookieClick: () => void
  onOpenBakeryName: () => void
}

const MAX_VISIBLE_CURSORS = 50

export function BigCookieStage({
  bakeryName,
  cookies,
  totalCps,
  cookiesPerClick,
  cursorCount,
  achievementCount,
  totalAchievements,
  fancyGraphics,
  shortNumbers,
  onCookieClick,
  onOpenBakeryName,
}: BigCookieStageProps) {
  const [floatingNumbers, setFloatingNumbers] = useState<FloatingNumber[]>([])
  const [crumbs, setCrumbs] = useState<CrumbParticle[]>([])
  const [isPressed, setIsPressed] = useState(false)
  const [activeCursorIdx, setActiveCursorIdx] = useState(-1)
  const cookieBtnRef = useRef<HTMLButtonElement | null>(null)
  const particleIdRef = useRef(1)
  const timersRef = useRef<number[]>([])

  // Spring-like click animation state
  const scaleRef = useRef(1)
  const scaleVelRef = useRef(0)
  const hoveredRef = useRef(false)
  const pressedRef = useRef(false)
  const rafRef = useRef<number | null>(null)
  const imgWrapRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const step = () => {
      const target = pressedRef.current
        ? 0.94
        : hoveredRef.current
          ? 1.045
          : 1.0
      const stiffness = 0.28
      const damping = 0.68
      const force = (target - scaleRef.current) * stiffness
      scaleVelRef.current = (scaleVelRef.current + force) * damping
      scaleRef.current += scaleVelRef.current
      if (imgWrapRef.current) {
        imgWrapRef.current.style.transform = `scale(${scaleRef.current.toFixed(4)})`
      }
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      timersRef.current.forEach((id) => window.clearTimeout(id))
      timersRef.current = []
    }
  }, [])

  // Sequential pulsing animation for orbiting auto-click cursors
  const visibleCursors = Math.min(cursorCount, MAX_VISIBLE_CURSORS)
  useEffect(() => {
    if (visibleCursors <= 0) return
    const intervalMs = Math.max(180, 10000 / visibleCursors)
    const id = window.setInterval(() => {
      setActiveCursorIdx((prev) => (prev + 1) % visibleCursors)
    }, intervalMs)
    return () => window.clearInterval(id)
  }, [visibleCursors])

  const spawnEffects = useCallback(
    (clientX?: number, clientY?: number) => {
      const btn = cookieBtnRef.current
      if (!btn) return
      const rect = btn.getBoundingClientRect()
      const relX =
        typeof clientX === 'number' && clientX > 0
          ? clientX - rect.left
          : rect.width / 2
      const relY =
        typeof clientY === 'number' && clientY > 0
          ? clientY - rect.top
          : rect.height / 2

      const numId = particleIdRef.current++
      const jitterX = (Math.random() - 0.5) * 18
      const formattedClick =
        cookiesPerClick >= 1
          ? `+${formatCookies(cookiesPerClick, shortNumbers)}`
          : `+${cookiesPerClick}`

      setFloatingNumbers((prev) => [
        ...prev.slice(-18),
        {
          id: numId,
          x: relX + jitterX,
          y: relY - 12,
          vx: (Math.random() - 0.5) * 32,
          text: formattedClick,
        },
      ])

      const newCrumbs: CrumbParticle[] = []
      const crumbCount = fancyGraphics ? 3 : 1
      for (let i = 0; i < crumbCount; i++) {
        newCrumbs.push({
          id: particleIdRef.current++,
          x: relX + (Math.random() - 0.5) * 28,
          y: relY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 120,
          size: 16 + Math.random() * 14,
          rotation: Math.random() * 360,
        })
      }
      setCrumbs((prev) => [...prev.slice(-24), ...newCrumbs])

      const cleanupTimer = window.setTimeout(() => {
        setFloatingNumbers((prev) => prev.filter((item) => item.id !== numId))
        const crumbIds = new Set(newCrumbs.map((c) => c.id))
        setCrumbs((prev) => prev.filter((item) => !crumbIds.has(item.id)))
      }, 1050)
      timersRef.current.push(cleanupTimer)
    },
    [cookiesPerClick, fancyGraphics, shortNumbers],
  )

  const handlePointerDown = () => {
    pressedRef.current = true
    setIsPressed(true)
    scaleVelRef.current -= 0.045
  }

  const handlePointerUp = () => {
    pressedRef.current = false
    setIsPressed(false)
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    scaleVelRef.current += 0.055
    onCookieClick()
    spawnEffects(e.clientX, e.clientY)
  }

  const cookieWord = Math.floor(cookies) === 1 ? 'cookie' : 'cookies'
  const milkRatio =
    totalAchievements > 0 ? achievementCount / totalAchievements : 0
  const milkHeight = 8 + milkRatio * 14

  return (
    <section
      id="sectionLeft"
      className={`section-left ${fancyGraphics ? 'fancy' : ''}`}
      aria-label="Cookie Bakery Stage"
    >
      <div className="left-vignette" aria-hidden="true" />
      <div className="left-beam" aria-hidden="true" />

      <div className="bakery-header">
        <button
          id="bakeryName"
          type="button"
          className="bakery-name-plate"
          onClick={onOpenBakeryName}
          title="Click to rename your bakery"
        >
          {formatBakeryTitle(bakeryName)}
        </button>
      </div>

      <div id="cookies" className="cookies-banner">
        <div className="cookies-count">
          {formatCookies(cookies, shortNumbers)} {cookieWord}
        </div>
        <div id="cookiesPerSecond" className="cookies-cps">
          per second: {formatCps(totalCps, shortNumbers)}
        </div>
      </div>

      <div id="cookieAnchor" className="cookie-anchor">
        {fancyGraphics && (
          <>
            <div className="cookie-shine shine-a" aria-hidden="true" />
            <div className="cookie-shine shine-b" aria-hidden="true" />
          </>
        )}

        <div className="cursor-ring" aria-hidden="true">
          {Array.from({ length: visibleCursors }).map((_, idx) => {
            const angle = (idx / visibleCursors) * 360
            const isClicking =
              activeCursorIdx >= 0 && idx === activeCursorIdx % visibleCursors
            return (
              <div
                key={idx}
                className="cursor-orbit-slot"
                style={{
                  transform: `rotate(${angle}deg)`,
                }}
              >
                <div
                  className={`cursor-orbit-pointer ${isClicking ? 'is-clicking' : ''}`}
                >
                  <img src={cursorImg} alt="" draggable={false} />
                </div>
              </div>
            )
          })}
        </div>

        <button
          ref={cookieBtnRef}
          id="bigCookie"
          type="button"
          className={`big-cookie-btn ${isPressed ? 'is-pressed' : ''}`}
          aria-label="Click the big cookie to bake cookies"
          onMouseEnter={() => {
            hoveredRef.current = true
          }}
          onMouseLeave={() => {
            hoveredRef.current = false
            pressedRef.current = false
            setIsPressed(false)
          }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onClick={handleClick}
        >
          <div ref={imgWrapRef} className="big-cookie-img-wrap">
            <img
              src={cookieImg}
              alt="Big chocolate chip cookie"
              className="big-cookie-img"
              draggable={false}
            />
          </div>

          <div className="cookie-particles-layer" aria-hidden="true">
            {crumbs.map((c) => (
              <img
                key={c.id}
                src={cookieImg}
                alt=""
                className="falling-cookie"
                style={
                  {
                    left: `${c.x}px`,
                    top: `${c.y}px`,
                    width: `${c.size}px`,
                    height: `${c.size}px`,
                    '--vx': `${c.vx}px`,
                    '--rot': `${c.rotation}deg`,
                  } as React.CSSProperties
                }
              />
            ))}
            {floatingNumbers.map((f) => (
              <span
                key={f.id}
                className="floating-click-number"
                style={
                  {
                    left: `${f.x}px`,
                    top: `${f.y}px`,
                    '--vx': `${f.vx}px`,
                  } as React.CSSProperties
                }
              >
                {f.text}
              </span>
            ))}
          </div>
        </button>
      </div>

      <div
        className="milk-container"
        style={{ height: `${milkHeight}%` }}
        aria-hidden="true"
      >
        <div className={`milk-wave milk-back ${fancyGraphics ? 'animated' : ''}`} />
        <div className={`milk-wave milk-front ${fancyGraphics ? 'animated' : ''}`} />
      </div>

      <div className="version-badge">v. 2.052 (Grandma Edition)</div>
    </section>
  )
}
