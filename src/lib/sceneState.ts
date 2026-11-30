/** Mutable bridge between DOM scroll/pointer events and the 3D scene. */
export const sceneState = {
  /** 0 = hero establishing shot, 1 = pressed against the monitor. */
  heroProgress: 0,
  /** 0 = resting wide shot used by the contact return. */
  contactProgress: 0,
  pointerX: 0,
  pointerY: 0,
  reducedMotion: false,
}

export type SceneMode = 'hero' | 'contact'
