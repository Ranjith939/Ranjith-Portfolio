// Identity, contact, experience and skills. Single source of truth for non-project copy.

export const site = {
  displayName: 'Ranjith',
  fullName: 'Ranjith Kumar Reddy Muthumala',
  navMark: 'RANJITH / 26',
  location: 'Bengaluru, India',
  coordinates: '12.9716° N  77.5946° E',
  statement: 'I build systems where software meets the real world.',
  roles: ['Creative Engineer', 'Full-Stack Developer'],
  disciplines: ['AI', 'Software', 'Hardware', 'Systems'],
  email: 'ranjithkrm939@gmail.com',
  linkedin: 'https://linkedin.com/in/ranjith-kumar-reddy-m',
  // Set to null to hide every resume link.
  resume: '/assets/resume/ranjith-kumar-reddy-resume.pdf' as string | null,
  portrait: '/assets/profile/portrait.webp',
  education: {
    degree: 'B.Tech in Artificial Intelligence & Machine Learning',
    school: 'REVA University',
    years: '2023–2027',
  },
}

export const experience = [
  {
    company: 'CropNow',
    role: 'Product & Tech Executive',
    period: 'June 2026 – Present',
    summary: 'Cross-functional role spanning NEST, SEED and CropDesk.',
    points: [
      'CropDesk dashboard',
      'Hardware-software integration',
      'Device registration',
      'Real-time monitoring',
      'Docker Compose',
      'Product-facing marketing',
    ],
  },
  {
    company: 'CropNow',
    role: 'Research & Development Intern',
    period: 'March 2026 – June 2026',
    summary: 'Worked across CropDesk / NEST development and modular software.',
    points: [],
  },
]

export const timeline = [
  { year: '2023', label: 'STARTED' },
  { year: '2025', label: 'BUILDING' },
  { year: '2026', label: 'CROPNOW' },
  { year: '2027', label: 'NEXT' },
]

export const workAreas = [
  'Full-Stack Development',
  'AI / ML',
  'IoT',
  'Embedded Systems',
  'Product Engineering',
  'Interaction Design',
]

export interface SkillGroup {
  id: string
  label: string
  skills: string[]
}

export const skillGroups: SkillGroup[] = [
  { id: 'languages', label: 'LANGUAGES', skills: ['Java', 'C++', 'Python', 'JavaScript'] },
  { id: 'frontend', label: 'FRONTEND', skills: ['React', 'Next.js', 'Vite', 'Tailwind CSS'] },
  { id: 'backend', label: 'BACKEND', skills: ['Django', 'FastAPI', 'Node.js'] },
  { id: 'database', label: 'DATABASE', skills: ['MongoDB', 'PostgreSQL', 'Supabase'] },
  { id: 'cloud', label: 'CLOUD / DEVOPS', skills: ['AWS', 'Docker', 'Git', 'GitHub'] },
  { id: 'ai', label: 'AI / ML', skills: ['NumPy', 'Pandas', 'Scikit-learn', 'OpenAI API'] },
  { id: 'embedded', label: 'EMBEDDED', skills: ['ESP32', 'Arduino', 'LoRa', 'Raspberry Pi', 'Embedded C'] },
]

// A skill "appears" in a project when one of these terms is in the project's technology/architecture list.
// Only language-level facts (Django is Python, React is JavaScript) — no guessed usage.
export const skillAliases: Record<string, string[]> = {
  Python: ['Python', 'Django', 'FastAPI'],
  JavaScript: ['JavaScript', 'React', 'Node.js', 'Next.js', 'Express'],
  AWS: ['AWS', 'Amazon'],
}
