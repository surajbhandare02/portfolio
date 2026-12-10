import { profile, socialLinks } from '../data/portfolio'
import { Icon } from './Icon'

export function Hero() {
  return <section className="hero" id="home" aria-labelledby="main-title">
    <div className="shell hero-layout">
      <div className="hero-copy">
        <div className="availability"><span className="status-dot" aria-hidden="true"/>{profile.availability}</div>
        <h1 id="main-title">{profile.firstNames}<br/>{profile.lastName}<span className="accent">.</span></h1>
        <p className="role"><Icon name="terminal" size={22}/>{profile.role}</p>
        <p className="hero-intro">{profile.introduction}</p>
        <div className="actions hero-actions">
          <a className="button primary" href="#work"><Icon name="folder" size={16}/>View Selected Work</a>
          <a className="button secondary" href="#contact"><Icon name="mail" size={16}/>Get in Touch</a>
        </div>
        <div className="socials" aria-label="Professional profiles and email">
          {socialLinks.map(({ label, icon, href }) => <a key={label} href={href} target={href.startsWith('https') ? '_blank' : undefined} rel="noreferrer"><Icon name={icon} size={15}/>{label}</a>)}
        </div>
      </div>
      <div className="portrait-stage">
        <div className="stage-cross cross-tl" aria-hidden="true"/><div className="stage-cross cross-br" aria-hidden="true"/>
        <figure className="portrait-window">
          <div className="portrait-toolbar"><span className="inline-flex items-center gap-2"><Icon name="window" size={14}/> suraj.webp</span><span className="window-dots" aria-hidden="true"><i/><i/><i/></span></div>
          <div className="portrait-image">
            <img src={profile.portrait} width="660" height="660" alt={'Portrait of ' + profile.name} fetchPriority="high"/>
            <span className="camera-corners" aria-hidden="true"><i/><i/><i/><i/></span>
          </div>
          <figcaption><span><Icon name="pin" size={14}/>{profile.shortLocation}</span><span className="photo-sig" aria-hidden="true">IN</span></figcaption>
        </figure>
      </div>
    </div>
  </section>
}


