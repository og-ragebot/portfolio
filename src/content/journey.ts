/**
 * The learning journey on the homepage — from the first editor through
 * robotics and competitions to deployment workflows. The detailed,
 * year-by-year achievements timeline lives separately in src/content/timeline.ts.
 */

export type JourneyState = 'explored' | 'current'

export interface JourneyStep {
  step: string
  title: string
  body: string
  tags: string[]
  state: JourneyState
}

export const journey: JourneyStep[] = [
  {
    step: '01',
    title: 'Exploring programming',
    body: 'The first step was curiosity — opening an editor, breaking things, and learning that a computer does exactly what you tell it to, which is both the frustration and the appeal.',
    tags: ['Curiosity', 'Fundamentals'],
    state: 'explored',
  },
  {
    step: '02',
    title: 'Learning Python',
    body: 'Python became the language I think in. Writing small programs turned abstract ideas into something that could actually run, and made problem solving feel like a craft.',
    tags: ['Python', 'Logic'],
    state: 'explored',
  },
  {
    step: '03',
    title: 'Learning HTML and CSS',
    body: 'Moving from the terminal to the browser changed how I saw my work. Structure, spacing and type are decisions, not decoration — that realisation still shapes everything I build.',
    tags: ['HTML', 'CSS', 'Interface'],
    state: 'explored',
  },
  {
    step: '04',
    title: 'Working with SQL and MySQL',
    body: 'Databases were the missing half of the picture: how an application keeps state, relates records, and stays consistent as it grows.',
    tags: ['SQL', 'MySQL'],
    state: 'explored',
  },
  {
    step: '05',
    title: 'Robotics and hardware',
    body: 'Sensors, motors and a controller that has to behave in the real world, not just on screen. Arduino Uno and Mega for the chassis and arm, an ESP32 for the control link — the first time a bug could be a loose wire.',
    tags: ['Arduino', 'ESP32', 'Robotics'],
    state: 'explored',
  },
  {
    step: '06',
    title: 'Competing',
    body: 'Inter-School AI Contest wins in 2023 and 2024, a junior hackathon first prize, a CISCE robotics zonal round, a science exhibition and then the CBSE national round with a Certificate of Merit. Every one of them taught me to explain the build, not just make it.',
    tags: ['Hackathon', 'CBSE', 'Presenting'],
    state: 'explored',
  },
  {
    step: '07',
    title: 'Building RAJMAHAL',
    body: 'The first project where all of it had to work at once — Python, the web layer and a relational database — wrapped in a visual direction borrowed from Udaipur.',
    tags: ['Python', 'MySQL', 'Design'],
    state: 'current',
  },
  {
    step: '08',
    title: 'Exploring GitHub',
    body: 'Learning to publish work properly: commits that mean something, repositories that someone else can open, and a history that shows the process honestly.',
    tags: ['Git', 'GitHub'],
    state: 'current',
  },
  {
    step: '09',
    title: 'Learning deployment workflows',
    body: 'The last mile is the part most people skip. Understanding how a project actually reaches the internet — builds, environments and previews — is where I am now.',
    tags: ['Vercel', 'Deployment'],
    state: 'current',
  },
]
