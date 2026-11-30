import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import { socials } from '@/content/socials'
import { skillGroups } from '@/content/skills'
import { journey } from '@/content/journey'

export type Tone = 'text' | 'muted' | 'cyan' | 'lavender' | 'mint' | 'amber' | 'error'

export interface TermLine {
  text: string
  tone?: Tone
}

export interface CommandResult {
  lines?: TermLine[]
  clear?: boolean
  effect?: 'toggle-theme'
}

export const commandNames = [
  'help',
  'about',
  'projects',
  'skills',
  'rajmahal',
  'github',
  'linkedin',
  'contact',
  'resume',
  'theme',
  'clear',
] as const

export const COMMANDS: { name: string; description: string }[] = [
  { name: 'help', description: 'List the available commands' },
  { name: 'about', description: 'A short introduction' },
  { name: 'projects', description: 'What I have built' },
  { name: 'skills', description: 'My digital toolkit' },
  { name: 'rajmahal', description: 'Featured project details' },
  { name: 'github', description: 'Open my GitHub profile' },
  { name: 'linkedin', description: 'Open my LinkedIn profile' },
  { name: 'contact', description: 'How to get in touch' },
  { name: 'resume', description: 'Résumé availability' },
  { name: 'theme', description: 'Switch between dark and light' },
  { name: 'clear', description: 'Clear the terminal' },
]

const rajmahal = projects[0]

export function runCommand(raw: string): CommandResult {
  const input = raw.trim().toLowerCase()

  if (!input) return {}

  switch (input) {
    case 'help':
      return {
        lines: [
          { text: 'Available commands', tone: 'cyan' },
          ...COMMANDS.map((command) => ({
            text: `  ${command.name.padEnd(12)}${command.description}`,
            tone: 'muted' as Tone,
          })),
          { text: 'Tip: ↑ / ↓ walks through your command history.', tone: 'muted' },
        ],
      }

    case 'about':
      return {
        lines: [
          { text: profile.name, tone: 'cyan' },
          { text: profile.designation, tone: 'lavender' },
          { text: '' },
          { text: profile.intro },
        ],
      }

    case 'projects':
      return {
        lines: [
          { text: 'Projects', tone: 'cyan' },
          ...projects.map((project) => ({
            text: `  ${project.title} — ${project.subtitle} [${project.stack.join(', ')}]`,
            tone: 'mint' as Tone,
          })),
          { text: 'Run `rajmahal` for the featured case study.', tone: 'muted' },
        ],
      }

    case 'skills':
      return {
        lines: [
          { text: 'Toolkit', tone: 'cyan' },
          ...skillGroups.flatMap((group) => [
            { text: `  ${group.title}`, tone: 'lavender' as Tone },
            { text: `    ${group.items.map((item) => item.name).join(' · ')}`, tone: 'text' as Tone },
          ]),
        ],
      }

    case 'rajmahal':
      return {
        lines: [
          { text: rajmahal.title, tone: 'amber' },
          { text: rajmahal.subtitle, tone: 'lavender' },
          { text: '' },
          { text: rajmahal.summary },
          { text: '' },
          { text: `stack  ${rajmahal.stack.join(' · ')}`, tone: 'mint' },
          { text: `repo   ${rajmahal.repo}`, tone: 'cyan' },
          { text: 'Open the case study from the Projects section.', tone: 'muted' },
        ],
      }

    case 'github':
      return {
        lines: [
          { text: `Opening ${socials[0].href}`, tone: 'cyan' },
          { text: `Handle: ${socials[0].handle}`, tone: 'muted' },
        ],
      }

    case 'linkedin':
      return {
        lines: [
          { text: `Opening ${socials[1].href}`, tone: 'cyan' },
          { text: `Profile: ${socials[1].handle}`, tone: 'muted' },
        ],
      }

    case 'contact':
      return {
        lines: [
          { text: 'Let’s build something.', tone: 'cyan' },
          { text: profile.email ? `email  ${profile.email}` : 'email  not published yet — use the form below.', tone: 'text' },
          { text: 'The contact form validates your message before anything is sent.', tone: 'muted' },
        ],
      }

    case 'resume':
      return {
        lines: [
          { text: 'No résumé is published yet.', tone: 'amber' },
          { text: 'When one exists it will be linked here — nothing is linked before it is real.', tone: 'muted' },
        ],
      }

    case 'theme':
      return { effect: 'toggle-theme', lines: [{ text: 'Switching theme…', tone: 'lavender' }] }

    case 'clear':
      return { clear: true }

    case 'journey':
      return {
        lines: journey.map((milestone) => ({
          text: `${milestone.step}  ${milestone.title}`,
          tone: 'mint' as Tone,
        })),
      }

    case 'ls':
      return {
        lines: [{ text: 'about  projects  skills  journey  contact  rajmahal/', tone: 'muted' }],
      }

    case 'whoami':
      return { lines: [{ text: `${profile.name.toLowerCase().replace(/\s+/g, '-')} — ${profile.role.toLowerCase()}`, tone: 'cyan' }] }

    default:
      return {
        lines: [
          { text: `command not found: ${input}`, tone: 'error' },
          { text: 'Type `help` to see what is available.', tone: 'muted' },
        ],
      }
  }
}

export const PROMPT = 'krishna@portfolio ~ %'
