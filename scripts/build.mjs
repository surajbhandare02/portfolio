import { build, createServer } from 'vite'

process.env.NODE_ENV = 'production'

// Render the complete portfolio to HTML so search engines and first-time visitors
// get the project content before the interactive bundle starts.
const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
let markup
try {
  const { render } = await server.ssrLoadModule('/src/entry-server.tsx')
  markup = render()
} finally {
  await server.close()
}

await build({
  plugins: [{ name: 'portfolio-prerender', transformIndexHtml: {
    order: 'post', handler: html => html.replace('<!--app-->', () => markup),
  } }],
})


