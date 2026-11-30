export interface Achievement {
  title: string
  detail: string
  category: 'Academic' | 'Programming' | 'Project' | 'Competition' | 'Certification'
  /** Only set to true once the milestone is genuine and verified. */
  published: boolean
  date?: string
  link?: string
}

/**
 * Nothing is listed here until it is genuine and verified, so the public
 * section stays honest. Add an entry and set `published: true` to show it.
 */
export const achievements: Achievement[] = []

export const publishedAchievements = achievements.filter((entry) => entry.published)
