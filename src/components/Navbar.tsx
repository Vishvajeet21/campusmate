import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { NavLink } from 'react-router-dom'
import type { StudentHealthBreakdown } from '../types'

interface NavbarProps {
  health: StudentHealthBreakdown
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', badge: null },
  { to: '/attendance', label: 'Attendance', badge: null },
  { to: '/planner', label: 'Planner', badge: null },
  { to: '/placement', label: 'Placement', badge: null },
  { to: '/resume-matcher', label: 'Resume Matcher', badge: 'Soon' },
] as const

function getScoreBadgeClasses(score: number): string {
  if (score >= 85) return 'bg-emerald-100 text-emerald-900 border-emerald-300'
  if (score >= 70) return 'bg-sky-100 text-sky-900 border-sky-300'
  if (score >= 50) return 'bg-amber-100 text-amber-900 border-amber-300'
  return 'bg-rose-100 text-rose-900 border-rose-300'
}

export function Navbar({ health }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null)
  const mobileLinkRefs = useRef<Array<HTMLAnchorElement | null>>([])

  useEffect(() => {
    if (mobileOpen) {
      mobileLinkRefs.current[0]?.focus()
    }
  }, [mobileOpen])

  function closeMobileMenu(restoreFocus = false) {
    setMobileOpen(false)
    if (restoreFocus) {
      toggleButtonRef.current?.focus()
    }
  }

  function handleMobileNavKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeMobileMenu(true)
      return
    }

    const links = mobileLinkRefs.current.filter(
      (el): el is HTMLAnchorElement => el !== null,
    )
    if (links.length === 0) return

    const currentIndex = links.findIndex((el) => el === document.activeElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % links.length : 0
      links[nextIndex].focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      const prevIndex =
        currentIndex >= 0
          ? (currentIndex - 1 + links.length) % links.length
          : links.length - 1
      links[prevIndex].focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      links[0].focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      links[links.length - 1].focus()
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <NavLink
            to="/"
            className="flex items-center gap-2 text-base font-bold tracking-tight text-slate-900 sm:gap-2.5 sm:text-lg"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-xs font-extrabold text-white shadow-sm sm:h-9 sm:w-9 sm:text-sm">
              CM
            </span>
            <span className="truncate">CampusMate</span>
          </NavLink>
        </div>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-800'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div
            aria-label={`Student Health Score ${health.score} out of 100 (${health.label})`}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold sm:px-3 ${getScoreBadgeClasses(
              health.score,
            )}`}
          >
            <span className="hidden sm:inline">Health Score</span>
            <span className="text-xs font-bold sm:text-sm">{health.score}/100</span>
          </div>

          <button
            ref={toggleButtonRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 p-2 text-slate-700 hover:bg-slate-100 hover:text-slate-900 md:hidden"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          onKeyDown={handleMobileNavKeyDown}
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item, idx) => (
              <NavLink
                key={item.to}
                ref={(el) => {
                  mobileLinkRefs.current[idx] = el
                }}
                to={item.to}
                end={item.to === '/'}
                onClick={() => closeMobileMenu(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-800'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
