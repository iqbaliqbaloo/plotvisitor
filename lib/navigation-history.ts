const NAV_DEPTH_KEY = "pv-nav-depth"

export function recordNavigation() {
  const depth = Number(sessionStorage.getItem(NAV_DEPTH_KEY) ?? "0")
  sessionStorage.setItem(NAV_DEPTH_KEY, String(depth + 1))
}

export function hasPriorInAppNavigation(): boolean {
  return Number(sessionStorage.getItem(NAV_DEPTH_KEY) ?? "0") > 1
}
