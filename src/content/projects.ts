import { repositories } from './socials'

export interface ProjectMetric {
  label: string
  value: string
}

export interface Project {
  slug: string
  title: string
  subtitle: string
  year: string
  kind: string
  summary: string
  description: string
  stack: string[]
  repo?: string
  featured: boolean
  /** Honest status: what exists today, in the author's own terms. */
  status: string
  palette: { name: string; hex: string }[]
  caseStudy: {
    overview: string[]
    focus: { title: string; body: string }[]
    next: string
  }
}

export const projects: Project[] = [
  {
    slug: 'rajmahal',
    title: 'RAJMAHAL',
    subtitle: 'Luxury hotel management system',
    year: '2025 — present',
    kind: 'Full-stack coursework project',
    summary:
      'A luxury hotel management system inspired by ancient Western Indian and Udaipur architecture.',
    description:
      'RAJMAHAL is a hotel management system built around the atmosphere of Udaipur — courtyards, arches and royal palettes — rather than the clinical look most management software settles for.',
    stack: ['Python', 'HTML', 'CSS', 'SQL', 'MySQL'],
    repo: repositories.rajmahal,
    featured: true,
    status: 'A student-built project, shared publicly through its repository.',
    palette: [
      { name: 'Royal Red', hex: '#7A1F2B' },
      { name: 'Rose Gold', hex: '#C9917E' },
      { name: 'Beige', hex: '#D9C7A7' },
      { name: 'Cream', hex: '#F4EDE1' },
    ],
    caseStudy: {
      overview: [
        'RAJMAHAL began with a simple observation: the software that runs a hotel is usually the least hospitable thing in the building. I wanted to build the opposite — a management system whose interface carries the same sense of place as the hotels it describes.',
        'The visual language borrows from the palaces and havelis of Udaipur: deep royal red, rose gold detailing, warm beige surfaces and cream space. The palette is applied to the interface rather than layered on top of it, so screens feel composed instead of decorated.',
        'Technically the project ties together the full stack I have been learning — Python for application logic, HTML and CSS for the interface, and SQL with MySQL for the data layer.',
      ],
      focus: [
        {
          title: 'Application logic',
          body: 'Python drives the system, structuring hotel records and the operations around them into something maintainable rather than a single script.',
        },
        {
          title: 'Data modelling',
          body: 'SQL and MySQL hold the relational model — the part of the project that taught me the most about how software actually remembers.',
        },
        {
          title: 'Interface craft',
          body: 'HTML and CSS carry the architectural direction: arches, generous space, and a palette chosen from Rajasthani interiors.',
        },
        {
          title: 'Design direction',
          body: 'A deliberate rejection of the generic admin dashboard in favour of something that feels like it belongs to the building.',
        },
      ],
      next:
        'The repository is the honest record of the project while it is still being built. Module breakdowns and screenshots will be published here as they are finished — nothing is listed before it exists.',
    },
  },
]

export const bySlug = (slug: string) => projects.find((project) => project.slug === slug)
