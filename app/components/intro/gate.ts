export const SEEN_KEY = 'lamp-seen'
export const REPLAY_EVENT = 'intro-replay'

// Runs before the first paint, so a returning visitor never sees the intro start and a new
// one never sees the page flash up first. Only a fresh arrival at the top of the home page
// counts. Skipped for reduced motion, for a paused lava lamp, for search engines, and when
// storage is off, since it could not be remembered and would play every time.
// If the scripts take too long to arrive, the page is shown without the intro.
export const introGate = `(function () {
  try {
    var html = document.documentElement
    if (location.pathname !== '/' || location.hash) return
    if (localStorage.getItem('${SEEN_KEY}') || localStorage.getItem('lava-paused') === 'true') return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (/bot|crawl|spider|lighthouse/i.test(navigator.userAgent)) return
    html.dataset.intro = 'wait'
    setTimeout(function () { if (html.dataset.intro === 'wait') delete html.dataset.intro }, 2500)
  } catch (e) {}
})()`
