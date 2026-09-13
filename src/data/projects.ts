// Central project data. Every project fact on the site is read from here — edit this file, not components.
//
// FACT RULES: nothing below may be invented. Missing information stays empty and renders as a
// placeholder in development (`npm run dev`) and is hidden in production builds.
//   links.*          → add a URL to show its button; missing links render nothing
//   assets.*         → drop files in public/assets/<id>/ and list them; the Assets section shows only what is listed
//   outcome/lessons  → project-specific; [ADD OUTCOME] / [ADD LESSONS] shows in dev when empty

export type ProjectId =
  | 'sanketha'
  | 'the-dot'
  | 'housemax'
  | 'nest'
  | 'seed'
  | 'cropdesk-marketing'
  | 'aqua-nest'
  | 'revavote'

export type Priority = 'FLAGSHIP' | 'MAJOR' | 'EXPERIMENTAL' | 'PRODUCT'

export interface Asset {
  src: string
  alt: string
  caption?: string
  poster?: string
}

export interface Project {
  id: ProjectId
  chapter: { number: string; name: string }
  title: string
  shortTitle: string
  category: string
  company?: string
  builtAtCropNow: boolean
  type: 'Team Project' | 'Team / Product Work'
  priority: Priority
  tagline: string
  description: string
  longDescription?: string
  problem: string
  approach: string
  /** PRODUCT VIEW — what it does and why it matters. */
  productView: string
  contribution: { role: string; areas: string[]; summary?: string }
  technologies: string[]
  workflow: string[]
  /** ENGINEERING VIEW — system flow, in order. */
  architecture: string[]
  /** Documented facts only. */
  metrics: { value: string; label: string }[]
  extra?: { label: string; items: string[] }[]
  visualConcept: string
  /** What the interaction teaches the visitor. */
  interaction: string
  outcome?: string
  lessons?: string
  links: { live?: string; github?: string; demo?: string; caseStudy?: string }
  assets: { screenshots: Asset[]; videos: Asset[]; models: string[]; diagrams: string[] }
  /** Accent used by this project's scenes and transition motif. */
  accent: string
  transition: 'rings' | 'rows' | 'dive' | 'room' | 'packet' | 'people' | 'editorial' | 'ballot'
  /** Used by the constellation. */
  tags: string[]
}

const UI_NOTE = 'Interface screenshot. Figures visible in the UI are interface / demo data, not portfolio claims.'

