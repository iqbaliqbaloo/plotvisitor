"use client"

type MapsBootstrap = {
  maps?: {
    importLibrary?: (name: string) => Promise<unknown>
  }
}

type MapsRuntime = Window & {
  google?: MapsBootstrap
  __pvSharedMapsPromise?: Promise<MapsBootstrap>
  __pvSharedMapsReady?: () => void
  gm_authFailure?: () => void
}

export async function loadSharedGoogleMaps<T>(): Promise<T> {
  if (typeof window === "undefined") {
    throw new Error("Google Maps requires a browser.")
  }

  const runtime = window as MapsRuntime
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()

  if (!key) {
    throw new Error("Google Maps API key is missing.")
  }

  if (runtime.__pvSharedMapsPromise) {
    return runtime.__pvSharedMapsPromise as Promise<T>
  }

  if (runtime.google?.maps?.importLibrary) {
    await runtime.google.maps.importLibrary("maps")
    return runtime.google as T
  }

  const promise = new Promise<MapsBootstrap>((resolve, reject) => {
    let settled = false
    let script: HTMLScriptElement | undefined

    const previousAuth = runtime.gm_authFailure

    const cleanup = () => {
      window.clearTimeout(timeout)
      window.clearInterval(poll)

      if (runtime.gm_authFailure === authFailure) {
        runtime.gm_authFailure = previousAuth
      }
    }

    const fail = (message: string) => {
      if (settled) return
      settled = true
      cleanup()
      script?.remove()
      reject(new Error(message))
    }

    const ready = () => {
      if (settled) return

      const google = runtime.google

      if (!google?.maps?.importLibrary) return

      settled = true
      cleanup()
      resolve(google)
    }

    const authFailure = () => {
      fail("Google Maps authorization failed. Check API restrictions and billing.")
      previousAuth?.()
    }

    const timeout = window.setTimeout(() => {
      fail("Google Maps loading timed out. Refresh the page to retry.")
    }, 20000)

    const poll = window.setInterval(ready, 100)

    runtime.gm_authFailure = authFailure
    runtime.__pvSharedMapsReady = ready

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="maps.googleapis.com/maps/api/js"]'
    )

    if (existing) {
      ready()
      return
    }

    script = document.createElement("script")
    script.id = "plotvisitor-google-maps"
    script.async = true

    script.src =
      "https://maps.googleapis.com/maps/api/js?key=" +
      encodeURIComponent(key) +
      "&v=weekly&loading=async&callback=__pvSharedMapsReady"

    script.addEventListener("error", () => {
      fail("Unable to download Google Maps.")
    }, { once: true })

    document.head.appendChild(script)
  }).then(async (google) => {
    await google.maps?.importLibrary?.("maps")
    return google
  })

  runtime.__pvSharedMapsPromise = promise

  try {
    return await promise as T
  } catch (error) {
    runtime.__pvSharedMapsPromise = undefined
    throw error
  }
}