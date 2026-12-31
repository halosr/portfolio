import { useEffect, useEffectEvent, type RefObject } from 'react'

/** Calls back with the `data-index` of whichever child crosses the middle of the screen. */
export function useActiveItem(list: RefObject<HTMLElement | null>, onActive: (index: number) => void) {
  const notify = useEffectEvent(onActive)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries)
          if (isIntersecting) notify(Number((target as HTMLElement).dataset.index))
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    for (const item of list.current!.children) observer.observe(item)
    return () => observer.disconnect()
  }, [list])
}
