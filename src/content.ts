/** Everything the site says. Edit this file to update the copy. */

export const profile = {
  name: 'Subhakanta Roul',
  email: 'info.subha.r@gmail.com',
  location: 'Bangalore, India',
  links: [
    { label: 'GitHub', href: 'https://github.com/halosr' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/subhakanta-roul' },
    { label: 'Stack Overflow', href: 'https://stackoverflow.com/users/11253118/hellosr' },
    { label: 'HackerRank', href: 'https://www.hackerrank.com/hellosr' },
    { label: 'X', href: 'https://x.com/hellosr_' },
  ],
}

export const nav = [
  { label: 'Impact', href: '#impact' },
  { label: 'Experience', href: '#experience' },
  { label: 'Work', href: '#work' },
  { label: 'Skills', href: '#skills' },
  { label: 'People', href: '#people' },
  { label: 'Contact', href: '#contact' },
]

export const results = [
  { value: '100%', label: 'on-time delivery on that platform, with zero failed releases' },
  { value: '73%', label: 'better data tracking after integrating Gigya, Google Analytics, Treasure Data and MuleSoft' },
  { value: '75%', label: 'shorter deployments for a loyalty site on AEM Cloud and its React back office' },
  { value: '50%', label: 'less team workload, at best, using custom AI agents I built in Kiro' },
]

/** Oldest first, so the index matches the step in the 3D staircase. */
export const roles = [
  {
    title: 'Application Development Associate',
    dates: 'June 2021 to August 2022',
    place: 'Accenture, Bangalore',
    points: [
      'Delivered a new website in two months with React and AEM. It brought in 100K consumers in its first year.',
      'Turned it into a multi-brand platform and added two more brands with half the implementation effort.',
      'Ranked in the top 10% in my first year.',
    ],
  },
  {
    title: 'Custom Software Engineering Analyst',
    dates: 'September 2022 to May 2025',
    place: 'Accenture, Bangalore',
    points: [
      'Delivered the 15-market consumer platform and earned two performance awards for it.',
      'Built a loyalty website and a separate back-office app with single sign-on, which halved admin setup.',
      'Tuned frontend performance and met WCAG AA, checked with axe and WAVE.',
    ],
  },
  {
    title: 'Custom Software Engineering Senior Analyst',
    dates: 'June 2025 to now',
    place: 'Accenture, Bhubaneswar',
    points: [
      'Lead five engineers shipping React and TypeScript features, with 90%+ on-time delivery.',
      'Drive a proof of concept where a chatbot conversation generates the interface around it.',
      'Built project management and developer agents in Kiro, connected to Atlassian and Figma through MCP.',
      'Shape frontend architecture, review code and mentor, which made delivery 30% more efficient.',
    ],
  },
]

export const recognition = [
  { title: 'Accenture ACE Award', detail: 'Company-wide award for extraordinary contributions, November 2026' },
  { title: 'Two performance awards', detail: 'For quality and client satisfaction, June and October 2024' },
  { title: 'Two promotions in four years', detail: 'September 2022 and June 2025' },
  { title: 'B.Tech, Computer Science', detail: 'Biju Patnaik University of Technology, 2017 to 2021' },
]

export const featured = {
  title: 'Jiraffe',
  summary:
    'Planning poker for agile teams. Share a room link, everyone picks a card, and votes stay hidden until the room owner reveals them.',
  points: [
    'Live voting rounds over Socket.IO',
    'A dashboard of rooms, stories and saved estimates',
    'Component, API and socket tests in CI on every pull request',
  ],
  stack: 'React, TypeScript, Redux Toolkit, Material UI, Express, TypeORM, PostgreSQL',
  href: 'https://github.com/halosr/jiraffe',
}

/** `art` is a 10 by 10 pixel drawing: . empty, a to d are palette colours. */
export const projects = [
  {
    title: 'Inventory management',
    summary: 'Track products and stock in a React app backed by a Python API.',
    stack: 'React, TypeScript, Redux, FastAPI, PostgreSQL',
    links: [{ label: 'Code', href: 'https://github.com/halosr/inventory-management' }],
    tone: 'blue',
    art: ['..........', '.aaaabbaaa', '.aaaabbaaa', '.cccccccc.', '.caaabbac.', '.caaabbac.', '.caaaaaac.', '.caddddac.', '.caaaaaac.', '.cccccccc.'],
  },
  {
    title: 'Pizzeria',
    summary: 'Order a pizza or build your own, then follow your orders from a dashboard.',
    stack: 'React, Redux, Node.js, Express, MongoDB, JWT',
    links: [
      { label: 'Client code', href: 'https://github.com/halosr/pizzeria-client' },
      { label: 'Server code', href: 'https://github.com/halosr/pizzeria-server' },
    ],
    tone: 'tangerine',
    art: ['cccccccccc', 'cccccccccc', '.aaaaaaaa.', '.abbaaaaa.', '..bbaaba..', '..aaabba..', '...aaba...', '...abaa...', '....aa....', '....aa....'],
  },
  {
    title: 'Custom Castle',
    summary: 'A house rental portal where tenants search for homes. First built in PHP, then rebuilt on the MERN stack.',
    stack: 'React, Node.js, Express, MongoDB',
    links: [{ label: 'Code', href: 'https://github.com/halosr/hrms-mern' }],
    tone: 'pink',
    art: ['....bb..c.', '...bbbb.c.', '..bbbbbbc.', '.bbbbbbbb.', 'bbbbbbbbbb', '.aaaaaaaa.', '.addaacca.', '.addaacca.', '.aaaaacca.', '.aaaaacca.'],
  },
] as const

/** One tower per group and one layer per skill in the 3D scene. */
export const skills = [
  { group: 'Languages', items: ['JavaScript', 'TypeScript', 'HTML5', 'CSS and SCSS', 'Python'] },
  {
    group: 'Frontend',
    items: ['React', 'Redux', 'Next.js (working knowledge)', 'Material UI', 'Tailwind CSS', 'Storybook', 'Responsive design'],
  },
  {
    group: 'Quality',
    items: ['Web performance', 'WCAG AA accessibility', 'axe and WAVE', 'Unit and integration tests', 'Cross-browser support'],
  },
  {
    group: 'Platforms and tools',
    items: ['AWS Amplify', 'AWS CloudFront', 'Adobe Experience Manager', 'Node.js', 'Express', 'REST APIs', 'CI/CD', 'Git', 'Jira and Confluence', 'Kiro AI IDE', 'Atlassian MCP', 'Figma MCP', 'Google Analytics', 'Agile and Scrum'],
  },
]

export type Person = { name: string; relation: string; linkedin: string; photo: string; quote: string[] }

/**
 * Leave anything unknown as an empty string. Photos go in public/people, for example
 * '/people/pratiksha.jpg'; square crops of the face work best.
 * Quotes are the person's own words. Someone without a quote shows only on the dev server.
 */
const everyone: Person[] = [
  {
    name: 'Pratiksha Pate',
    relation: 'Frontend lead, worked together for 3.5 years',
    linkedin: 'https://www.linkedin.com/in/pratikshapate/',
    photo: '/people/pratiksha.jpg',
    quote: [
      'I had the opportunity to work with Subhakanta for about 3.5 years. Although he joined as a junior member, he consistently showed strong curiosity, eagerness to learn, and quickly built solid knowledge in his work. He is highly accountable and takes full ownership of his responsibilities, often becoming the go-to person in the team for support and guidance.',
      'Subhakanta also demonstrates good leadership qualities by proactively helping teammates and ensuring smooth collaboration. His clear communication and positive attitude make him a dependable and valuable team member.',
    ],
  },
  {
    name: 'Ayushi Rana',
    relation: 'Frontend developer, worked together for 1 year',
    linkedin: 'https://www.linkedin.com/in/ayushi-rana-3043651ab/',
    photo: '/people/ayushi.jpg',
    quote: [
      'Working with you is one of my positive experience. You bring great clarity to discussions and handle responsibilities with maturity and ownership. I really appreciate how dependable you are — whenever a task is assigned to you, there’s full confidence that it will be completed properly and on time.',
      'Professionally, one of your strongest qualities is your problem-solving approach. You stay calm under pressure, think logically, and focus on solutions instead of issues. You’re also a supportive teammate who is always willing to help and share knowledge, which makes collaboration easy and comfortable.',
      'Keep growing — you’re doing really well! 🌟',
    ],
  },
  {
    // Shortened from a longer note, using Baba's own sentences.
    name: 'Mohammad Baba',
    relation: 'AEM developer on the same project, worked together for 3 years',
    linkedin: 'https://www.linkedin.com/in/mohammad-baba-79b9bb430/',
    photo: '/people/baba.jpg',
    quote: [
      'Subha played a big part in helping me understand the project early on. Before telling you the answer, he would ask questions and make you think through it yourself. It trained me to pause and analyze a problem properly before reaching out to someone.',
      'The first time a production deployment I was handling failed, late in the evening, Subha stepped right in and stayed with it until we resolved the issue.',
      'To me, Subha is like an institution on this project. The team benefits not just from how reliably he delivers, but from how much sharper he makes the people working around him.',
    ],
  },
  {
    name: 'Sravani',
    relation: 'AEM lead, worked together for 2.5 years',
    linkedin: '',
    photo: '/people/avatar-glasses.svg',
    quote: [
      'I was Subhakanta’s team lead. He took ownership early, asked good questions and delivered what he committed to. I could hand him work and trust it would be done well. It’s been great to see him go on to lead a team himself.',
    ],
  },
]

export const people = everyone.filter(({ quote }) => quote.length > 0 || import.meta.env.DEV)
