import { useState } from 'react'
import { endpoints } from '../data/portfolio'
import { SectionHeading } from './Projects'
import { Icon } from './Icon'

export function Systems() {
  const [index, setIndex] = useState(0)
  const [scenario, setScenario] = useState(0)
  const endpoint = endpoints[index]
  const response = endpoint.responses[scenario]
  return <section className="section" id="systems" tabIndex={-1} aria-labelledby="systems-title"><div className="shell">
    <SectionHeading label="API inspector" title="Backend & Systems Engineering" id="systems-title" icon="server"/>
    <p className="systems-intro">Explore four backend design patterns through example requests, responses, and failure cases. The inspector runs locally with synthetic data.</p>
    <div className="inspector">
      <div className="endpoint-list" role="group" aria-label="Select API endpoint">{endpoints.map((entry, i) => <button key={entry.path} aria-pressed={i === index} onClick={() => { setIndex(i); setScenario(0) }}><span>{entry.method}</span><strong>{entry.title}</strong></button>)}</div>
      <div className="inspector-main">
        <h3><Icon name="terminal"/><code>{endpoint.method} {endpoint.path}</code></h3>
        <p className="architecture-path">{endpoint.flow}</p>
        <ul className="pattern-notes">{endpoint.notes.map(note => <li key={note}><Icon name="check" size={15}/>{note}</li>)}</ul>
        <div className="exchange"><section><h4>Request</h4><pre aria-label="Example request">{endpoint.request}</pre></section>
          <section><h4>Response</h4><label className="response-select"><span className="sr-only">Response scenario</span><select value={scenario} onChange={event => setScenario(Number(event.target.value))}>{endpoint.responses.map((r,i) => <option key={r.code} value={i}>{r.code} {r.label}</option>)}</select><Icon name="chevron" size={13}/></label><pre aria-label="Example response">{JSON.stringify(response.body, null, 2)}</pre></section>
        </div>
        <p className="http-status" role="status">HTTP {response.code} · {response.label}</p>
      </div>
    </div>
  </div></section>
}

