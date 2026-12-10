import { Award, BookOpen, Check, ChevronDown, Clock, CodeXml, Copy, Database, ExternalLink, FileText, Folder, Globe, GraduationCap, Layers, Mail, MapPin, Menu, Network, PanelsTopLeft, Server, Terminal, Users, X } from 'lucide-react'

const icons = { award: Award, book: BookOpen, check: Check, chevron: ChevronDown, clock: Clock, code: CodeXml, copy: Copy, database: Database, external: ExternalLink, file: FileText, folder: Folder, globe: Globe, graduate: GraduationCap, layers: Layers, mail: Mail, pin: MapPin, menu: Menu, network: Network, window: PanelsTopLeft, server: Server, terminal: Terminal, users: Users, close: X }
const brands = {
  github: <path d="M9 20c-4 1-4-2-6-3m12 5v-3c0-1-.3-1.7-1-2 3.5-.4 6.6-1.6 6.6-6.8 0-1.5-.5-2.7-1.4-3.7.2-1 .2-2.2-.2-3.4 0 0-1.1-.4-3.7 1.4a12 12 0 0 0-6.6 0C6.1 2.7 5 3.1 5 3.1c-.4 1.2-.4 2.4-.2 3.4A5.3 5.3 0 0 0 3.4 10c0 5.3 3.1 6.6 6.6 7-.7.4-1 1.2-1 2v3"/>,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7m0-10v.1M11 17v-7m0 3c0-4 6-4 6 0v4"/></>,
  orcid: <><circle cx="12" cy="12" r="9.5"/><path d="M7.5 10v6.5m0-9.2v.1M11 8.6h2a4 4 0 0 1 0 8h-2z"/></>,
}
export type IconName = keyof typeof icons | keyof typeof brands
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  if (name === 'github' || name === 'linkedin' || name === 'orcid') {
    return <svg className="ui-icon" aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{brands[name]}</svg>
  }
  const Component = icons[name]
  return <Component className="ui-icon" aria-hidden="true" focusable="false" size={size} strokeWidth={1.5}/>
}