export const projects: Project[] = [
  {
    id: 'sanketha',
    chapter: { number: '01', name: 'SIGNAL' },
    title: 'Sanketha',
    shortTitle: 'SANKETHA',
    category: 'Embedded / IoT / Communication',
    builtAtCropNow: false,
    type: 'Team Project',
    priority: 'EXPERIMENTAL',
    tagline: "Communication when the internet isn't there.",
    description:
      'Sanketha is a distributed offline communication system using ESP32 nodes and LoRa communication.',
    problem: "When internet or network infrastructure isn't available, ordinary messaging stops working.",
    approach:
      'Distribute ESP32 nodes that talk to each other over LoRa, so a message can travel node to node — and take another path when one node is unavailable.',
    productView: 'Send a message across a network of small radio nodes, without depending on the internet.',
    contribution: { role: 'Embedded Systems & IoT Developer', areas: ['Systems', 'Full-Stack'] },
    technologies: ['ESP32', 'LoRa', 'Embedded C'],
    workflow: ['COMPOSE', 'SEND', 'RELAY', 'REROUTE', 'DELIVER'],
    architecture: ['NODE A · ESP32', 'LoRa LINK', 'RELAY NODE · ESP32', 'LoRa LINK', 'DESTINATION · ESP32'],
    metrics: [
      { value: 'OFFLINE', label: 'No internet dependency' },
      { value: '≈2 km', label: 'Communication range' },
      { value: '<5%', label: 'Packet loss (reduced below)' }
    ],
    visualConcept: 'An electromagnetic network of nodes. A packet travels; a node fails; the route adapts.',
    interaction: 'Packet routing teaches distributed communication.',
    outcome:
      'Successfully developed a two-way LoRa-based Morse communication system using ESP32, enabling long-range wireless communication without internet or cellular networks.',
    lessons:
      'Learned how to integrate ESP32 and LoRa for reliable two-way wireless communication, while improving my skills in embedded programming, problem-solving, and hardware integration.',
    links: {},
    assets: {
      screenshots: [],
      videos: [
        {
          src: '/assets/sanketha/testing.mp4',
          poster: '/assets/sanketha/testing-poster.webp',
          alt: 'Sanketha hardware testing footage',
          caption: 'Testing footage.',
        },
      ],
      models: [],
      diagrams: [],
    },
    accent: '#5E9EA0',
    transition: 'packet',
    tags: ['IoT', 'Embedded'],
  },
  {
    id: 'the-dot',
    chapter: { number: '02', name: 'KNOWLEDGE' },
    title: 'The Dot',
    shortTitle: 'THE DOT',
    category: 'EdTech / Full-Stack / Interaction',
    company: 'CropNow',
    builtAtCropNow: true,
    type: 'Team Project',
    priority: 'EXPERIMENTAL',
    tagline: 'Turning experience into accessible knowledge.',
    description:
      'The Dot is an educational platform connecting learners with founders, CEOs, mentors and professionals through online sessions focused on design, innovation and practical knowledge.',
    problem: 'Practical experience lives with founders, CEOs, mentors and professionals — it is hard for learners to reach directly.',
    approach: 'Build a platform around online sessions, so each session becomes a connection between someone with experience and someone learning.',
    productView: 'Learners join online sessions with founders, CEOs, mentors and professionals.',
    contribution: {
      role: 'Full-Stack Developer',
      areas: ['Marketing site', 'User dashboard'],
      summary: 'Developed the marketing site and the user dashboard.',
    },
    technologies: ['MongoDB', 'Express', 'React', 'Node.js', 'Vite', 'Tailwind CSS', 'GSAP'],
    workflow: ['EXPERIENCE', 'SESSION', 'CONNECTION', 'KNOWLEDGE'],
    architecture: ['REACT + VITE CLIENT', 'EXPRESS API', 'NODE.JS', 'MONGODB'],
    metrics: [],
    visualConcept: 'A network of human nodes that evolves into a learning platform.',
    interaction: 'The human network teaches knowledge connections.',
    outcome:
      'Built a MERN-stack learning platform with a Vite, Tailwind CSS and GSAP front end, giving learners one place to discover and join online sessions with founders, CEOs, mentors and professionals.',
    lessons:
      'Learned to build a full MERN application end to end — designing Express APIs and MongoDB data models, and using GSAP to create interactions that make a learning platform feel human rather than like a typical dashboard.',
    links: {},
    assets: {
      screenshots: [{ src: '/assets/the-dot/home.webp', alt: 'The Dot platform home page', caption: UI_NOTE }],
      videos: [],
      models: [],
      diagrams: [],
    },
    accent: '#C8452C',
    transition: 'people',
    tags: ['UX / Product', 'Full-Stack'],
  },
  {
    id: 'housemax',
    chapter: { number: '03', name: 'INTELLIGENCE' },
    title: 'Housemax',
    shortTitle: 'HOUSEMAX',
    category: 'AI / Full-Stack / Product',
    builtAtCropNow: false,
    type: 'Team Project',
    priority: 'MAJOR',
    tagline: 'AI that turns a room into a design problem.',
    description: 'Housemax is an AI-powered interior design platform for personalized interior layout recommendations.',
    problem: "A preference like “calm” or “modern” is easy to say and hard to turn into an actual layout.",
    approach: 'Treat the room as a design problem: interpret a natural-language preference with AI and return personalized layout recommendations.',
    productView: 'Describe the room you want; get personalized interior layout recommendations.',
    contribution: {
      role: 'Full-Stack Developer',
      areas: ['Frontend', 'Backend architecture', 'Data models', 'API design', 'AI integration'],
      summary: 'Contributed across frontend, backend architecture, data models, API design and AI integration.',
    },
    technologies: ['Next.js', 'Python', 'Supabase', 'OpenAI API'],
    workflow: ['EMPTY ROOM', 'PREFERENCE', 'INTERPRETING', 'AI', 'FINAL DESIGN'],
    architecture: ['NEXT.JS INTERFACE', 'PYTHON BACKEND', 'OPENAI API', 'SUPABASE', 'LAYOUT RECOMMENDATION'],
    metrics: [],
    visualConcept: 'An empty room physically rearranges itself as a preference is interpreted.',
    interaction: 'Room transformation teaches AI-assisted design.',
    outcome:
      'Built and deployed an AI-powered interior design platform that turns a person\'s room preferences into personalized layout recommendations, combining a Next.js interface, a Python backend, Supabase and the OpenAI API.',
    lessons:
      'Learned how to integrate a large language model into a real product — structuring prompts and API responses, designing data models in Supabase, and connecting a Next.js frontend to a Python backend so AI output becomes a usable design experience.',
    links: { live: 'https://house-max-mu.vercel.app/' },
    assets: {
      screenshots: [{ src: '/assets/housemax/home.webp', alt: 'Housemax home page', caption: UI_NOTE }],
      videos: [],
      models: [],
      diagrams: [],
    },
    accent: '#C9774F',
    transition: 'room',
    tags: ['AI / ML', 'Full-Stack', 'UX / Product'],
  },
  {
    id: 'nest',
    chapter: { number: '04', name: 'FARM SYSTEMS' },
    title: 'NEST × CropDesk',
    shortTitle: 'NEST',
    category: 'IoT / Agriculture / Full-Stack',
    company: 'CropNow',
    builtAtCropNow: true,
    type: 'Team Project',
    priority: 'FLAGSHIP',
    tagline: 'Turning a physical farm into a living data system.',
    description:
      'NEST is a smart farm sensing system connected to the CropDesk platform. Field data collected from the device is transformed into monitoring, analytics, alerts and decision-support information for users.',
    problem: 'What happens in a field changes continuously, but most of it is invisible unless someone is there to observe it.',
    approach:
      'Put a sensing device in the field, move its readings to the cloud, and let CropDesk translate those signals into monitoring, analytics, alerts and decision support.',
    productView: 'Monitor the field and understand changing crop conditions.',
    contribution: {
      role: 'Full-Stack Developer',
      areas: ['CropDesk dashboard', 'Hardware-software integration', 'Device registration', 'Monitoring workflows', 'Customer-facing product experience'],
      summary:
        'Contributed to the CropDesk dashboard, hardware-software integration, device registration, monitoring workflows and the customer-facing product experience.',
    },
    technologies: ['Django', 'FastAPI', 'PostgreSQL', 'AWS', 'Docker', 'IoT', 'AI/ML'],
    workflow: ['FIELD', 'NEST', 'SIGNALS', 'CLOUD', 'CROPDESK', 'DECISION'],
    architecture: ['NEST', 'AWS', 'API', 'DATABASE', 'AI', 'DASHBOARD'],
    metrics: [
      { value: '14', label: 'Parameters' },
      { value: '4', label: 'Physical domains' },
    ],
    visualConcept: 'Camera moves from the farm into the NEST device; signals travel to the cloud and resolve into the dashboard.',
    interaction: 'Sensor signals teach the system architecture.',
    outcome:
      'CropDesk is live, turning NEST\'s field readings — 14 parameters across 4 physical domains — into monitoring, analytics, alerts and decision-support views. My part covered the dashboard, device registration, monitoring workflows and hardware-software integration.',
    lessons:
      'Learned how a hardware product becomes a software product — connecting field devices to cloud APIs and a database, handling device registration and real-time monitoring, and packaging services with Docker Compose so the system runs reliably.',
    links: { live: 'https://crop.cropdesk.in' },
    assets: {
      screenshots: [{ src: '/assets/nest/dashboard.webp', alt: 'CropDesk NEST dashboard', caption: UI_NOTE }],
      videos: [],
      models: ['/assets/nest/nest.glb'],
      diagrams: [],
    },
    accent: '#79B065',
    transition: 'rings',
    tags: ['IoT', 'AI / ML', 'Cloud', 'Full-Stack', 'Agriculture'],
  },
  {
    id: 'seed',
    chapter: { number: '05', name: 'ROBOTICS' },
    title: 'SEED × CropDesk',
    shortTitle: 'SEED',
    category: 'Robotics / Agriculture / AI',
    company: 'CropNow',
    builtAtCropNow: true,
    type: 'Team Project',
    priority: 'MAJOR',
    tagline: 'A machine that sees, decides, and acts.',
    description:
      'SEED is an autonomous agricultural rover designed to move through crop rows, inspect plants at checkpoints, capture images, analyse pest or disease activity, and spray where intervention is required.',
    problem: 'Inspecting crop rows plant by plant takes time, and treatment is most useful when it is applied only where it is needed.',
    approach: 'A rover that stops at checkpoints, captures images, analyses them, and decides whether to spray or skip before moving on.',
    productView: 'A rover that inspects plants row by row and sprays only where intervention is required.',
    contribution: {
      role: 'Full-Stack Developer',
      areas: ['SEED software / dashboard', 'CropDesk integration'],
      summary: 'Contributed to the software/dashboard side of the SEED ecosystem and its integration with CropDesk.',
    },
    technologies: ['Django', 'FastAPI', 'PostgreSQL', 'AWS', 'Docker', 'IoT', 'AI/ML'],
    workflow: ['MOVE', 'CHECKPOINT', 'CAPTURE', 'ANALYSE', 'DECIDE', 'SPRAY / SKIP', 'CONTINUE'],
    architecture: ['ROVER', 'CHECKPOINT CAPTURE', 'IMAGE ANALYSIS', 'DECISION', 'SPRAY / SKIP', 'CROPDESK'],
    metrics: [],
    visualConcept: 'A rover moves through crop rows, stops at checkpoints, inspects and sprays.',
    interaction: 'Rover movement teaches autonomous workflow.',
    outcome:
      'Built the software and dashboard side of SEED inside CropDesk, bringing rover operations — cycle reports, checkpoints, AI detections and spray activity — into the same platform as NEST\'s field data.',
    lessons:
      'Learned to design software around an autonomous machine — turning a rover\'s workflow of moving, capturing, analysing and spraying into clear records and dashboards that people can review and trust.',
    links: {},
    assets: {
      screenshots: [{ src: '/assets/seed/dashboard.webp', alt: 'CropDesk SEED overview dashboard', caption: UI_NOTE }],
      videos: [],
      models: [],
      diagrams: [],
    },
    accent: '#C98B2B',
    transition: 'rows',
    tags: ['Robotics', 'AI / ML', 'Agriculture', 'Full-Stack'],
  },
  {
    id: 'cropdesk-marketing',
    chapter: { number: '06', name: 'PRODUCT COMMUNICATION' },
    title: 'CropDesk Marketing',
    shortTitle: 'CROPDESK',
    category: 'Product / Marketing / Design',
    company: 'CropNow',
    builtAtCropNow: true,
    type: 'Team / Product Work',
    priority: 'PRODUCT',
    tagline: 'Making complex agricultural technology understandable.',
    description:
      'The customer-facing marketing page for CropDesk — communicating device capabilities and platform value to people who will use them.',
    problem: 'A field device, a rover and a data platform make a complex system to explain to a customer.',
    approach: 'Turn the system into a story: from complex system, to product story, to a visual system the customer understands.',
    productView: 'A marketing page that explains what CropDesk and its field hardware do for a customer.',
    contribution: {
      role: 'Owned the CropDesk marketing page',
      areas: ['Product storytelling', 'Technical-to-human communication', 'Product positioning', 'Visual communication', 'Marketing experience'],
      summary:
        'Owned the CropDesk marketing page and worked with design/product stakeholders to communicate device capabilities and platform value to a customer-facing audience.',
    },
    technologies: ['JavaScript', 'Python', 'HTML', 'CSS', 'TypeScript', 'Shell'],
    workflow: ['COMPLEX SYSTEM', 'PRODUCT STORY', 'VISUAL SYSTEM', 'CUSTOMER UNDERSTANDS'],
    architecture: ['DEVICE CAPABILITIES', 'PLATFORM VALUE', 'PRODUCT STORY', 'MARKETING PAGE', 'CUSTOMER'],
    metrics: [],
    visualConcept: 'An editorial product story whose sections assemble as you scroll.',
    interaction: 'Editorial assembly teaches technical communication.',
    outcome:
      'Launched the CropDesk marketing site at cropdesk.in, explaining NEST, SEED and the CropDesk platform to customers in clear, visual, non-technical language.',
    lessons:
      'Learned that explaining a product is part of building it — turning technical capabilities into a clear story meant working closely with design and product stakeholders and focusing on what customers actually need to understand.',
    links: { live: 'https://cropdesk.in' },
    assets: {
      screenshots: [{ src: '/assets/cropdesk/marketing-home.webp', alt: 'CropDesk marketing page hero', caption: UI_NOTE }],
      videos: [],
      models: [],
      diagrams: [],
    },
    accent: '#3F7A36',
    transition: 'editorial',
    tags: ['UX / Product', 'Agriculture'],
  },
  {
    id: 'aqua-nest',
    chapter: { number: '07', name: 'AQUACULTURE' },
    title: 'Aqua Nest',
    shortTitle: 'AQUA NEST',
    category: 'IoT / AI/ML / Cloud',
    company: 'Academic Project',
    builtAtCropNow: false,
    type: 'Team Project',
    priority: 'FLAGSHIP',
    tagline: 'Monitor the water. Understand the farm. Predict the future.',
    description:
      'Aqua Nest is an AI-powered smart aquaculture monitoring and predictive analytics system combining edge sensing, cloud infrastructure, Django and machine learning.',
    problem: 'Pond water conditions change beneath the surface, where they are hard to see until they become a problem.',
    approach:
      'Sense the water at the edge, move data through AWS, and build intelligence in stages — rules first, then data collection, anomaly detection, forecasting and risk intelligence.',
    productView: 'Monitor pond water conditions and move from live readings towards predictions and risk awareness.',
    contribution: {
      role: 'Full-Stack Developer',
      areas: ['Frontend', 'Backend', 'Integration', 'AI / ML', 'Cloud', 'Hardware'],
      summary: 'Worked across the whole system — frontend, backend, integration, AI/ML, cloud and hardware.',
    },
    technologies: ['ESP32', 'AWS IoT Core', 'AWS Lambda', 'Amazon S3', 'Amazon DynamoDB', 'AI / ML', 'Django'],
    workflow: ['RULES FIRST', 'DATA COLLECTION', 'ANOMALY DETECTION', 'FORECASTING', 'RISK INTELLIGENCE'],
    architecture: ['ESP32', 'AWS IoT CORE', 'LAMBDA', 'S3 / DYNAMODB', 'AI / ML', 'DJANGO', 'AQUA NEST OS'],
    metrics: [
      { value: '6', label: 'Monitored parameters' },
      { value: '≈₹20,000', label: 'Prototype budget' },
    ],
    extra: [
      { label: 'PARAMETERS', items: ['pH', 'Dissolved Oxygen', 'Water Temperature', 'Turbidity', 'TDS / EC', 'Air Temperature / Humidity'] },
      { label: 'INTELLIGENCE', items: ['Rule-based analysis', 'Statistical analysis', 'Anomaly detection', 'Dissolved Oxygen forecasting', 'Risk classification'] },
    ],
    visualConcept: 'The camera dives into a pond, follows data up from the sensors and travels through the cloud architecture.',
    interaction: 'Underwater data teaches sensing → cloud → intelligence.',
    outcome:
      'Built an aquaculture monitoring prototype on a budget of about ₹20,000, moving six water and air parameters from an ESP32 through AWS IoT Core, Lambda, S3 and DynamoDB into a Django application and the Aqua Nest OS dashboard — with a staged path from rule-based analysis to anomaly detection, dissolved-oxygen forecasting and risk classification.',
    lessons:
      'Learned to design an end-to-end IoT pipeline on AWS, and to treat machine learning as something earned through data — starting with rules, collecting reliable readings first, and only then layering on anomaly detection and forecasting.',
    links: {},
    assets: {
      screenshots: [{ src: '/assets/aqua-nest/os-dashboard.webp', alt: 'Aqua Nest OS main dashboard', caption: UI_NOTE }],
      videos: [],
      models: [],
      diagrams: [],
    },
    accent: '#4FA3B5',
    transition: 'dive',
    tags: ['IoT', 'AI / ML', 'Cloud', 'Embedded'],
  },
  {
    id: 'revavote',
    chapter: { number: '08', name: 'DIGITAL SYSTEMS' },
    title: 'RevaVote',
    shortTitle: 'REVAVOTE',
    category: 'Web Application / Workflow',
    builtAtCropNow: false,
    type: 'Team Project',
    priority: 'PRODUCT',
    tagline: 'Turning university elections into a digital workflow.',
    description:
      'RevaVote is a university election platform that enables students to participate in nomination and voting processes digitally.',
    problem: 'A university election is a sequence of steps — nomination, verification, candidacy, voting, results — that is easier to run as one workflow.',
    approach: 'Model the election as a digital process that students move through, from nomination to result.',
    productView: 'Students take part in nominations and voting digitally.',
    contribution: {
      role: 'Full-Stack Developer',
      areas: ['Nomination', 'Verification', 'Candidate listing', 'Voting', 'Results'],
      summary:
        'Built an end-to-end ecosystem for university elections — from students submitting nominations, through verification and candidate listing, to casting votes and publishing results.',
    },
    technologies: ['TypeScript', 'PL/pgSQL', 'CSS'],
    workflow: ['NOMINATE', 'VERIFY', 'CANDIDATE', 'VOTE', 'RESULT'],
    architecture: ['NOMINATE', 'VERIFY', 'CANDIDATE', 'VOTE', 'RESULT'],
    metrics: [],
    visualConcept: 'A clean institutional system — a simulated election flow.',
    interaction: 'The workflow teaches digital process design.',
    outcome:
      'Built and deployed a university election platform that takes students through the full election workflow digitally — nomination, verification, candidacy, voting and results.',
    lessons:
      'Learned to design software around a process with strict rules — modelling each stage of an election, controlling what can happen at each step, and keeping the voting experience simple for students.',
    links: { live: 'https://reva-votes.vercel.app/' },
    assets: {
      screenshots: [{ src: '/assets/revavote/home.webp', alt: 'RevaVote home page', caption: UI_NOTE }],
      videos: [],
      models: [],
      diagrams: [],
    },
    accent: '#6E7FA8',
    transition: 'ballot',
    tags: ['Full-Stack', 'UX / Product'],
  },
]

export const projectById = Object.fromEntries(projects.map((p) => [p.id, p])) as Record<ProjectId, Project>

export const isProjectId = (id: string): id is ProjectId => id in projectById

export const nextProject = (id: ProjectId) => projects[(projects.findIndex((p) => p.id === id) + 1) % projects.length]
