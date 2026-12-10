import { defineConfig, loadEnv } from 'vite'
import { createContactHandler, productionServices } from './server/contact'
import react from '@vitejs/plugin-react'
import { profile } from './src/data/portfolio'

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const origin = new URL(env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL : 'https://surya-code-portfolio.curiousdhole4.chatgpt.site')).origin
  const title = profile.name + ' | ' + profile.role + ' | ' + profile.brand
  const metadata = [
    '<title>' + escape(title) + '</title>',
    '<link rel="canonical" href="' + escape(origin) + '/"/>',
    ...Object.entries({ description: profile.introduction, author: profile.name, 'twitter:card': 'summary_large_image' }).map(([key,value]) => '<meta name="' + key + '" content="' + escape(value) + '"/>'),
    ...Object.entries({ 'og:type': 'website', 'og:site_name': profile.brand, 'og:title': title, 'og:description': profile.introduction, 'og:url': origin + '/', 'og:image': origin + '/social-preview.jpg', 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': profile.name + ', ' + profile.role }).map(([key,value]) => '<meta property="' + key + '" content="' + escape(value) + '"/>'),
    '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: profile.name, jobTitle: profile.role, email: 'mailto:' + profile.email, image: origin + profile.portrait, url: origin, sameAs: [profile.github, profile.linkedin, profile.orcid] }).replaceAll('<', '\\u003c') + '</script>',
  ].join('\n    ')
  const contact = createContactHandler(productionServices({ ...env, ...process.env }))
  return { plugins: [react(), {
    name: 'contact-api',
    configureServer(server) { server.middlewares.use('/api/contact', contact) },
    configurePreviewServer(server) { server.middlewares.use('/api/contact', contact) },
  }, { name: 'portfolio-metadata', transformIndexHtml: (html: string) => html.replace('<!--portfolio-meta-->', () => metadata) }] }
})
