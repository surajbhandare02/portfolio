import { achievements, education, skills } from '../data/portfolio'
import { Icon } from './Icon'
import { SectionHeading } from './Projects'

export function Background() {
  return <>
    <section className="section" id="skills" tabIndex={-1} aria-labelledby="skills-title"><div className="shell">
      <SectionHeading title="Technical skills" label="Toolkit" id="skills-title" icon="layers"/>
      <div className="skills-grid">{skills.map(group => <article key={group.title}><span className="skill-icon"><Icon name={group.icon} size={21}/></span><h3>{group.title}</h3><ul className="skill-list">{group.items.map(item => <li key={item}>{item}</li>)}</ul></article>)}</div>
    </div></section>
    <div className="section background-section"><div className="shell history-grid">
      <section id="achievements" tabIndex={-1} aria-labelledby="achievements-title"><SectionHeading title="Achievements" label="Research & recognition" id="achievements-title" icon="award"/>
        <ul className="recognition-list">{achievements.map(item => <li key={item.title}><span className="list-icon"><Icon name={item.icon}/></span><div><h3>{item.title}</h3><p>{item.detail}</p></div></li>)}</ul>
      </section>
      <section id="education" tabIndex={-1} aria-labelledby="education-title"><SectionHeading title="Education" label="Academic background" id="education-title" icon="graduate"/>
        <ol className="timeline">{education.map(item => <li key={item.degree}><span className="timeline-icon"><Icon name="graduate" size={15}/></span><p className="dates">{item.dates}</p><h3>{item.degree}</h3><p>{item.college}</p><p className="edu-note">{item.note}</p></li>)}</ol>
      </section>
    </div></div>
  </>
}

