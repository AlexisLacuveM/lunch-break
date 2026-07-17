import { useState, useEffect } from "react"
import type { Lang } from "../i18n"
import { useT } from "../i18n"
import type { ThemeMode } from "../App"

type SettingsTab = "profile" | "plan" | "account"
type Plan = "free" | "premium"

interface SettingsScreenProps {
  lang: Lang
  theme: ThemeMode
  onLangChange: (l: Lang) => void
  onThemeChange: (t: ThemeMode) => void
  onToast: (msg: string) => void
  onLogout: () => void
}

const STORAGE_KEY = "lunchbreak-settings"

function loadSaved(): { name: string email: string plan: Plan } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        name: parsed.name ?? "",
        email: parsed.email ?? "",
        plan: parsed.plan === "premium" ? "premium" : "free",
      }
    }
  } catch {
    // corrupted or unavailable storage — fall back to defaults
  }
  return { name: "", email: "", plan: "free" }
}

export default function SettingsScreen({
  lang,
  theme,
  onLangChange,
  onThemeChange,
  onToast,
  onLogout,
}: SettingsScreenProps) {
  const t = useT(lang)
  const [tab, setTab] = useState<SettingsTab>("profile")
  const [{ name: initialName, email: initialEmail, plan: initialPlan }] =
    useState(loadSaved)
  const [name, setName] = useState(initialName)
  const [email, setEmail] = useState(initialEmail)
  const [plan, setPlan] = useState<Plan>(initialPlan)
  const [savePulse, setSavePulse] = useState(false)
  const [resetPulse, setResetPulse] = useState(false)

  // Persist the plan immediately when it changes (no explicit save step for this one).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      const current = raw ? JSON.parse(raw) : {}
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...current, plan }),
      )
    } catch {
      // storage unavailable — plan just won't survive a reload, non-critical
    }
  }, [plan])

  const tabs: { id: SettingsTab label: string }[] = [
    { id: "profile", label: t.settings.tabs.profile },
    { id: "plan", label: t.settings.tabs.plan },
    { id: "account", label: t.settings.tabs.account },
  ]

  function handleSave() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      const current = raw ? JSON.parse(raw) : {}
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...current, name, email }),
      )
    } catch {
      // storage unavailable — profile just won't survive a reload, non-critical
    }
    setSavePulse(true)
    onToast(t.settings.profile.savedMsg)
    setTimeout(() => setSavePulse(false), 2000)
  }

  function handleReset() {
    setResetPulse(true)
    setName("")
    setEmail("")
    setPlan("free")
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // storage unavailable — nothing to clear
    }
    onToast(t.settings.account.resetConfirm)
    setTimeout(() => setResetPulse(false), 2000)
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-semibold text-ink mb-8">
        {t.settings.title}
      </h1>

      {/* Tab strip */}
      <div className="flex gap-1 bg-fog rounded-xl p-1 mb-8 w-fit">
        {tabs.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-5 py-2 text-sm font-medium rounded-lg transition-colors duration-150 ${
              tab === item.id
                ? "bg-surface text-ink shadow-sm"
                : "text-ash hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Profile */}
      {tab === "profile" && (
        <div className="bg-surface rounded-2xl border border-edge shadow-sm p-6 md:p-8">
          <h2 className="font-semibold text-ink text-base mb-6">
            {t.settings.tabs.profile}
          </h2>
          <div className="flex flex-col gap-5 max-w-sm">
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                {t.settings.profile.nameLabel}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.settings.profile.namePlaceholder}
                className="w-full px-4 py-2.5 text-sm border border-edge rounded-xl bg-canvas outline-none placeholder:text-ash/60 text-ink focus:border-pine focus:ring-2 focus:ring-pine/20 transition-colors duration-150"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                {t.settings.profile.emailLabel}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.settings.profile.emailPlaceholder}
                className="w-full px-4 py-2.5 text-sm border border-edge rounded-xl bg-canvas outline-none placeholder:text-ash/60 text-ink focus:border-pine focus:ring-2 focus:ring-pine/20 transition-colors duration-150"
              />
            </div>
            <button
              onClick={handleSave}
              className={`self-start px-6 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
                savePulse
                  ? "bg-pine-pale text-pine border border-pine/30"
                  : "bg-gold hover:bg-gold-hover text-white"
              }`}
            >
              {savePulse
                ? t.settings.profile.savedMsg
                : t.settings.profile.saveBtn}
            </button>
          </div>
        </div>
      )}

      {/* Plan */}
      {tab === "plan" && (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            {/* Free plan */}
            <div
              className={`bg-surface rounded-2xl border-2 p-6 relative transition-all duration-200 ${
                plan === "free" ? "border-pine" : "border-edge"
              }`}
            >
              {plan === "free" && (
                <span className="absolute top-4 right-4 bg-pine text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                  {t.settings.plan.currentBadge}
                </span>
              )}
              <p className="text-lg font-semibold text-ink mb-1">
                {t.settings.plan.freeName}
              </p>
              <p className="text-2xl font-bold text-ink mb-5">
                {t.settings.plan.freePrice}
                <span className="text-sm font-normal text-ash ml-1">
                  {t.settings.plan.perMonth}
                </span>
              </p>
              <ul className="flex flex-col gap-2 mb-6">
                {t.settings.plan.freeFeatures.map((f: string) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 text-sm text-ash"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      className="text-pine"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              {plan !== "free" && (
                <button
                  onClick={() => setPlan("free")}
                  className="w-full py-2 text-sm font-medium border border-edge rounded-xl text-ash hover:border-pine hover:text-pine transition-colors duration-150"
                >
                  {t.settings.plan.downgradeBtn}
                </button>
              )}
            </div>

            {/* Premium plan */}
            <div
              className={`rounded-2xl border-2 p-6 relative transition-all duration-200 ${
                plan === "premium"
                  ? "border-gold bg-gold-pale"
                  : "border-edge bg-surface"
              }`}
            >
              {plan === "premium" && (
                <span className="absolute top-4 right-4 bg-gold text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                  {t.settings.plan.currentBadge}
                </span>
              )}
              <p className="text-lg font-semibold text-ink mb-1">
                {t.settings.plan.premiumName}
              </p>
              <p className="text-2xl font-bold text-ink mb-5">
                {t.settings.plan.premiumPrice}
                <span className="text-sm font-normal text-ash ml-1">
                  {t.settings.plan.perMonth}
                </span>
              </p>
              <ul className="flex flex-col gap-2 mb-6">
                {t.settings.plan.premiumFeatures.map((f: string) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 text-sm text-ink"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      className="text-gold"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              {plan !== "premium" && (
                <button
                  onClick={() => setPlan("premium")}
                  className="w-full py-2 text-sm font-semibold bg-gold hover:bg-gold-hover text-white rounded-xl transition-colors duration-150"
                >
                  {t.settings.plan.upgradeBtn}
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-ash text-center">
            {t.settings.plan.demoNote}
          </p>
        </div>
      )}

      {/* Account */}
      {tab === "account" && (
        <div className="bg-surface rounded-2xl border border-edge shadow-sm p-6 md:p-8 flex flex-col gap-5">
          <h2 className="font-semibold text-ink text-base">
            {t.settings.tabs.account}
          </h2>

          <div className="flex flex-col gap-4">
            {/* Appearance */}
            <div className="flex items-center justify-between py-3 border-b border-edge">
              <span className="text-sm font-medium text-ink">
                {t.settings.account.appearanceLabel}
              </span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => onThemeChange("light")}
                  className={`flex items-center gap-1.5 px-3 py-1 text-sm rounded-lg font-medium transition-colors duration-150 ${
                    theme === "light"
                      ? "bg-gold text-white"
                      : "text-ash hover:text-ink border border-edge hover:border-gold"
                  }`}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <circle cx="12" cy="12" r="4" />
                    <line x1="12" y1="2" x2="12" y2="4" />
                    <line x1="12" y1="20" x2="12" y2="22" />
                    <line x1="4" y1="12" x2="2" y2="12" />
                    <line x1="22" y1="12" x2="20" y2="12" />
                    <line x1="5.6" y1="5.6" x2="4.2" y2="4.2" />
                    <line x1="19.8" y1="19.8" x2="18.4" y2="18.4" />
                    <line x1="5.6" y1="18.4" x2="4.2" y2="19.8" />
                    <line x1="19.8" y1="4.2" x2="18.4" y2="5.6" />
                  </svg>
                  {t.settings.account.appearanceLight}
                </button>
                <button
                  onClick={() => onThemeChange("dark")}
                  className={`flex items-center gap-1.5 px-3 py-1 text-sm rounded-lg font-medium transition-colors duration-150 ${
                    theme === "dark"
                      ? "bg-gold text-white"
                      : "text-ash hover:text-ink border border-edge hover:border-gold"
                  }`}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />
                  </svg>
                  {t.settings.account.appearanceDark}
                </button>
              </div>
            </div>

            {/* Language */}
            <div className="flex items-center justify-between py-3 border-b border-edge">
              <span className="text-sm font-medium text-ink">
                {t.settings.account.languageLabel}
              </span>
              <div className="flex gap-1.5">
                {(["fr", "en", "es"] as Lang[]).map((l) => (
                  <button
                    key={l}
                    onClick={() => onLangChange(l)}
                    className={`px-3 py-1 text-sm rounded-lg font-medium transition-colors duration-150 ${
                      l === lang
                        ? "bg-pine text-white"
                        : "text-ash hover:text-ink border border-edge hover:border-pine"
                    }`}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Version */}
            <div className="flex items-center justify-between py-3 border-b border-edge">
              <span className="text-sm font-medium text-ink">
                {t.settings.account.versionLabel}
              </span>
              <span className="text-sm text-ash font-mono">
                {t.settings.account.versionValue}
              </span>
            </div>

            {/* Reset */}
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={handleReset}
                className={`px-5 py-2.5 text-sm font-medium rounded-xl border transition-all duration-150 ${
                  resetPulse
                    ? "border-pine-pale bg-pine-pale text-pine"
                    : "border-edge text-clay hover:border-clay hover:bg-clay-pale"
                }`}
              >
                {resetPulse
                  ? t.settings.account.resetConfirm
                  : t.settings.account.resetBtn}
              </button>
              <button
                onClick={onLogout}
                className="px-5 py-2.5 text-sm font-medium rounded-xl border border-edge text-ink hover:border-pine hover:bg-pine-pale transition-colors duration-150"
              >
                {t.settings.account.logoutBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
