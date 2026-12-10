import { useState } from 'react'
import { Header, Wordmark } from './components/Header'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'
import { Systems } from './components/Systems'
import { Background } from './components/Background'
import { Contact } from './components/Contact'
import { profile, type Project } from './data/portfolio'

export default function App() {
  const [message, setMessage] = useState('')
  function requestCode(project: Project) {
    const line = 'I’d like a code walkthrough of ' + project.title + '.'
    setMessage(current => current.includes(line) ? current : current.trim() ? current.trimEnd() + '\n\n' + line : 'Hi Suraj,\n\n' + line)
    window.location.hash = 'contact'
    requestAnimationFrame(() => {
      document.getElementById('contact')?.scrollIntoView({ block: 'start' })
      document.getElementById('contact-message')?.focus({ preventScroll: true })
    })
  }
  return <><Header/><main id="main" tabIndex={-1}>
    <Hero/><Projects request={requestCode}/><Systems/><Background/><Contact message={message} setMessage={setMessage}/>
  </main><footer><div className="shell footer-content"><a href="#home" aria-label={profile.brand + ' — back to top'}><Wordmark/></a><span>{profile.location}</span><span>© {new Date().getFullYear()} {profile.name}</span></div></footer></>
}


