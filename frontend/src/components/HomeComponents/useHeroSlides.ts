import { useEffect, useState, useSyncExternalStore } from 'react'
import { useGetHomePageQuery } from '../../clients/homeApi'
import type { Slider } from '../../types/sliderTypes'

const PHONE_QUERY = '(max-width: 767px)'
/** The homepage opens after this long even if a slider image is still loading, so a slow image never blocks it. */
const MAX_WAIT_MS = 8000
/** Images already loaded in this visit: coming back to the homepage opens it at once, without the spinner. */
const loadedUrls = new Set<string>()

function subscribeToPhoneQuery(callback: () => void) {
  const query = window.matchMedia(PHONE_QUERY)
  query.addEventListener('change', callback)

  return () => query.removeEventListener('change', callback)
}

const isPhone = () => window.matchMedia(PHONE_QUERY).matches

/** Downloads and decodes one image. A broken image counts as finished, so it cannot keep the page closed. */
async function loadImage(url: string) {
  const image = new Image()
  image.src = url
  await image.decode().catch(() => undefined)
  loadedUrls.add(url)
}

/**
 * The homepage slides for this screen (mobile images on phones, desktop ones otherwise; an empty set falls
 * back to the other) and whether all their images are loaded, so the page can open with them ready.
 */
export function useHeroSlides(): { slides: Slider[]; ready: boolean } {
  const phone = useSyncExternalStore(subscribeToPhoneQuery, isPhone)
  // Only the sliders part of the cached homepage, so this re-renders only when the sliders change.
  const { sliders, isError } = useGetHomePageQuery(undefined, {
    selectFromResult: ({ data, isError }) => ({ sliders: data?.sliders, isError }),
  })
  // Not "isLoading": it is still false at the very first moment, which would flash the page open.
  const answered = sliders !== undefined || isError
  // Once open, the page stays open (turning a phone sideways must not bring the spinner back).
  const [opened, setOpened] = useState(false)

  const own = (phone ? sliders?.mobile : sliders?.desktop) ?? []
  const other = (phone ? sliders?.desktop : sliders?.mobile) ?? []
  const slides = own.length > 0 ? own : other
  const urls = slides.map((slide) => slide.image_url).join('\n')

  useEffect(() => {
    if (!answered) {
      return
    }
    let current = true
    const open = () => {
      if (current) {
        setOpened(true)
      }
    }
    const timer = window.setTimeout(open, MAX_WAIT_MS)
    void Promise.all(urls.split('\n').filter(Boolean).map(loadImage)).then(open)

    return () => {
      current = false
      window.clearTimeout(timer)
    }
  }, [answered, urls])

  return { slides, ready: opened || (sliders !== undefined && slides.every((slide) => loadedUrls.has(slide.image_url))) }
}
