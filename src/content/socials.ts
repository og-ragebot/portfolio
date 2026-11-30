export interface SocialLink {
  label: string
  handle: string
  href: string
  icon: 'github' | 'linkedin' | 'repo'
  primary?: boolean
}

export const socials: SocialLink[] = [
  {
    label: 'GitHub',
    handle: '@og-ragebot',
    href: 'https://github.com/og-ragebot',
    icon: 'github',
    primary: true,
  },
  {
    label: 'LinkedIn',
    handle: 'Krishna Naithani',
    href: 'https://www.linkedin.com/in/krishna-naithani-966376443/',
    icon: 'linkedin',
    primary: true,
  },
]

export const repositories = {
  rajmahal: 'https://github.com/og-ragebot/Rajmahal.git',
  portfolio: 'https://github.com/og-ragebot/krishna-nathani-portfolio',
} as const
