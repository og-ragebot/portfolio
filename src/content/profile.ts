/**
 * Single source of truth for personal information.
 * Only facts supplied by Krishna live here — nothing invented.
 */
export const profile = {
  name: 'Krishna Naithani',
  firstName: 'Krishna',
  monogram: 'KN',
  role: 'Student Developer',
  designation: 'Developer. Creator. Problem Solver.',
  tagline: 'Building ideas into experiences, one line of code at a time.',
  rotating: [
    'Student Developer',
    'Python Programmer',
    'Web Developer',
    'Creative Builder',
    'Technology Enthusiast',
  ],
  intro:
    "I'm Krishna Naithani, a student developer who enjoys transforming ideas into functional digital experiences. I love experimenting with code, building practical projects, and continuously improving my understanding of technology.",
  about: {
    heading: 'Beyond the Code',
    lede: "I'm Krishna Naithani, a student developer from Dehradun who turns ideas into working things — sometimes in a browser, sometimes on a chassis with wheels and a servo arm.",
    paragraphs: [
      'Most of what I know has come from opening an editor and trying things until they work. Python is where I feel most at home — writing logic, shaping data, and turning a rough idea into something that runs. From there I moved outward into the web, learning how structure, style and behaviour fit together, and into SQL and MySQL to understand how an application remembers what it is told.',
      'Robotics is what pulled me off the screen. At St. Jude’s School I built an AI home automation system for the Inter-School Artificial Intelligence Contest — facial recognition at the door, a voice-command assistant, and devices that switch themselves — which took Standing 1 in 2023. A year later the same contest went to a fire-detection truck: sensors on the front find the flame, the chassis drives itself toward it, and an onboard pump puts it out. Standing I again. In between I built a mobile robot arm from scratch on Arduino Uno and Mega with an ESP32 control link for CISCE’s IRC championship, where our team placed sixth of fifty at the North Region zonal round in Lucknow — one position short of the five that went through.',
      'Competing taught me the part school does not: how to explain a build to a judge in five minutes. With a team I took 1st Prize and ₹25,000 at Uttaranchal University’s Junior Hackathon for “Dehradun: Smart City” — a working scale model of a connected city with solar street lighting, LiDAR and rain sensors, EV wireless charging and a traffic-forecasting platform called DoonConnekt. At DAV Public School’s SAMIDHA exhibition I placed 2nd in Class XI with a presentation on the full life cycle of a battery. Then came the project that travelled furthest: turbines mounted in the dead space of a traffic junction, harvesting the wind that passing vehicles push through it — an Archimedes screw turbine paired with a Harmony turbine, chosen for how each behaves in low, turbulent gusts. It won the CBSE regional round against roughly 300 schools in Dehradun, and earned a Certificate of Merit at the national round in Delhi — a top-five finish nationally.',
      'RAJMAHAL is the project that pulled the software side together: a luxury hotel management system shaped by the architecture of Udaipur and western India — royal reds, rose gold, beige and cream. Building it has meant thinking about data models, interface decisions and the small details that make software feel considered rather than assembled.',
      'I am still early in this journey, and that is the part I like. Every project — a robot, a turbine, a hotel system — is a chance to learn a technique I did not know yesterday, to write something cleaner than last time, and to get a little closer to the developer I want to be.',
    ],
  },
  availability: 'Open to learning, collaborating and building.',
  /** Add your email address to enable mailto delivery from the contact form. */
  email: '',
  /** Optional: add a hosted résumé URL. Leave empty until one is published. */
  resumeUrl: '',
} as const

export type Profile = typeof profile
