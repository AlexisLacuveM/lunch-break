export interface AuthUser {
  email: string
  name: string
}

interface StoredAccount {
  email: string
  name: string
  passwordHash: string
}

const USERS_KEY = "lunchbreak-users"
const SESSION_KEY = "lunchbreak-session"

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest("SHA-256", data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

function loadUsers(): StoredAccount[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveUsers(users: StoredAccount[]) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function getSession(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthUser
    if (!parsed?.email) return null
    return { email: parsed.email, name: parsed.name || "" }
  } catch {
    return null
  }
}

function setSession(user: AuthUser) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user))
}

export function logout() {
  window.localStorage.removeItem(SESSION_KEY)
}

export async function registerAccount(
  name: string,
  email: string,
  password: string,
): Promise<AuthUser> {
  const normalized = email.trim().toLowerCase()
  if (!normalized || !password || password.length < 6) {
    throw new Error("invalid")
  }
  const users = loadUsers()
  if (users.some((u) => u.email === normalized)) {
    throw new Error("exists")
  }
  const passwordHash = await hashPassword(password)
  const account: StoredAccount = {
    email: normalized,
    name: name.trim() || normalized.split("@")[0] || "User",
    passwordHash,
  }
  users.push(account)
  saveUsers(users)

  // Keep profile settings in sync with the account.
  try {
    const raw = window.localStorage.getItem("lunchbreak-settings")
    const current = raw ? JSON.parse(raw) : {}
    window.localStorage.setItem(
      "lunchbreak-settings",
      JSON.stringify({ ...current, name: account.name, email: account.email }),
    )
  } catch {
    // non-critical
  }

  const user = { email: account.email, name: account.name }
  setSession(user)
  return user
}

export async function loginAccount(
  email: string,
  password: string,
): Promise<AuthUser> {
  const normalized = email.trim().toLowerCase()
  const users = loadUsers()
  const account = users.find((u) => u.email === normalized)
  if (!account) throw new Error("notfound")
  const passwordHash = await hashPassword(password)
  if (passwordHash !== account.passwordHash) throw new Error("badpass")
  const user = { email: account.email, name: account.name }
  setSession(user)
  return user
}
