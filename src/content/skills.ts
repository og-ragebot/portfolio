export interface Skill {
  name: string
  note: string
}

export interface SkillGroup {
  title: string
  caption: string
  glyph: string
  accent: 'cyan' | 'lavender' | 'mint' | 'amber'
  items: Skill[]
}

/**
 * Only technologies Krishna has actually worked with are listed here.
 * No proficiency percentages — those are meaningless without measurement.
 */
export const skillGroups: SkillGroup[] = [
  {
    title: 'Languages',
    caption: 'Where the thinking happens',
    glyph: '{}',
    accent: 'cyan',
    items: [
      { name: 'Python', note: 'Application logic, scripting, problem solving' },
      { name: 'Java', note: 'Object-oriented programming and class-based design' },
      { name: 'JavaScript', note: 'Interaction and behaviour in the browser' },
      { name: 'C++', note: 'Core language, memory and problem solving' },
      { name: 'SQL', note: 'Querying, joins and relational thinking' },
    ],
  },
  {
    title: 'The Web',
    caption: 'How it looks and behaves',
    glyph: '</>',
    accent: 'lavender',
    items: [
      { name: 'HTML', note: 'Semantic structure and accessible markup' },
      { name: 'CSS', note: 'Layout, typography and visual systems' },
    ],
  },
  {
    title: 'Data',
    caption: 'How it remembers',
    glyph: '▤',
    accent: 'mint',
    items: [
      { name: 'MySQL', note: 'Relational databases for real projects' },
      { name: 'Firebase', note: 'Cloud data and realtime experiments' },
      { name: 'Supabase', note: 'Postgres-backed backend for web projects' },
    ],
  },
  {
    title: 'Workflow',
    caption: 'How it ships',
    glyph: '↗',
    accent: 'amber',
    items: [
      { name: 'Git', note: 'Version control, branching and history' },
      { name: 'GitHub', note: 'Repositories, collaboration, publishing code' },
      { name: 'Vercel', note: 'Deployment workflows for web projects' },
    ],
  },
]

export const toolkit = skillGroups.flatMap((group) => group.items.map((item) => item.name))
