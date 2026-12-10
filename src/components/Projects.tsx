import { useEffect, useRef, useState } from 'react'
import { architecture, categories, projects, type Category, type Project } from '../data/portfolio'
import { Icon, type IconName } from './Icon'

export function SectionHeading({ label, title, id, icon = 'folder' }: { label: string; title: string; id?: string; icon?: IconName }) {
  return <div className="section-heading"><p className="eyebrow"><Icon name={icon} size={15}/> {label}</p><h2 id={id}>{title}</h2></div>
}

function ProjectDialog({ project, close, request }: { project: Project; close: () => void; request: (project: Project) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current!
    const overflow = document.body.style.overflow
    node.showModal()
    document.body.style.overflow = 'hidden'
    return () => { node.close(); document.body.style.overflow = overflow }
  }, [])
  return <dialog ref={dialog} className="project-dialog" aria-labelledby="project-title" onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === dialog.current) close() }}>
    <div className="dialog-body">
      <div className="flex items-center justify-between gap-4"><p className="eyebrow">{project.category}</p><button className="icon-button" type="button" autoFocus aria-label="Close project details" onClick={close}><Icon name="close"/></button></div>
      <h2 id="project-title">{project.title}</h2>
      <h3>Context</h3><p>{project.context}</p>
      <h3>Engineering work</h3><ul>{project.work.map(item => <li key={item}>{item}</li>)}</ul>
      <h3>Outcome</h3><p>{project.outcome}</p>
      <ul className="tags" aria-label={project.stack ? 'Technology stack' : 'Research focus'}>{(project.stack ?? project.focus ?? []).map(tag => <li key={tag}>{tag}</li>)}</ul>
      <div className="actions">
        {project.live && <a className="button primary" target="_blank" rel="noreferrer" href={project.live}><Icon name="external" size={16}/>Live site</a>}
        {project.code ? <a className="button secondary" target="_blank" rel="noreferrer" href={project.code}><Icon name="github" size={16}/>Code</a> : <button className="button secondary" onClick={() => request(project)}><Icon name="code" size={16}/>Request code walkthrough</button>}
      </div>
    </div>
  </dialog>
}

export function Projects({ request }: { request: (project: Project) => void }) {
  const [category, setCategory] = useState<Category>('All')
  const [selected, setSelected] = useState<Project | null>(null)
  const visible = projects.filter(project => category === 'All' || project.category === category)
  return <section id="work" tabIndex={-1} className="section work-section" aria-labelledby="work-title">
    <div className="shell">
      <div className="heading-row"><SectionHeading label="Portfolio" title="Selected work" id="work-title"/><span className="result-count" role="status">{String(visible.length).padStart(2, '0')} projects</span></div>
      <div className="filters" role="group" aria-label="Filter projects by category">
        {categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
      </div>
      <div className={'project-grid' + (category === 'All' ? ' has-features' : '')}>
        {visible.map(project => <article className="project-card" key={project.id}>
          <div className={'project-cover cover-' + project.id}>
            <img src={'/art/' + project.id + '.svg'} width="640" height="240" loading="lazy" decoding="async" alt=""/>
            <span className="cover-badge">{project.category}</span>
          </div>
          <div className="card-body">
            <p className="project-status"><span aria-hidden="true"/>{project.status}</p>
            <h3><button className="title-link" onClick={() => setSelected(project)}>{project.title}</button></h3>
            <p className="project-summary">{project.summary}</p>
            <ul className="tags" aria-label={project.stack ? 'Technology stack' : 'Research focus'}>{(project.stack ?? project.focus ?? []).map(tag => <li key={tag}>{tag}</li>)}</ul>
            <details className="architecture-notes"><summary><Icon name="network" size={15}/>Architecture Notes<Icon name="chevron" size={15}/></summary>
              <p>Design review for this project’s domain. Deployment lists the documented stack.</p>
              <dl>{([['Database model','model'],['API design','api'],['Error handling','errors'],['Deployment','deployment']] as const).map(([label, field]) => <div key={field}><dt>{label}</dt><dd>{architecture[project.id][field]}</dd></div>)}</dl>
            </details>
            <div className="card-links">
              <button onClick={() => setSelected(project)} aria-label={'Read case study for ' + project.title}><Icon name="file" size={15}/>Case study</button>
              {project.live && <a href={project.live} target="_blank" rel="noreferrer" aria-label={'Open live site for ' + project.title}><Icon name="external" size={15}/>Live</a>}
              {project.code ? <a href={project.code} target="_blank" rel="noreferrer"><Icon name="github" size={15}/>Code</a> : <button onClick={() => request(project)} aria-label={'Request code walkthrough for ' + project.title}><Icon name="code" size={15}/>Request code</button>}
            </div>
          </div>
        </article>)}
      </div>
    </div>
    {selected && <ProjectDialog project={selected} close={() => setSelected(null)} request={project => { setSelected(null); request(project) }}/>}
  </section>
}

