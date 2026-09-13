import { projects, type ProjectId } from './projects'

// THE SYSTEM: projects connected through shared disciplines and documented direct relationships.
export interface GraphNode {
  id: string
  label: string
  kind: 'project' | 'tag'
  project?: ProjectId
  weight: number
  pos: [number, number, number]
}

const PROJECT_LABEL: Partial<Record<ProjectId, string>> = { 'cropdesk-marketing': 'CROPDESK', nest: 'NEST' }

const fib = (i: number, n: number, r: number): [number, number, number] => {
  const y = 1 - ((i + 0.5) / n) * 2
  const rad = Math.sqrt(1 - y * y)
  const th = i * 2.39996 + 0.6
  return [Math.cos(th) * rad * r * 1.35, y * r * 0.8, Math.sin(th) * rad * r]
}

const tagSet = [...new Set(projects.flatMap((p) => p.tags))]

export const nodes: GraphNode[] = [
  ...projects.map<GraphNode>((p, i) => ({
    id: p.id,
    label: PROJECT_LABEL[p.id] ?? p.shortTitle,
    kind: 'project',
    project: p.id,
    weight: p.priority === 'FLAGSHIP' ? 1.6 : p.priority === 'MAJOR' ? 1.25 : 1,
    pos: fib(i, projects.length, 4.3),
  })),
  ...tagSet.map<GraphNode>((t, i) => ({ id: `tag:${t}`, label: t, kind: 'tag', weight: 0.6, pos: fib(i, tagSet.length, 1.9) })),
]

export const edges: [string, string][] = [
  ...projects.flatMap((p) => p.tags.map((t) => [p.id, `tag:${t}`] as [string, string])),
  // documented direct relationships
  ['nest', 'cropdesk-marketing'],
  ['seed', 'cropdesk-marketing'],
  ['nest', 'aqua-nest'],
]

export const neighbours = (id: string) => {
  const s = new Set<string>([id])
  edges.forEach(([a, b]) => {
    if (a === id) s.add(b)
    if (b === id) s.add(a)
  })
  return s
}
