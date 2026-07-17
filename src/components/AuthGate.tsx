import { useEffect, useState, type FormEvent } from "react"
import type { Lang } from "../i18n"
import { useT } from "../i18n"
import { loginAccount, registerAccount, type AuthUser } from "../lib/auth"

type Mode = "login" | "signup"

interface AuthGateProps {
  lang: Lang
  onLangChange: (l: Lang) => void
  onAuthenticated: (user: AuthUser) => void
}

export default function AuthGate({
  lang,
  onLangChange,
  onAuthenticated,
}: AuthGateProps) {
  const t = useT(lang)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Mode>("login")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open])

  function switchMode(next: Mode) {
    setMode(next)
    setError(null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const user =
        mode === "signup"
          ? await registerAccount(name, email, password)
          : await loginAccount(email, password)
      onAuthenticated(user)
    } catch (err) {
      const code = err instanceof Error ? err.message : "error"
      if (code === "exists") setError(t.auth.errorExists)
      else if (code === "notfound" || code === "badpass")
        setError(t.auth.errorCredentials)
      else if (code === "invalid") setError(t.auth.errorInvalid)
      else setError(t.auth.errorGeneric)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas font-sans relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, color-mix(in srgb, var(--color-gold) 18%, transparent), transparent 70%), linear-gradient(180deg, var(--color-fog) 0%, var(--color-canvas) 45%)",
        }}
      />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="px-6 h-16 flex items-center justify-between max-w-6xl mx-auto w-full">
          <div className="flex items-center gap-2.5">
            <span className="text-gold">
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
            <span className="font-display text-[17px] font-semibold text-ink tracking-tight">
              Lunch Break
            </span>
          </div>
          <div className="flex gap-1.5">
            {(["fr", "en", "es"] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onLangChange(l)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors duration-150 ${
                  l === lang ? "bg-pine text-white" : "text-ash hover:text-ink"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center px-6 pb-20 text-center">
          <p className="font-display text-5xl md:text-6xl font-semibold text-ink tracking-tight mb-4">
            Lunch Break
          </p>
          <p className="text-ash text-base md:text-lg max-w-md leading-relaxed mb-10">
            {t.auth.tagline}
          </p>
          <button
            type="button"
            onClick={() => {
              setMode("login")
              setOpen(true)
              setError(null)
            }}
            className="px-8 py-3.5 bg-gold hover:bg-gold-hover text-white text-sm font-semibold rounded-xl shadow-sm transition-colors duration-150"
          >
            {t.auth.openLogin}
          </button>
          <p className="text-ash text-xs mt-6 max-w-sm leading-relaxed">
            {t.auth.localNote}
          </p>
        </main>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface rounded-2xl border border-edge shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 pt-6 pb-4 border-b border-edge">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-semibold text-ink">
                  {mode === "login" ? t.auth.loginTitle : t.auth.signupTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t.common.close}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-ash hover:text-ink hover:bg-fog transition-colors duration-150"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="flex gap-1 bg-fog rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors duration-150 ${
                    mode === "login"
                      ? "bg-surface text-ink shadow-sm"
                      : "text-ash hover:text-ink"
                  }`}
                >
                  {t.auth.loginTab}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors duration-150 ${
                    mode === "signup"
                      ? "bg-surface text-ink shadow-sm"
                      : "text-ash hover:text-ink"
                  }`}
                >
                  {t.auth.signupTab}
                </button>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="px-6 py-6 flex flex-col gap-4"
            >
              {mode === "signup" && (
                <div>
                  <label className="block text-sm font-medium text-ink mb-1.5">
                    {t.auth.nameLabel}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.auth.namePlaceholder}
                    autoComplete="name"
                    className="w-full px-4 py-2.5 text-sm border border-edge rounded-xl bg-canvas outline-none placeholder:text-ash/60 text-ink focus:border-pine focus:ring-2 focus:ring-pine/20 transition-colors duration-150"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  {t.auth.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  autoComplete="email"
                  className="w-full px-4 py-2.5 text-sm border border-edge rounded-xl bg-canvas outline-none placeholder:text-ash/60 text-ink focus:border-pine focus:ring-2 focus:ring-pine/20 transition-colors duration-150"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  {t.auth.passwordLabel}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  className="w-full px-4 py-2.5 text-sm border border-edge rounded-xl bg-canvas outline-none placeholder:text-ash/60 text-ink focus:border-pine focus:ring-2 focus:ring-pine/20 transition-colors duration-150"
                />
              </div>

              {error && (
                <p className="text-sm text-clay bg-clay-pale px-3 py-2 rounded-xl">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 mt-1 bg-gold hover:bg-gold-hover disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors duration-150"
              >
                {busy
                  ? t.auth.busy
                  : mode === "login"
                    ? t.auth.loginSubmit
                    : t.auth.signupSubmit}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
