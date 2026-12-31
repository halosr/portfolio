/** Small bridge between the DOM (React) and the 3D scene, which lives outside React. */
export type LayoutName = 'dashboard' | 'storefront' | 'chat' | 'profile'

export const bus = {
  layout: 'dashboard' as LayoutName,
  role: 2,
  skill: -1,
  person: 0,
  /** Bumped on every change so the scene knows to rebuild its targets. */
  version: 0,
}

export function setBus(patch: Partial<Omit<typeof bus, 'version'>>) {
  Object.assign(bus, patch)
  bus.version++
}
