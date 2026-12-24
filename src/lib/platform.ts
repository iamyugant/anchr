const ua = navigator.userAgent

export const isAndroid = /Android/.test(ua)
export const isIOS = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)

/** Safari's own edge swipe exists only in the browser, not once added to the home screen. */
export const isIOSBrowser =
  isIOS && !window.matchMedia('(display-mode: standalone)').matches && !(navigator as { standalone?: boolean }).standalone
