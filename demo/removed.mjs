import restify from 'restify'
import { readFileSync } from 'node:fs'
const { pages } = JSON.parse(readFileSync('../pages.json'))
const text = v => v.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const server = restify.createServer()
server.get('/:slug', async (req, res) => {
  res.header('Content-Type', 'text/html; charset=utf-8')
  const p = pages[req.params.slug]
  res.sendRaw('<h1>' + text(p.title) + '</h1><p>Photography course · $249</p>' + text(p.comment ?? ''))
})
server.listen(19331, '127.0.0.1')
