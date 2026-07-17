import { useState } from "react"
import type { Lang } from "../i18n"
import { useT } from "../i18n"

export type Page = "home" | "monthly" | "favorites" | "settings"

interface NavProps {
  page: Page
  lang: Lang
  onPageChange: (p: Page) => void
  onLangChange: (l: Lang) => void
}

export default function Nav({
  page,
  lang,
  onPageChange,
  onLangChange,
}: NavProps) {
  const t = useT(lang)
  const [menuOpen, setMenuOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)

  const navItems: { id: Page label: string }[] = [
    { id: "home", label: t.nav.home },
    { id: "monthly", label: t.nav.monthly },
    { id: "favorites", label: t.nav.favorites },
    { id: "settings", label: t.nav.settings },
  ]

  return (
    <header className="sticky top-0 z-40 bg-pine shadow-sm">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center gap-8">
        <button
          onClick={() => onPageChange("home")}
          className="flex items-center gap-2.5 shrink-0 group"
        >
          <span className="text-gold text-lg">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </span>
          <span className="font-display text-[17px] font-semibold text-white tracking-tight">
            Lunch Break
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1 flex-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-150 ${
                page === item.id
                  ? "bg-white/15 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3 ml-auto">
          <div className="relative">
            <button
              onClick={() => setLangOpen((o) => !o)}
              className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors duration-150"
            >
              {lang.toUpperCase()}
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <polyline points="2 4 6 8 10 4" />
              </svg>
            </button>
            {langOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setLangOpen(false)}
                />
                <div className="absolute right-0 top-full mt-1.5 bg-surface border border-edge rounded-xl shadow-lg overflow-hidden z-20 min-w-[80px]">
                  {(["fr", "en", "es"] as Lang[]).map((l) => (
                    <button
                      key={l}
                      onClick={() => {
                        onLangChange(l)
                        setLangOpen(false)
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm transition-colors duration-100 ${
                        l === lang
                          ? "bg-pine-pale text-pine font-semibold"
                          : "text-ink hover:bg-fog"
                      }`}
                    >
                      {l.toUpperCase()}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            onClick={() => onPageChange("settings")}
            className="w-8 h-8 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center hover:bg-gold/30 transition-colors duration-150"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              className="text-gold"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </button>
        </div>

        <button
          className="md:hidden ml-auto text-white/70 hover:text-white p-1"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Menu"
        >
          {menuOpen ? (
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-pine-dim border-t border-white/10 px-4 py-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onPageChange(item.id)
                setMenuOpen(false)
              }}
              className={`w-full text-left px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-150 ${
                page === item.id
                  ? "bg-white/15 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="flex gap-2 mt-2 pt-2 border-t border-white/10">
            {(["fr", "en", "es"] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => {
                  onLangChange(l)
                  setMenuOpen(false)
                }}
                className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors duration-150 ${
                  l === lang
                    ? "bg-gold text-white"
                    : "text-white/60 hover:text-white hover:bg-white/10"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
